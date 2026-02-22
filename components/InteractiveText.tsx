
import React, { useState, useRef, useEffect } from 'react';
import { getWordDetails } from '../services/geminiService';
import { WordDefinition } from '../types';
import WordPopover from './WordPopover';

interface InteractiveTextProps {
  text: string;
  isUser?: boolean;
  onPlayWord?: (word: string) => void;
}

const InteractiveText: React.FC<InteractiveTextProps> = ({ text, isUser = false, onPlayWord }) => {
  const [popoverData, setPopoverData] = useState<WordDefinition | null>(null);
  const [loading, setLoading] = useState(false);
  const [popoverPos, setPopoverPos] = useState<{ x: number; y: number } | null>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => { if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current); };
  }, []);

  const handleMouseEnter = (word: string) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    const cleanWord = word.trim();
    if (!cleanWord) return;

    hoverTimeoutRef.current = setTimeout(() => {
        if (onPlayWord) onPlayWord(cleanWord);
    }, 600);
  };

  const handleMouseLeave = () => { if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current); };

  const handleClick = async (e: React.MouseEvent, word: string) => {
    e.stopPropagation();
    const cleanWord = word.trim();
    if (!cleanWord) return;

    setPopoverPos({ x: e.clientX, y: e.clientY });
    setLoading(true);
    setPopoverData(null);

    try {
      const data = await getWordDetails(cleanWord, text);
      setPopoverData(data);
    } catch (err) {
      setPopoverData(null);
    } finally {
      setLoading(false);
    }
  };

  // Chinese splitting: For interactive purposes, treat individual characters or short runs as segments.
  // Fix: Explicitly type segments as string[] to ensure char is recognized as string in the map.
  const segments: string[] = Array.from(text || "");

  return (
    <>
      <span className="leading-relaxed break-words font-sans">
        {segments.map((char: string, index: number) => (
          <span
            key={index}
            className={`word-hover relative inline-block transition-colors rounded px-0.5 cursor-pointer ${
              isUser ? 'hover:bg-brand-500 hover:text-white' : 'hover:bg-brand-100 hover:text-brand-700'
            }`}
            onMouseEnter={() => handleMouseEnter(char)}
            onMouseLeave={handleMouseLeave}
            onClick={(e) => handleClick(e, char)}
          >
            {char}
          </span>
        ))}
      </span>

      {popoverPos && (
        <>
            <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setPopoverPos(null)} />
            <WordPopover data={popoverData} loading={loading} position={popoverPos} onClose={() => setPopoverPos(null)} />
        </>
      )}
    </>
  );
};

export default InteractiveText;
