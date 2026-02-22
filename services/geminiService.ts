
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AnalysisResult, WordDefinition, GeminiVoice, VoiceProfile } from "../types";
import { decodeBase64 } from "../utils/audioUtils";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_MODEL = "gemini-3-flash-preview";
const TTS_MODEL = "gemini-2.5-flash-preview-tts";

export const analyzeContent = async (text: string, image: string | undefined, persona: VoiceProfile): Promise<AnalysisResult> => {
  
  let instructions = "";

  if (image) {
    instructions = `
    用戶上傳咗一張圖。
    用戶輸入嘅文字（背景/問題）: "${text || ''}"

    任務:
    1. **糾正/提取**: 
       - 如果圖中有文字，將佢完美提取並整理。
       - 如果係場景圖，用流利、地道嘅粵語（口語）描述。
       - "correctedText" 係修正或拋光後嘅粵語內容。
    2. **內容整理**: 在 "summaryPoints" 總結內容嘅核心意思。
    3. **重點標註**: 提取內容中重要嘅粵語詞彙、俗語或虛詞（如「喇」、「㗎」、「咩」）到 "keyTerms"，並提供粵拼 (Jyutping)。
    4. **回覆**: 以導師身份自然地回覆用戶。
    `;
  } else {
    instructions = `
    用戶輸入: "${text}"
    
    任務:
    1. **糾正**: 將用戶嘅粵語輸入修正為最地道嘅香港口語，放入 "correctedText"。
    2. **內容整理**: 將用戶輸入嘅重點或核心短語總結到 "summaryPoints"。
    3. **重點標註**: 從修正後嘅內容提取重要詞彙、俗語或俚語到 "keyTerms"，必須包含粵拼 (Jyutping)。
    4. **回覆**: 產生一個自然、符合性格嘅粵語回覆。
    `;
  }

  const prompt = `
    你係 ${persona.name}，一位粵語導師。風格: ${persona.style}。
    
    ${instructions}

    5. **分析**: 識別內容中嘅語法點、助詞用法或地道搭配。
    6. **翻譯**: 提供你嘅回覆 (Response) 嘅書面語翻譯（標準中文）。
    
    輸出 JSON 格式。
  `;

  const schema = {
    type: Type.OBJECT,
    properties: {
      originalText: { type: Type.STRING },
      correctedText: { type: Type.STRING },
      response: { type: Type.STRING },
      translation: { type: Type.STRING },
      summaryPoints: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "2-4 個總結內容核心嘅要點。"
      },
      keyTerms: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING },
            jyutping: { type: Type.STRING },
            definition: { type: Type.STRING },
            type: { type: Type.STRING }
          }
        },
        description: "3-6 個重點詞彙或俗語，包含粵拼同簡短解釋。"
      },
      grammarPoints: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            explanation: { type: Type.STRING },
            scenario: { type: Type.STRING },
            examples: { type: Type.ARRAY, items: { type: Type.STRING } },
            comparison: { type: Type.STRING },
          }
        }
      }
    }
  };

  const parts: any[] = [];
  if (image) {
     parts.push({ inlineData: { mimeType: 'image/jpeg', data: image } });
  }
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    }
    throw new Error("Empty response from AI");
  } catch (error) {
    console.error("Analysis failed:", error);
    return {
        originalText: text,
        response: "唔好意思，我而家處理唔到你嘅請求，不如過一陣再試吓？",
        translation: "不好意思，我現在無法處理您的請求，請稍後再試。",
        summaryPoints: ["服務暫時不可用"],
        grammarPoints: []
    };
  }
};

export const getWordDetails = async (word: string, context: string): Promise<WordDefinition> => {
  const prompt = `解釋粵語詞彙 "${word}"。背景內容: "${context}"。
  提供粵拼 (Jyutping)。
  提供中文解釋同埋英文解釋 (definitionEN)。
  提供 2 個例句，包含書面語翻譯。
  返回 JSON。`;
  
  const schema = {
    type: Type.OBJECT,
    properties: {
      word: { type: Type.STRING },
      jyutping: { type: Type.STRING },
      definitionCN: { type: Type.STRING },
      definitionEN: { type: Type.STRING },
      partOfSpeech: { type: Type.STRING },
      synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
      antonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
      examples: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            sentence: { type: Type.STRING },
            translation: { type: Type.STRING }
          }
        }
      }
    }
  };

  const response = await ai.models.generateContent({
    model: ANALYSIS_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as WordDefinition;
  }
  throw new Error("Failed to get definition");
};

export const generateGeminiSpeech = async (text: string, voiceName: GeminiVoice): Promise<ArrayBuffer> => {
  try {
    const response = await ai.models.generateContent({
      model: TTS_MODEL,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName }
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data returned from Gemini");

    return decodeBase64(base64Audio).buffer;
  } catch (error) {
    throw error;
  }
};
