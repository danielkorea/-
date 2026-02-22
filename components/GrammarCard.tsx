
import React from 'react';
import { AnalysisResult } from '../types';
import { MessageSquare, Lightbulb, ListChecks, BookOpen, Tag } from 'lucide-react';
import InteractiveText from './InteractiveText';

interface GrammarCardProps {
  analysis: AnalysisResult;
  locale?: 'zh-HK';
  onPlayWord?: (word: string) => void;
}

const GrammarCard: React.FC<GrammarCardProps> = ({ analysis, onPlayWord }) => {
  return (
    <div className="space-y-6 w-full">
      
      {/* 內容要點 Summary */}
      {analysis.summaryPoints && analysis.summaryPoints.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">
            <ListChecks size={16} className="mr-2 text-brand-500" />
            內容摘要
          </div>
          <div className="space-y-3">
            {analysis.summaryPoints.map((point, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-500 flex-shrink-0" />
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {point}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 重點詞彙 Key Terms with Jyutping */}
      {analysis.keyTerms && analysis.keyTerms.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
           <div className="flex items-center text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">
            <BookOpen size={16} className="mr-2 text-brand-500" />
            核心詞彙與重點
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {analysis.keyTerms.map((term, i) => (
               <div key={i} className="flex flex-col bg-orange-50/50 p-3 rounded-xl border border-orange-100 hover:border-brand-200 transition-all group">
                  <div className="flex items-center justify-between mb-1">
                     <span className="font-bold text-slate-800 text-sm group-hover:text-brand-600 cursor-pointer" onClick={() => onPlayWord && onPlayWord(term.term)}>
                        {term.term}
                     </span>
                     <span className="text-[10px] px-2 py-0.5 bg-white border border-slate-200 text-slate-500 rounded-full font-medium uppercase tracking-wider flex items-center gap-1">
                        <Tag size={10} />
                        {term.type}
                     </span>
                  </div>
                  {term.jyutping && (
                    <div className="text-[10px] text-brand-600 font-mono font-bold mb-1">{term.jyutping}</div>
                  )}
                  <span className="text-xs text-slate-600 leading-relaxed">{term.definition}</span>
               </div>
            ))}
          </div>
        </div>
      )}

      {/* AI 回覆 Response */}
      <div className="rounded-2xl border shadow-sm p-6 bg-gradient-to-br from-white via-white to-brand-50/50 border-brand-100">
         <div className="flex items-center justify-between mb-4 pb-3 border-b border-brand-100/30">
            <div className="flex items-center text-brand-700 font-bold">
               <MessageSquare size={18} className="mr-2" />
               <span>導師點評</span>
            </div>
         </div>
         
         <div className="mb-4 text-lg text-slate-800 leading-relaxed font-medium">
             <InteractiveText 
                text={analysis.response || "..."} 
                onPlayWord={onPlayWord}
             />
         </div>

         <div className="text-slate-500 text-sm bg-brand-50/50 p-3 rounded-xl border border-brand-100/20 italic">
            翻譯（書面語）：{analysis.translation}
         </div>
      </div>

      {/* 語法/搭配分析 Grammar Points */}
      {analysis.grammarPoints && analysis.grammarPoints.length > 0 && (
        <div className="grid gap-4 grid-cols-1">
          {analysis.grammarPoints.map((point, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center mb-4">
                <div className="bg-amber-100 text-amber-700 p-2 rounded-lg mr-3">
                  <Lightbulb size={18} />
                </div>
                <h4 className="font-bold text-slate-800">{point.title}</h4>
              </div>
              
              <p className="text-slate-600 text-sm mb-4 leading-relaxed bg-slate-50 p-3 rounded-xl">
                {point.explanation}
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">例句</div>
                  <div className="space-y-2">
                    {point.examples.map((ex, i) => (
                      <div key={i} className="text-sm text-slate-700 italic flex items-start">
                        <span className="text-brand-500 font-bold mr-2">·</span>
                        「{ex}」
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border-l border-slate-100 pl-4">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">適用場景</div>
                  <p className="text-sm text-slate-600">{point.scenario}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GrammarCard;
