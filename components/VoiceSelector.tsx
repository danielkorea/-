
import React, { useState } from 'react';
import { VOICE_PROFILES, VoiceProfile } from '../types';
import { Play, Volume2, User, Sparkles, Check } from 'lucide-react';

interface VoiceSelectorProps {
  selectedVoiceId: string;
  onSelect: (voiceId: string) => void;
  onPlaySample: (text: string, voiceId: string) => void;
  isPlayingSample: boolean;
}

const VoiceSelector: React.FC<VoiceSelectorProps> = ({ 
  selectedVoiceId, 
  onSelect, 
  onPlaySample,
  isPlayingSample 
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);

  const handlePreview = (e: React.MouseEvent, profile: VoiceProfile) => {
    e.stopPropagation();
    setPlayingId(profile.id);
    onPlaySample(profile.sampleText, profile.id);
    // Note: We don't have a reliable callback for sample end here without more state,
    // so we'll just let the UI show "playing" state for a bit.
    setTimeout(() => setPlayingId(null), 5000);
  };

  return (
    <div className="flex flex-col space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Sparkles size={14} className="text-brand-500" />
          Choose Your Tutor
        </h2>
      </div>
      
      <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar pb-4">
        {VOICE_PROFILES.map((profile) => {
          const isSelected = selectedVoiceId === profile.id;
          const isCurrentlyPlaying = playingId === profile.id && isPlayingSample;

          return (
            <div
              key={profile.id}
              onClick={() => onSelect(profile.id)}
              className={`group relative flex flex-col p-4 rounded-2xl border transition-all cursor-pointer ${
                isSelected 
                  ? 'bg-brand-50 border-brand-500 shadow-sm' 
                  : 'bg-white border-slate-100 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              {/* Header: Name & Selection Indicator */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <User size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${isSelected ? 'text-brand-900' : 'text-slate-800'}`}>
                        {profile.name}
                      </span>
                      {/* Fix: comparison logic to handle the only supported locale 'zh-HK' correctly */}
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 font-mono">
                        {profile.locale === 'zh-HK' ? 'HK' : 'INTL'}
                      </span>
                    </div>
                    <div className="text-xs text-brand-600 font-medium">
                      {profile.style}
                    </div>
                  </div>
                </div>
                
                {isSelected && (
                  <div className="bg-brand-600 text-white rounded-full p-1">
                    <Check size={12} />
                  </div>
                )}
              </div>

              {/* Description */}
              <p className="text-xs text-slate-500 leading-relaxed mb-4 pl-1">
                {profile.description}
              </p>

              {/* Footer: Scenario Tags & Preview Button */}
              <div className="flex items-end justify-between mt-auto">
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                    {profile.scenario.split(' & ')[0]}
                  </span>
                </div>
                
                <button
                  onClick={(e) => handlePreview(e, profile)}
                  disabled={isPlayingSample && !isCurrentlyPlaying}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isCurrentlyPlaying
                      ? 'bg-brand-600 text-white animate-pulse'
                      : 'bg-slate-900 text-white hover:bg-brand-700 active:scale-95'
                  } ${isPlayingSample && !isCurrentlyPlaying ? 'opacity-30 cursor-not-allowed' : ''}`}
                >
                  {isCurrentlyPlaying ? <Volume2 size={12} /> : <Play size={12} />}
                  {isCurrentlyPlaying ? 'Previewing...' : 'Listen'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VoiceSelector;
