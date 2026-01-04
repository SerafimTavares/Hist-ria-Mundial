
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { PodcastGenerationResult, VoiceName } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generatePodcastScript = async (topic: string): Promise<PodcastGenerationResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Gera um guião de podcast curto e impactante sobre o tópico: "${topic}". 
    O podcast chama-se "História Mundial por Serafim Tavares". 
    Perspectiva: Anti-imperialista rigorosa.
    Temas obrigatórios: Soft power, Hard power e Geoestratégia militar.
    Tom: Erudito, assertivo, frontal.
    Língua: Português de Portugal.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          script: { type: Type.STRING }
        },
        required: ["title", "script"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    return {
      title: "Análise Geoestratégica",
      script: response.text || "Erro ao processar conteúdo."
    };
  }
};

export const generateSpeech = async (text: string): Promise<Uint8Array> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Lê este guião com sotaque português de Portugal, voz de homem maduro e autoritário: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: VoiceName.FENRIR },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error("No audio data received from Gemini TTS");
  }

  return decodeBase64(base64Audio);
};

// Audio Utilities
function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioToBuffer(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
