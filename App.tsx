
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Message, Sender, VOICE_PROFILES } from './types';
import { analyzeContent, generateGeminiSpeech } from './services/geminiService';
import { generateAzureSpeech } from './services/azureSpeechService';
import { playAudioBuffer, decodeAudioData, playBrowserSpeech } from './utils/audioUtils';
import GrammarCard from './components/GrammarCard';
import InputArea from './components/InputArea';
import VoiceSelector from './components/VoiceSelector';
import InteractiveText from './components/InteractiveText';
import { Volume2, Loader2, Bot, User, Sparkles, Square } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: Sender.AI,
      text: "哈囉親愛嘅～我係琪琪。終於等到你喇！想唔想同我嚟一場「體液」交換式嘅學習呀？哎呀，我係話我講你聽，用我嘅聲帶同你嘅耳膜交流呀！快啲開始咯～",
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [currentVoiceId, setCurrentVoiceId] = useState<string>('kiki');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const wordAudioCache = useRef<Map<string, AudioBuffer>>(new Map());
  const currentVoiceIdRef = useRef(currentVoiceId);
  const audioContextRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastRequestIdRef = useRef<number>(0);

  useEffect(() => { currentVoiceIdRef.current = currentVoiceId; }, [currentVoiceId]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const currentProfile = useMemo(() => 
    VOICE_PROFILES.find(v => v.id === currentVoiceId) || VOICE_PROFILES[0], 
  [currentVoiceId]);

  const initAudioContext = async () => {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
    }
    if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
    return audioContextRef.current;
  };

  const stopAllAudio = () => {
    if (activeSourceRef.current) { try { activeSourceRef.current.stop(); } catch (e) {} activeSourceRef.current = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsPlayingAudio(false);
  };

  const handleInterrupt = () => { lastRequestIdRef.current += 1; setLoading(false); stopAllAudio(); };

  const handlePlayAudio = async (text: string, voiceIdOverride?: string) => {
    if (!text) return;
    stopAllAudio();
    setIsPlayingAudio(true);

    const voiceId = voiceIdOverride || currentVoiceIdRef.current;
    const profile = VOICE_PROFILES.find(v => v.id === voiceId) || VOICE_PROFILES[0];
    const runFallback = () => playBrowserSpeech(text, 'zh-HK', () => setIsPlayingAudio(false));

    try {
      const ctx = await initAudioContext();
      let arrayBuffer: ArrayBuffer | undefined;
      try { arrayBuffer = await generateAzureSpeech(text, profile.azureVoiceName); } catch (e) {}
      if (!arrayBuffer) { try { arrayBuffer = await generateGeminiSpeech(text, profile.geminiVoiceName); } catch (e) {} }

      if (arrayBuffer) {
        const audioBuffer = await decodeAudioData(new Uint8Array(arrayBuffer), ctx);
        activeSourceRef.current = playAudioBuffer(ctx, audioBuffer, () => { setIsPlayingAudio(false); activeSourceRef.current = null; });
      } else runFallback();
    } catch (error) { runFallback(); }
  };

  const handleWordHover = async (word: string) => {
    if (!word) return;
    const cacheKey = `${currentVoiceIdRef.current}-${word}`;
    const profile = currentProfile;

    if (wordAudioCache.current.has(cacheKey)) {
        try { playAudioBuffer(await initAudioContext(), wordAudioCache.current.get(cacheKey)!); } catch (e) { playBrowserSpeech(word, 'zh-HK'); }
        return;
    }

    try {
        const ctx = await initAudioContext();
        let arrayBuffer: ArrayBuffer | undefined;
        try { arrayBuffer = await generateAzureSpeech(word, profile.azureVoiceName); } catch (e) {}
        if (arrayBuffer) {
             const audioBuffer = await decodeAudioData(new Uint8Array(arrayBuffer), ctx);
             wordAudioCache.current.set(cacheKey, audioBuffer);
             playAudioBuffer(ctx, audioBuffer);
        } else playBrowserSpeech(word, 'zh-HK');
    } catch (error) { playBrowserSpeech(word, 'zh-HK'); }
  };

  const handleSend = async (text: string, image?: string) => {
    if (!text.trim() && !image) return;
    stopAllAudio();
    const requestId = ++lastRequestIdRef.current;
    const userMsgId = Date.now().toString();
    setMessages(prev => [...prev, { id: userMsgId, sender: Sender.USER, text, image }]);
    setLoading(true);

    try {
      const analysis = await analyzeContent(text, image, currentProfile);
      if (requestId !== lastRequestIdRef.current) return;
      if (analysis.correctedText) {
        setMessages(prev => prev.map(msg => msg.id === userMsgId ? { ...msg, text: analysis.correctedText } : msg));
      }
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: Sender.AI, analysis }]);
      if (analysis.response) handlePlayAudio(analysis.response);
    } catch (error) {
      if (requestId !== lastRequestIdRef.current) return;
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: Sender.AI, text: "唔好意思，系統出咗少少問題，請試多次。" }]);
    } finally {
      if (requestId === lastRequestIdRef.current) setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-orange-50/20 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-slate-200 bg-white hidden md:flex flex-col p-6">
        <div className="flex items-center gap-3 mb-8">
           <div className="bg-brand-600 p-2 rounded-xl shadow-lg shadow-brand-200">
              <Bot className="text-white" size={24} />
           </div>
           <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">粵學粵正</h1>
              <p className="text-[10px] text-brand-600 font-bold uppercase tracking-widest">Cantonese Master</p>
           </div>
        </div>
        
        <div className="flex-1 overflow-hidden">
          <VoiceSelector selectedVoiceId={currentVoiceId} onSelect={(id) => { handleInterrupt(); setCurrentVoiceId(id); }} onPlaySample={handlePlayAudio} isPlayingSample={isPlayingAudio} />
        </div>

        <div className="mt-6 p-4 rounded-2xl bg-orange-50 border border-orange-100 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-2 opacity-10"><Sparkles size={48} className="text-brand-600" /></div>
           <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mb-2">學習小貼士</p>
           <p className="text-xs text-slate-600 leading-relaxed">琪琪教你：粵語入面有好多詞彙其實好「曖昧」㗎，例如「開房」... 係指開電腦房打機呀，你諗咗去邊？</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col h-full relative">
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 z-20">
           <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-semibold text-slate-700">導師 {currentProfile.name} 在線</span>
           </div>
           {(isPlayingAudio || loading) && (
             <div className="flex items-center gap-3">
                <button onClick={handleInterrupt} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 text-red-600 border border-red-100 text-xs font-bold hover:bg-red-100 transition-colors shadow-sm">
                  <Square size={12} fill="currentColor" /> 停止
                </button>
             </div>
           )}
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === Sender.USER ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] lg:max-w-[800px] flex gap-4 ${msg.sender === Sender.USER ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center mt-1 shadow-sm ${msg.sender === Sender.USER ? 'bg-brand-600 text-white' : 'bg-white text-brand-600 border border-slate-100'}`}>
                  {msg.sender === Sender.USER ? <User size={20} /> : <Bot size={22} />}
                </div>
                <div className={`flex flex-col ${msg.sender === Sender.USER ? 'items-end' : 'items-start'} flex-1`}>
                  {msg.image && <img src={`data:image/jpeg;base64,${msg.image}`} alt="Uploaded" className="mb-3 max-w-sm rounded-2xl border border-slate-200 shadow-sm"/>}
                  {msg.sender === Sender.USER ? (
                    <div className="bg-slate-900 text-white px-5 py-3 rounded-2xl rounded-tr-none shadow-sm text-sm font-medium">
                      <InteractiveText text={msg.text || ""} isUser={true} onPlayWord={handleWordHover} />
                    </div>
                  ) : msg.analysis ? (
                    <div className="relative group w-full">
                      <GrammarCard analysis={msg.analysis} onPlayWord={handleWordHover} />
                      <button onClick={() => handlePlayAudio(msg.analysis!.response)} disabled={isPlayingAudio} className={`absolute -top-2 -right-2 p-3 rounded-2xl bg-white shadow-lg border border-slate-100 transition-all z-10 ${isPlayingAudio ? 'text-brand-400' : 'text-brand-600 hover:scale-105 active:scale-95'}`}>
                        {isPlayingAudio ? <Loader2 size={18} className="animate-spin" /> : <Volume2 size={18} />}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 px-6 py-5 rounded-2xl rounded-tl-none shadow-sm text-slate-700 text-sm leading-relaxed max-w-2xl">
                       <InteractiveText text={msg.text || ""} onPlayWord={handleWordHover} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start ml-14">
                <div className="bg-white border border-slate-200 px-5 py-3 rounded-2xl shadow-sm flex items-center gap-3">
                   <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                   </div>
                   <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">琪琪諗緊點撩你...</span>
                </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="p-6 bg-white border-t border-slate-100">
          <InputArea onSend={handleSend} loading={loading} />
        </div>
      </div>
    </div>
  );
};

export default App;
