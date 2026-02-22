
import React from 'react';
import { WordDefinition } from '../types';
import { X, Volume2 } from 'lucide-react';

interface WordPopoverProps {
  data: WordDefinition | null;
  loading: boolean;
  position: { x: number; y: number } | null;
  onClose: () => void;
}

const WordPopover: React.FC<WordPopoverProps> = ({ data, loading, position, onClose }) => {
  if (!position) return null;

  const style: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(position.x, window.innerWidth - 340),
    top: position.y + 20,
    zIndex: 50,
  };

  const playPronunciation = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-HK';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div style={style} className="w-[22rem] bg-white rounded-xl shadow-2xl border border-slate-200 p-5 max-h-[80vh] overflow-y-auto">
      {loading ? (
        <div className="flex items-center justify-center h-20 space-x-2">
          <div className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" />
        </div>
      ) : data ? (
        <>
          <div className="flex justify-between items-start mb-1">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 leading-none">{data.word}</h3>
              <span className="text-xs font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded mt-2 inline-block">
                {data.partOfSpeech}
              </span>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
              <X size={20} />
            </button>
          </div>

          <div className="mb-4">
             <button onClick={() => playPronunciation(data.word)} className="flex items-center group bg-orange-50 text-brand-600 px-3 py-1.5 rounded-lg border border-orange-100 hover:bg-orange-100 transition-colors">
                <span className="font-bold font-mono mr-2">{data.jyutping}</span>
                <Volume2 size={16} />
             </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-900 mb-1">解釋</p>
              <p className="text-sm text-slate-700 leading-relaxed">{data.definitionCN}</p>
              {data.definitionEN && (
                <p className="text-sm text-slate-500 leading-relaxed italic mt-1">{data.definitionEN}</p>
              )}
            </div>

            {data.examples && data.examples.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">例句</p>
                <div className="space-y-3">
                  {data.examples.map((ex, i) => (
                    <div key={i} className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                      <p className="text-sm text-slate-800 mb-1 font-medium">「{ex.sentence}」</p>
                      <p className="text-xs text-slate-500">{ex.translation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="text-red-500 text-sm">未能載入解釋。</div>
      )}
    </div>
  );
};

export default WordPopover;
