
import { GoogleGenAI, Modality, GenerateContentResponse, Content } from '@google/genai';
import { SYSTEM_PROMPT, RESPONSE_SCHEMA, DASHBOARD_PROMPT, DASHBOARD_RESPONSE_SCHEMA } from '../constants';
import { PrebuiltVoiceName, ChatMessage, DashboardData, CachedDashboardData } from '../types';
import { sanitizeForTTS } from '../utils/textUtils';

let ai: GoogleGenAI | null = null;

const getAi = () => {
  if (!ai) {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set");
    }
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

/**
 * Converts the client-side chat message history into the format required by the Gemini API.
 * It summarizes AI responses to keep the prompt concise.
 * @param history The array of ChatMessage objects from the client.
 * @returns An array of Content objects for the API.
 */
const buildHistory = (history: ChatMessage[]): Content[] => {
    return history.map(msg => {
        let textContent = '';
        if (typeof msg.content === 'string') {
            textContent = msg.content;
        } else {
            // Summarize the AI's structured response to avoid sending huge JSON objects back as history
            const recommendations = msg.content.recommendations.map(r => r.title).join(', ');
            textContent = `${msg.content.intro_dialogue} [CineVoice recommended: ${recommendations}] ${msg.content.closing_dialogue}`;
        }
        return {
            role: msg.role,
            parts: [{ text: textContent }]
        };
    });
};

export const getMovieRecommendations = async (message: string, history: ChatMessage[]): Promise<string> => {
  const aiInstance = getAi();
  
  const contents: Content[] = [
      ...buildHistory(history),
      { role: 'user', parts: [{ text: message }] }
  ];

  const result = await aiInstance.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
      },
  });
  
  return result.text;
};

const CACHE_KEY = 'cinevoice-dashboard-cache';
const CACHE_DURATION_MS = 6 * 60 * 60 * 1000; // 6 hours

export const getDashboardData = async (): Promise<string> => {
    try {
        const cachedItem = localStorage.getItem(CACHE_KEY);
        if (cachedItem) {
            const cachedData: CachedDashboardData = JSON.parse(cachedItem);
            if (Date.now() - cachedData.timestamp < CACHE_DURATION_MS) {
                console.log("Returning cached dashboard data.");
                return JSON.stringify(cachedData.data);
            }
        }
    } catch (error) {
        console.error("Error reading from dashboard cache:", error);
    }

    console.log("Fetching new dashboard data from API.");
    const aiInstance = getAi();
    const result = await aiInstance.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: DASHBOARD_PROMPT,
        config: {
            responseMimeType: 'application/json',
            responseSchema: DASHBOARD_RESPONSE_SCHEMA,
        },
    });

    try {
        const responseData: DashboardData = JSON.parse(result.text);
        const cachePayload: CachedDashboardData = {
            timestamp: Date.now(),
            data: responseData,
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify(cachePayload));
    } catch (error) {
        console.error("Error saving to dashboard cache:", error);
    }

    return result.text;
};


export const synthesizeSpeech = async (text: string, voice: PrebuiltVoiceName): Promise<string | null> => {
  try {
    const aiInstance = getAi();
    // Sanitize the text to remove characters that can cause the TTS API to fail (e.g., emojis)
    const cleanText = sanitizeForTTS(text);
    if (!cleanText) return null;

    const response: GenerateContentResponse = await aiInstance.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text: cleanText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("Error synthesizing speech:", error);
    return null;
  }
};