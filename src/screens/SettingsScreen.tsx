import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Key, Check, ExternalLink, Eye, EyeOff, Trash2, ArrowLeft, Flame, Zap, PenLine } from 'lucide-react';
import {
  getGeminiKey, setGeminiKey, clearGeminiKey,
  getFirebaseConfig, setFirebaseConfig, clearFirebaseConfig,
  getOpenAIKey, setOpenAIKey, clearOpenAIKey,
  getAnthropicKey, setAnthropicKey, clearAnthropicKey,
  getWriteProvider, setWriteProvider, WriteProvider,
} from '../services/apiKey';

interface Props {
  onClose: () => void;
  required?: boolean;
}

export function SettingsScreen({ onClose, required = false }: Props) {
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);
  const [keySaved, setKeySaved] = useState(false);

  const [fbJson, setFbJson] = useState('');
  const [fbError, setFbError] = useState('');
  const [fbSaved, setFbSaved] = useState(false);
  const [hasFbConfig, setHasFbConfig] = useState(false);

  const [oaiKey, setOaiKey] = useState('');
  const [oaiSaved, setOaiSaved] = useState(false);

  const [provider, setProvider] = useState<WriteProvider>('gemini');
  const [antKey, setAntKey] = useState('');
  const [antSaved, setAntSaved] = useState(false);

  useEffect(() => {
    setKey(getGeminiKey());
    setOaiKey(getOpenAIKey());
    setAntKey(getAnthropicKey());
    setProvider(getWriteProvider());
    const cfg = getFirebaseConfig();
    if (cfg) {
      setFbJson(JSON.stringify(cfg, null, 2));
      setHasFbConfig(true);
    }
  }, []);

  const handleSaveOAI = () => {
    if (!oaiKey.trim()) return;
    setOpenAIKey(oaiKey);
    setOaiSaved(true);
    setTimeout(() => setOaiSaved(false), 1500);
  };

  const handleClearOAI = () => {
    clearOpenAIKey();
    setOaiKey('');
  };

  const handleChangeProvider = (p: WriteProvider) => {
    setProvider(p);
    setWriteProvider(p);
  };

  const handleSaveAnt = () => {
    if (!antKey.trim()) return;
    setAnthropicKey(antKey);
    setAntSaved(true);
    setTimeout(() => setAntSaved(false), 1500);
  };

  const handleClearAnt = () => {
    clearAnthropicKey();
    setAntKey('');
  };

  const handleSaveKey = () => {
    if (!key.trim()) return;
    setGeminiKey(key);
    setKeySaved(true);
    setTimeout(() => {
      setKeySaved(false);
      onClose();
    }, 700);
  };

  const handleClearKey = () => {
    clearGeminiKey();
    setKey('');
  };

  const handleSaveFirebase = () => {
    setFbError('');
    if (!fbJson.trim()) return;
    try {
      setFirebaseConfig(fbJson);
      setFbSaved(true);
      setHasFbConfig(true);
      setTimeout(() => {
        setFbSaved(false);
        // Reload to re-init Firebase
        window.location.reload();
      }, 700);
    } catch (e: any) {
      setFbError(e.message || 'JSON inválido');
    }
  };

  const handleClearFirebase = () => {
    clearFirebaseConfig();
    setFbJson('');
    setHasFbConfig(false);
    window.location.reload();
  };

  const hasKey = key.trim().length > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-neutral-50 overflow-y-auto pt-14 pb-20"
    >
      <div className="max-w-2xl mx-auto px-6 py-8">
        {!required && (
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-sm font-bold text-neutral-500 hover:text-neutral-900 mb-6 transition-colors"
          >
            <ArrowLeft size={18} />
            Voltar
          </button>
        )}

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-neutral-900 mb-2">
            Configurações
          </h1>
          <p className="text-neutral-500 text-sm">
            {required
              ? 'Você precisa adicionar sua chave do Gemini pra começar a gerar conteúdo.'
              : 'Bring Your Own Key. Suas chaves ficam só no seu navegador.'}
          </p>
        </div>

        {/* GEMINI */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-violet-500 flex items-center justify-center">
              <Key size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-black text-neutral-900">Chave da API do Gemini</h2>
              <p className="text-xs text-neutral-500">Obrigatório pra gerar conteúdo</p>
            </div>
          </div>

          <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2">
            Sua chave
          </label>
          <div className="relative">
            <input
              type={show ? 'text' : 'password'}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 pr-12 text-sm font-mono text-neutral-900 outline-none focus:border-pink-300 focus:ring-4 focus:ring-pink-500/10 transition-all"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900 transition-colors"
              aria-label={show ? 'Ocultar' : 'Mostrar'}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 hover:text-pink-700 transition-colors"
            >
              Como pegar minha chave
              <ExternalLink size={12} />
            </a>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={handleSaveKey}
              disabled={!key.trim()}
              className="flex-1 bg-neutral-900 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {keySaved ? <><Check size={18} />Salvo!</> : 'Salvar chave'}
            </button>
            {hasKey && (
              <button
                onClick={handleClearKey}
                className="bg-white border border-neutral-200 text-neutral-500 font-bold py-3 px-4 rounded-xl transition-all hover:border-red-200 hover:text-red-500 active:scale-[0.99]"
                aria-label="Remover chave"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>

        {/* MODELO DE ESCRITA */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <PenLine size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-black text-neutral-900">Modelo de escrita</h2>
              <p className="text-xs text-neutral-500">Quem escreve os ganchos e o roteiro</p>
            </div>
          </div>

          <div className="flex bg-neutral-100 rounded-xl p-1 gap-1">
            {([['gemini', 'Gemini'], ['claude', 'Claude']] as [WriteProvider, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => handleChangeProvider(id)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-black tracking-tight transition-all ${
                  provider === id ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-400 hover:text-neutral-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {provider === 'claude' && (
            <div className="mt-5">
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2">
                Chave da API do Claude (Anthropic)
              </label>
              <input
                type="password"
                value={antKey}
                onChange={(e) => setAntKey(e.target.value)}
                placeholder="sk-ant-..."
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm font-mono text-neutral-900 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
              <div className="flex items-center gap-2 mt-3">
                <a
                  href="https://console.anthropic.com/settings/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  Pegar chave no Anthropic Console
                  <ExternalLink size={12} />
                </a>
              </div>
              <div className="mt-5 flex items-center gap-3">
                <button
                  onClick={handleSaveAnt}
                  disabled={!antKey.trim()}
                  className="flex-1 bg-neutral-900 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {antSaved ? <><Check size={18} />Salvo!</> : 'Salvar chave'}
                </button>
                {antKey.length > 0 && (
                  <button
                    onClick={handleClearAnt}
                    className="bg-white border border-neutral-200 text-neutral-500 font-bold py-3 px-4 rounded-xl transition-all hover:border-red-200 hover:text-red-500 active:scale-[0.99]"
                    aria-label="Remover chave Anthropic"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
              <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-100">
                <p className="text-[11px] text-amber-700 leading-relaxed font-medium">
                  O Claude escreve, mas <strong>não faz grounding</strong> (busca/validação de links). Mantenha a chave Gemini pra usar o "Validar e buscar online".
                </p>
              </div>
            </div>
          )}
        </div>

        {/* OPENAI — opcional */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-black text-neutral-900">Chave da API do OpenAI</h2>
              <p className="text-xs text-neutral-500">Opcional — pra gerar capas com IA</p>
            </div>
          </div>

          <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2">
            Sua chave
          </label>
          <input
            type="password"
            value={oaiKey}
            onChange={(e) => setOaiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm font-mono text-neutral-900 outline-none focus:border-emerald-300 focus:ring-4 focus:ring-emerald-500/10 transition-all"
          />

          <div className="flex items-center gap-2 mt-3">
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              Pegar chave no OpenAI Platform
              <ExternalLink size={12} />
            </a>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={handleSaveOAI}
              disabled={!oaiKey.trim()}
              className="flex-1 bg-neutral-900 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {oaiSaved ? <><Check size={18} />Salvo!</> : 'Salvar chave'}
            </button>
            {oaiKey.length > 0 && (
              <button
                onClick={handleClearOAI}
                className="bg-white border border-neutral-200 text-neutral-500 font-bold py-3 px-4 rounded-xl transition-all hover:border-red-200 hover:text-red-500 active:scale-[0.99]"
                aria-label="Remover chave OpenAI"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>

        {/* FIREBASE — opcional */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center">
              <Flame size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-black text-neutral-900">Firebase Config</h2>
              <p className="text-xs text-neutral-500">Opcional — pra salvar histórico e fazer login</p>
            </div>
          </div>

          <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2">
            Cole o JSON do seu Firebase Web App
          </label>
          <textarea
            value={fbJson}
            onChange={(e) => setFbJson(e.target.value)}
            placeholder={`{\n  "projectId": "...",\n  "appId": "...",\n  "apiKey": "...",\n  "authDomain": "...",\n  "firestoreDatabaseId": "(default)"\n}`}
            rows={8}
            className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-xs font-mono text-neutral-900 outline-none focus:border-orange-300 focus:ring-4 focus:ring-orange-500/10 transition-all resize-none"
          />

          {fbError && (
            <p className="mt-2 text-xs font-bold text-red-500">{fbError}</p>
          )}

          <div className="flex items-center gap-2 mt-3">
            <a
              href="https://console.firebase.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
            >
              Criar projeto Firebase
              <ExternalLink size={12} />
            </a>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={handleSaveFirebase}
              disabled={!fbJson.trim()}
              className="flex-1 bg-neutral-900 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {fbSaved ? <><Check size={18} />Salvo!</> : 'Salvar Firebase'}
            </button>
            {hasFbConfig && (
              <button
                onClick={handleClearFirebase}
                className="bg-white border border-neutral-200 text-neutral-500 font-bold py-3 px-4 rounded-xl transition-all hover:border-red-200 hover:text-red-500 active:scale-[0.99]"
                aria-label="Remover config Firebase"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>

          <div className="mt-6 p-4 bg-neutral-50 rounded-xl border border-neutral-100">
            <p className="text-xs text-neutral-500 leading-relaxed">
              <strong className="text-neutral-700">Sem Firebase, o app funciona normal</strong> — só não salva histórico nem faz login. Tudo fica no seu navegador.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
