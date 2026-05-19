import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { TopNav } from './components/TopNav';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './screens/HomeScreen';
import { LoadingScreen } from './screens/LoadingScreen';
import { HooksScreen } from './screens/HooksScreen';
import { ScriptScreen } from './screens/ScriptScreen';
import { CarouselScreen } from './screens/CarouselScreen';
import { LoginGate } from './screens/LoginGate';
import { SettingsScreen } from './screens/SettingsScreen';
import { Screen, Hook, Script, HookParams, CarouselContent } from './types';
import { generateHooks, generateScript, generateCarousel } from './services/aiService';
import { hasGeminiKey } from './services/apiKey';
import { isFirebaseReady, getAuthInstance, getDbInstance, signInWithGoogle } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, setDoc, doc, getDoc } from 'firebase/firestore';

const DEV_MODE = import.meta.env.DEV;

// Helpers to safely access Firebase only when configured
function currentUid(): string | null {
  const a = getAuthInstance();
  return a?.currentUser?.uid ?? null;
}

async function saveToUserCollection(collectionName: string, data: any) {
  const dbI = getDbInstance();
  const uid = currentUid();
  if (!dbI || !uid) return;
  try {
    await addDoc(collection(dbI, 'users', uid, collectionName), data);
  } catch (error) {
    console.error(`Error saving to ${collectionName}:`, error);
  }
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [hookParams, setHookParams] = useState<HookParams | null>(null);
  const [hooks, setHooks] = useState<Hook[]>([]);
  const [selectedHook, setSelectedHook] = useState<Hook | null>(null);
  const [script, setScript] = useState<Script | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(30);
  const [regenCount, setRegenCount] = useState(0);
  const [user, setUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [showLoginGate, setShowLoginGate] = useState(false);
  const [carouselContent, setCarouselContent] = useState<CarouselContent | null>(null);
  const [carouselSlideCount, setCarouselSlideCount] = useState(5);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsRequired, setSettingsRequired] = useState(false);

  useEffect(() => {
    const authI = getAuthInstance();
    const dbI = getDbInstance();
    if (!authI || !dbI) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(authI, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (currentUser) {
        setShowLoginGate(false);
        try {
          const userRef = doc(dbI, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);

          if (!userSnap.exists()) {
            const userData: any = {
              uid: currentUser.uid,
              email: currentUser.email,
              createdAt: serverTimestamp()
            };
            if (currentUser.displayName) userData.displayName = currentUser.displayName;
            if (currentUser.photoURL) userData.photoURL = currentUser.photoURL;
            await setDoc(userRef, userData);
          } else {
            const updateData: any = {};
            if (currentUser.displayName) updateData.displayName = currentUser.displayName;
            if (currentUser.photoURL) updateData.photoURL = currentUser.photoURL;
            if (Object.keys(updateData).length > 0) {
              await setDoc(userRef, updateData, { merge: true });
            }
          }
        } catch (error) {
          console.error('Error updating user document:', error);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGenerateHooks = async (params: HookParams, duration: number = 30) => {
    setSelectedDuration(duration);

    // Require Gemini API key
    if (!hasGeminiKey()) {
      setHookParams(params);
      setSettingsRequired(true);
      setShowSettings(true);
      return;
    }

    // Require login before generating hooks (skip in DEV_MODE or when Firebase isn't configured)
    if (!DEV_MODE && !user && isFirebaseReady()) {
      setShowLoginGate(true);
      // Store params to resume after login
      setHookParams(params);
      return;
    }

    setHookParams(params);
    setCurrentScreen('loading');

    try {
      const generatedHooks = await generateHooks(params);
      
      if (!generatedHooks || generatedHooks.length === 0) {
        throw new Error("AI returned empty hooks (Parse error or block)");
      }

      setHooks(generatedHooks);

      const uid = currentUid();
      if (uid && generatedHooks.length > 0) {
        await saveToUserCollection('hooks', {
          userId: uid,
          params,
          hooks: generatedHooks,
          createdAt: serverTimestamp()
        });
      }

      setCurrentScreen('hooks');
    } catch (e: any) {
      console.error('Failed hook generation entirely:', e);
      alert('A IA não conseguiu gerar os ganchos (talvez o tema seja muito vago ou complexo). Tente novamente com mais detalhes.');
      setCurrentScreen('home');
    }
  };

  const handleLoginSuccess = async () => {
    setShowLoginGate(false);
    if (hookParams) {
      await handleGenerateHooks(hookParams, selectedDuration);
    }
  };

  // Pessoa clicou num hook — gera roteiro direto
  const handleSelectHook = (hook: Hook) => {
    setSelectedHook(hook);
    handleUnlockScript(hook, selectedDuration);
  };

  const handleUnlockScript = async (hookOverride?: Hook, durationOverride?: number) => {
    const hook = hookOverride ?? selectedHook;
    const duration = durationOverride ?? selectedDuration;
    if (!hook) return;

    // Em produção exige login se Firebase configurado; em DEV_MODE ou sem Firebase pula
    if (!user && !DEV_MODE && isFirebaseReady()) {
      try {
        await signInWithGoogle();
      } catch (error: any) {
        if (error.code === 'auth/popup-closed-by-user') return;
        console.error('Failed to sign in', error);
        return;
      }
      if (!currentUid()) return;
    }

    setCurrentScreen('loading');

    try {
      // Gera o roteiro somente aqui, após a pessoa confirmar e escolher a duração
      const scriptParts = await generateScript(hook.content, duration, hookParams ?? undefined);

      if (!scriptParts || scriptParts.length === 0) {
        throw new Error("AI returned empty script (Parse error or block)");
      }

      const newScript: Script = {
        hookContent: hook.content,
        scriptParts,
        duration
      };

      setScript(newScript);

      const uidScript = currentUid();
      if (uidScript && scriptParts.length > 0) {
        if (hookParams && hooks.length > 0) {
          await saveToUserCollection('hooks', {
            userId: uidScript,
            params: hookParams,
            hooks: hooks,
            createdAt: serverTimestamp()
          });
        }
        await saveToUserCollection('scripts', {
          userId: uidScript,
          hookContent: hook.content,
          scriptParts,
          duration,
          createdAt: serverTimestamp()
        });
      }

      setCurrentScreen('script');
    } catch (e: any) {
      console.error('Failed script generation entirely:', e);
      alert('Houve um erro de rede ou na API de Inteligência Artificial. Tente novamente.');
      setCurrentScreen('hooks');
    }
  };

  const handleRegenerateScript = async () => {
    if (!selectedHook || regenCount >= 3) return;
    setCurrentScreen('loading');
    try {
      const scriptParts = await generateScript(selectedHook.content, selectedDuration, hookParams ?? undefined);
      if (!scriptParts || scriptParts.length === 0) throw new Error('empty');
      setScript({ hookContent: selectedHook.content, scriptParts, duration: selectedDuration });
      setRegenCount(prev => prev + 1);
      setCurrentScreen('script');
    } catch (e) {
      console.error('Regen failed:', e);
      alert('Erro ao regenerar. Tente novamente.');
      setCurrentScreen('script');
    }
  };

  const handleRequestCarousel = () => {
    handleUnlockCarousel();
  };

  const handleGenerateCarouselDirect = async (params: HookParams, slideCount: number = 7) => {
    if (!hasGeminiKey()) {
      setHookParams(params);
      setCarouselSlideCount(slideCount);
      setSettingsRequired(true);
      setShowSettings(true);
      return;
    }
    if (!DEV_MODE && !user && isFirebaseReady()) {
      setHookParams(params);
      setCarouselSlideCount(slideCount);
      setShowLoginGate(true);
      return;
    }
    setHookParams(params);
    setCarouselSlideCount(slideCount);
    await handleUnlockCarousel(slideCount, params);
  };

  const handleUnlockCarousel = async (slideCountOverride?: number, paramsOverride?: HookParams) => {
    const count = slideCountOverride ?? carouselSlideCount;
    const params = paramsOverride ?? hookParams;
    setCurrentScreen('loading');
    try {
      const result = await generateCarousel(
        script?.scriptParts ?? [],
        count,
        params ?? undefined
      );
      if (!result || !result.slides || result.slides.length === 0) {
        throw new Error("AI returned empty carousel");
      }
      setCarouselContent(result);

      const uidCarousel = currentUid();
      if (uidCarousel) {
        await saveToUserCollection('carousels', {
          userId: uidCarousel,
          content: result,
          slideCount: carouselSlideCount,
          createdAt: serverTimestamp()
        });
      }

      setCurrentScreen('carousel');
    } catch (e) {
      console.error('Failed carousel generation:', e);
      alert('Erro ao gerar carrossel. Tente novamente.');
      setCurrentScreen(script ? 'script' : 'home');
    }
  };

  // Show login gate overlay
  if (!authReady) return null;

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-neutral-200">
      <TopNav
        user={user}
        onSettingsClick={() => {
          setSettingsRequired(false);
          setShowSettings(true);
        }}
        onProfileClick={async () => {
          if (!isFirebaseReady()) {
            // Sem Firebase configurado, abre Settings pra usuário adicionar
            setSettingsRequired(false);
            setShowSettings(true);
            return;
          }
          if (!user) {
            try {
              await signInWithGoogle();
            } catch (error: any) {
              if (error.code !== 'auth/popup-closed-by-user') {
                console.error('Failed to sign in', error);
              }
            }
          }
        }}
      />

      <AnimatePresence mode="wait">
        {currentScreen === 'home' && (
          <HomeScreen key="home" onGenerate={handleGenerateHooks} onGenerateCarousel={handleGenerateCarouselDirect} />
        )}

        {currentScreen === 'loading' && (
          <LoadingScreen key="loading" />
        )}

        {currentScreen === 'hooks' && (
          <HooksScreen
            key="hooks"
            hooks={hooks}
            onSelectHook={handleSelectHook}
            onRegenerate={() => hookParams && handleGenerateHooks(hookParams, selectedDuration)}
            onBackToHome={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'script' && script && (
          <ScriptScreen
            key="script"
            script={script}
            regenCount={regenCount}
            onRegenerate={handleRegenerateScript}
            onRequestCarousel={handleRequestCarousel}
            onScriptChange={(parts) => setScript(prev => prev ? { ...prev, scriptParts: parts } : prev)}
            onStartOver={() => {
              setHooks([]);
              setHookParams(null);
              setScript(null);
              setRegenCount(0);
              setCarouselContent(null);
              setCurrentScreen('home');
            }}
          />
        )}

        {currentScreen === 'carousel' && carouselContent && (
          <CarouselScreen
            key="carousel"
            content={carouselContent}
            onContentChange={setCarouselContent}
            onBackToScript={() => setCurrentScreen(script ? 'script' : 'home')}
            onRegenerate={(slideCount) => handleUnlockCarousel(slideCount)}
            onStartOver={() => {
              setHooks([]);
              setHookParams(null);
              setScript(null);
              setRegenCount(0);
              setCarouselContent(null);
              setCurrentScreen('home');
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLoginGate && (
          <LoginGate
            key="login-gate"
            onLogin={handleLoginSuccess}
            onDismiss={() => setShowLoginGate(false)}
          />
        )}
        {showSettings && (
          <SettingsScreen
            key="settings"
            required={settingsRequired}
            onClose={() => {
              setShowSettings(false);
              setSettingsRequired(false);
            }}
          />
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
