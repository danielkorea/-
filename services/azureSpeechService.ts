import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk';

/**
 * Generates speech for the given text using Microsoft Azure Neural TTS.
 * Requires process.env.AZURE_SPEECH_KEY and process.env.AZURE_SPEECH_REGION.
 */
export const generateAzureSpeech = async (text: string, voiceName: string): Promise<ArrayBuffer> => {
  const speechKey = process.env.AZURE_SPEECH_KEY;
  const speechRegion = process.env.AZURE_SPEECH_REGION;

  if (!speechKey || !speechRegion) {
    console.warn("Azure Speech credentials missing. Please set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION.");
    throw new Error("Azure Speech credentials missing.");
  }

  const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(speechKey, speechRegion);
  speechConfig.speechSynthesisVoiceName = voiceName;
  
  // Create synthesizer with null audio config to prevent automatic playback 
  // (we want to get the data to control playback manually)
  const synthesizer = new SpeechSDK.SpeechSynthesizer(speechConfig, null as any);

  return new Promise((resolve, reject) => {
    synthesizer.speakTextAsync(
      text,
      (result) => {
        if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
          resolve(result.audioData);
        } else {
          const errorDetails = result.errorDetails;
          console.error("Speech synthesis canceled: " + errorDetails);
          reject(new Error("Speech synthesis failed: " + errorDetails));
        }
        synthesizer.close();
      },
      (error) => {
        console.error("Speech synthesis error: " + error);
        synthesizer.close();
        reject(error);
      }
    );
  });
};