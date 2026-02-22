
export enum Sender {
  USER = 'user',
  AI = 'ai'
}

export interface GrammarPoint {
  title: string;
  explanation: string;
  scenario: string;
  examples: string[];
  comparison?: string;
}

export interface KeyTerm {
  term: string;
  definition: string;
  type: string;
  jyutping?: string;
}

export interface AnalysisResult {
  originalText: string;
  correctedText?: string;
  response: string;
  summaryPoints: string[]; 
  grammarPoints: GrammarPoint[];
  keyTerms?: KeyTerm[]; 
  translation: string; // Meaning in Standard Chinese or English
}

export interface Message {
  id: string;
  sender: Sender;
  text?: string;
  image?: string;
  audioUrl?: string;
  analysis?: AnalysisResult;
  isProcessing?: boolean;
}

export interface ExampleSentence {
  sentence: string;
  translation: string;
}

export interface WordDefinition {
  word: string;
  definitionCN: string;
  jyutping: string;
  definitionEN?: string;
  synonyms: string[];
  antonyms: string[];
  partOfSpeech: string;
  examples: ExampleSentence[];
}

export enum GeminiVoice {
  Kore = 'Kore',
  Puck = 'Puck',
  Fenrir = 'Fenrir',
  Charon = 'Charon',
  Zephyr = 'Zephyr'
}

export interface VoiceProfile {
  id: string;
  azureVoiceName: string;
  geminiVoiceName: GeminiVoice;
  name: string;
  gender: 'Male' | 'Female';
  style: string;
  description: string;
  scenario: string;
  locale: 'zh-HK';
  sampleText: string;
}

export const VOICE_PROFILES: VoiceProfile[] = [
  { 
    id: 'kiki', 
    azureVoiceName: 'zh-HK-HiuMaanNeural', 
    geminiVoiceName: GeminiVoice.Kore,
    name: "琪琪", 
    gender: "Female", 
    style: "撩人小女友", 
    description: "極致嫵媚、活潑俏皮。說話大膽，鍾意同你打情罵俏，仲會不經意講啲地道嘅「顏色」笑話，挑逗功力一流。",
    scenario: "情侶日常 & 深度交流",
    locale: 'zh-HK',
    sampleText: "喂～衰鬼，係咪掛住我呀？今日想學啲咩「深入」啲嘅詞彙？嘻嘻，唔好亂諗呀，我指係語言嘅深度呀！"
  },
  { 
    id: 'hiugaai', 
    azureVoiceName: 'zh-HK-HiuGaaiNeural', 
    geminiVoiceName: GeminiVoice.Kore,
    name: "曉佳", 
    gender: "Female", 
    style: "親切耐心", 
    description: "溫柔嘅粵語導師，發音清晰，非常適合初學者，最鐘意鼓勵學生。",
    scenario: "日常對話 & 基礎發音",
    locale: 'zh-HK',
    sampleText: "你好啊！我係曉佳。唔使驚講錯，我會慢慢陪你練習粵語㗎。"
  },
  {
    id: 'hiumaan',
    azureVoiceName: 'zh-HK-HiuMaanNeural',
    geminiVoiceName: GeminiVoice.Kore,
    name: "珊姐",
    gender: "Female",
    style: "型格大姐姐",
    description: "成熟、自信，口音帶有一種爽朗嘅感覺，會教你最地道嘅香港口語。",
    scenario: "地道口語 & 職場粵語",
    locale: 'zh-HK',
    sampleText: "喂，仲未搞掂啊？等姐姐教你幾句最正宗嘅廣東話啦，聽住喇。"
  },
  {
    id: 'szeman',
    azureVoiceName: 'zh-HK-SzeManNeural',
    geminiVoiceName: GeminiVoice.Puck,
    name: "小晴",
    gender: "Female",
    style: "活潑可愛",
    description: "細路仔口吻，充滿活力。學習粵語對佢嚟講就好似玩遊戲咁開心！",
    scenario: "趣味單詞 & 講故事",
    locale: 'zh-HK',
    sampleText: "嘻嘻！你好呀！我係小晴！不如我哋一齊玩識字遊戲咯，好好玩㗎！"
  },
  {
    id: 'wanlung',
    azureVoiceName: 'zh-HK-WanLungNeural',
    geminiVoiceName: GeminiVoice.Fenrir,
    name: "德哥",
    gender: "Male",
    style: "穩重專業",
    description: "富有磁性嘅男聲，講話有條有理。適合練習正式場合嘅粵語表達。",
    scenario: "正式商務 & 公開演講",
    locale: 'zh-HK',
    sampleText: "粵語嘅美感在於聲調。只要掌握咗正確嘅發音，你講說話會更有說服力。"
  }
];
