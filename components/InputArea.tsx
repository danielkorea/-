
import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Image as ImageIcon, StopCircle, X } from 'lucide-react';

// Speech API Types
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onstart: (() => void) | null;
  onend: (() => void) | null;
}

interface InputAreaProps {
  onSend: (text: string, image?: string) => void;
  loading: boolean;
}

const InputArea: React.FC<InputAreaProps> = ({ onSend, loading }) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSendRef = useRef(false);
  const inputTextRef = useRef(inputText);

  useEffect(() => {
    inputTextRef.current = inputText;
  }, [inputText]);

  useEffect(() => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'zh-HK'; // Update to Cantonese

      recognition.onstart = () => resetSilenceTimer();

      recognition.onresult = (event: any) => {
        resetSilenceTimer();
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          }
        }
        if (final) {
          setInputText((prev) => prev + (prev.length > 0 ? " " : "") + final);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        if (autoSendRef.current) {
          autoSendRef.current = false;
          const textToSend = inputTextRef.current;
          if (textToSend && textToSend.trim().length > 0) {
            onSend(textToSend.trim(), selectedImage || undefined);
            setInputText('');
            setSelectedImage(null);
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
        autoSendRef.current = false;
      };

      recognitionRef.current = recognition;
    }
  }, [onSend, selectedImage]);

  const resetSilenceTimer = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = setTimeout(() => {
      autoSendRef.current = true;
      recognitionRef.current?.stop();
    }, 3000);
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
        alert("瀏覽器唔支援語音識別。");
        return;
    }
    if (isRecording) {
      autoSendRef.current = false;
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setSelectedImage(base64String.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!inputText.trim() && !selectedImage) || loading) return;
    if (isRecording) recognitionRef.current?.stop();
    
    onSend(inputText, selectedImage || undefined);
    setInputText('');
    setSelectedImage(null);
  };

  return (
    <div className="p-4 bg-white border-t border-slate-200">
      {selectedImage && (
        <div className="mb-2 inline-flex relative">
          <img src={`data:image/jpeg;base64,${selectedImage}`} alt="Preview" className="h-20 w-auto rounded-lg border border-slate-300" />
          <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow">
            <X size={12} />
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex gap-2 items-end">
        <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3 text-slate-500 hover:bg-slate-100 rounded-full mb-1">
          <ImageIcon size={20} />
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
        </button>
        <div className="flex-1 bg-slate-100 rounded-2xl p-2 flex items-start focus-within:ring-2 focus-within:ring-brand-500">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="打字或者講粵語..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 resize-none min-h-[44px] max-h-32 py-2 px-2"
            rows={1}
            onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
          />
        </div>
        <button type="button" onClick={toggleRecording} className={`p-3 rounded-full mb-1 ${isRecording ? 'bg-red-100 text-red-600 animate-pulse' : 'text-slate-500 hover:bg-slate-100'}`}>
          {isRecording ? <StopCircle size={24} /> : <Mic size={24} />}
        </button>
        <button type="submit" disabled={loading || (!inputText && !selectedImage)} className={`p-3 rounded-full mb-1 ${loading || (!inputText && !selectedImage) ? 'bg-slate-200 text-slate-400' : 'bg-brand-600 text-white hover:bg-brand-700'}`}>
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default InputArea;
