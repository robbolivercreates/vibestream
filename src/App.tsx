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
import { Screen, Hook, Script, HookParams, CarouselContent, ScriptStyle } from './types';
import { generateHooks, generateScript, generateCarousel, gatherSourceContext } from './services/aiService';
import { hasGeminiKey, hasAnthropicKey, getWriteProvider } from './services/apiKey';
import { isFirebaseReady, getAuthInstance, getDbInstance, signInWithGoogle } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, setDoc, doc, getDoc } from 'firebase/firestore';

const DEV_MODE = import.meta.env.DEV;

// ─── Persistência da sessão (não perder ao recarregar / voltar) ───────────────
const SESSION_KEY = 'vibestream_session';

function loadSession(): any {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || '{}') || {};
  } catch {
    return {};
  }
}
const _session = loadSession();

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
  // Restaura a última tela salva; nunca cai em 'loading'
  const _restoredScreen: Screen = (() => {
    const s = _session.currentScreen as Screen | undefined;
    if (!s || s === 'loading') return _session.script ? 'script' : (_session.hooks?.length ? 'hooks' : 'home');
    return s;
  })();
  const [currentScreen, setCurrentScreen] = useState<Screen>(_restoredScreen);
  const [hookParams, setHookParams] = useState<HookParams | null>(_session.hookParams ?? null);
  const [hooks, setHooks] = useState<Hook[]>(_session.hooks ?? []);
  const [selectedHook, setSelectedHook] = useState<Hook | null>(_session.selectedHook ?? null);
  const [script, setScript] = useState<Script | null>(_session.script ?? null);
  const [selectedDuration, setSelectedDuration] = useState<number>(_session.selectedDuration ?? 30);
  const [regenCount, setRegenCount] = useState(_session.regenCount ?? 0);
  const [scriptStyle, setScriptStyle] = useState<ScriptStyle>(_session.scriptStyle ?? 'narrativa');
  const [scriptInstructions, setScriptInstructions] = useState(_session.scriptInstructions ?? '');
  const [sourceBrief, setSourceBrief] = useState(_session.sourceBrief ?? '');
  const [user, setUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [showLoginGate, setShowLoginGate] = useState(false);
  const [carouselContent, setCarouselContent] = useState<CarouselContent | null>(_session.carouselContent ?? null);
  const [carouselSlideCount, setCarouselSlideCount] = useState(_session.carouselSlideCount ?? 5);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsRequired, setSettingsRequired] = useState(false);

  // Persiste a sessão a cada mudança (sobrevive a reload / voltar sem querer)
  useEffect(() => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        currentScreen, hookParams, hooks, selectedHook, script,
        selectedDuration, regenCount, scriptStyle, scriptInstructions,
        sourceBrief, carouselContent, carouselSlideCount,
      }));
    } catch (e) {
      console.warn('Falha ao salvar sessão', e);
    }
  }, [currentScreen, hookParams, hooks, selectedHook, script, selectedDuration, regenCount, scriptStyle, scriptInstructions, sourceBrief, carouselContent, carouselSlideCount]);

  // Zera tudo e limpa a persistência (só no "Criar Novo Vídeo")
  const resetSession = () => {
    setHooks([]);
    setHookParams(null);
    setSelectedHook(null);
    setScript(null);
    setRegenCount(0);
    setScriptInstructions('');
    setSourceBrief('');
    setCarouselContent(null);
    setCurrentScreen('home');
    try { localStorage.removeItem(SESSION_KEY); } catch {}
  };

  const handleBackToHooks = () => setCurrentScreen('hooks');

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

    // Estilo de roteiro escolhido na Home
    setScriptStyle(params.scriptStyle ?? 'narrativa');
    setScriptInstructions('');
    setSourceBrief('');

    // Exige uma chave de escrita: Gemini, ou Claude (se for o provedor escolhido)
    const canWrite = hasGeminiKey() || (getWriteProvider() === 'claude' && hasAnthropicKey());
    if (!canWrite) {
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
      // Grounding opcional: valida o link / busca info atual antes de gerar (sempre via Gemini)
      let brief = '';
      if (params.grounding && hasGeminiKey()) {
        brief = await gatherSourceContext(params);
        setSourceBrief(brief);
      }

      const generatedHooks = await generateHooks(params, brief);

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
      const msg = e?.message || String(e);
      if (msg === 'MISSING_API_KEY') {
        alert('Você precisa configurar a chave do Gemini em Configurações.');
        setSettingsRequired(true);
        setShowSettings(true);
      } else if (msg.toLowerCase().includes('model') || msg.includes('404') || msg.includes('not found')) {
        alert(`Modelo Gemini não encontrado ou indisponível pra sua chave. Detalhes:\n\n${msg}`);
      } else if (msg.includes('API key') || msg.includes('401') || msg.includes('403')) {
        alert(`Chave Gemini rejeitada. Verifique se está válida em Configurações.\n\nDetalhes:\n${msg}`);
      } else {
        alert(`A IA não conseguiu gerar os ganchos.\n\nDetalhes:\n${msg}`);
      }
      setCurrentScreen('home');
    }
  };

  const handleLoginSuccess = async () => {
    setShowLoginGate(false);
    if (hookParams) {
      await handleGenerateHooks(hookParams, selectedDuration);
    }
  };

  // Pessoa clicou num hook — gera roteiro direto (estilo já foi escolhido na Home)
  const handleSelectHook = (hook: Hook) => {
    setSelectedHook(hook);
    setRegenCount(0);
    handleUnlockScript(hook, selectedDuration, scriptStyle, scriptInstructions);
  };

  const handleUnlockScript = async (
    hookOverride?: Hook,
    durationOverride?: number,
    styleOverride?: ScriptStyle,
    instructionsOverride?: string
  ) => {
    const hook = hookOverride ?? selectedHook;
    const duration = durationOverride ?? selectedDuration;
    const style = styleOverride ?? scriptStyle;
    const instructions = instructionsOverride ?? scriptInstructions;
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
      const scriptParts = await generateScript(hook.content, duration, hookParams ?? undefined, style, instructions, sourceBrief);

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
    if (!selectedHook) return; // sem limite de regeneração por enquanto — re-adicionar "|| regenCount >= N" ao reativar
    setCurrentScreen('loading');
    try {
      const scriptParts = await generateScript(selectedHook.content, selectedDuration, hookParams ?? undefined, scriptStyle, scriptInstructions, sourceBrief);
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
            scriptStyle={scriptStyle}
            onStyleChange={(s) => { setScriptStyle(s); setRegenCount(0); }}
            instructions={scriptInstructions}
            onInstructionsChange={setScriptInstructions}
            onRegenerate={handleRegenerateScript}
            onRequestCarousel={handleRequestCarousel}
            onScriptChange={(parts) => setScript(prev => prev ? { ...prev, scriptParts: parts } : prev)}
            onBack={handleBackToHooks}
            onStartOver={resetSession}
          />
        )}

        {currentScreen === 'carousel' && carouselContent && (
          <CarouselScreen
            key="carousel"
            content={carouselContent}
            onContentChange={setCarouselContent}
            onBackToScript={() => setCurrentScreen(script ? 'script' : 'home')}
            onRegenerate={(slideCount) => handleUnlockCarousel(slideCount)}
            onStartOver={resetSession}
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
