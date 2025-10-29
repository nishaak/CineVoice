import { useState, useRef, useCallback, useEffect } from 'react';
import { ChatMessage, VoiceOption, AiResponse, LanguageOption } from '../types';
import { getMovieRecommendations, synthesizeSpeech } from '../components/geminiService';
import { VOICE_OPTIONS, SUPPORTED_LANGUAGES } from '../constants';

// SpeechRecognition setup
// Fix: Cast window to `any` to access non-standard SpeechRecognition APIs and prevent TypeScript errors.
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
// Fix: Use `any` for the recognition object to resolve the name collision with the `SpeechRecognition` constructor and handle the lack of official types.
let recognition: any | null = null;
if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
}

// Fix: Per Gemini guidelines, implement decode function locally instead of using an external library like js-base64.
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Audio decoding utilities
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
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


export const useCineVoice = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
        const storedHistory = localStorage.getItem('cinevoice-chat-history');
        return storedHistory ? JSON.parse(storedHistory) : [];
    } catch (error) {
        console.error("Failed to load chat history from local storage:", error);
        return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentVoice, setCurrentVoice] = useState<VoiceOption>(VOICE_OPTIONS[0]);
  const [currentLanguage, setCurrentLanguage] = useState<LanguageOption>(SUPPORTED_LANGUAGES[0]);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
  }, []);
  
  // Save chat history to local storage whenever it changes
  useEffect(() => {
    try {
        localStorage.setItem('cinevoice-chat-history', JSON.stringify(messages));
    } catch (error) {
        console.error("Failed to save chat history to local storage:", error);
    }
  }, [messages]);

  const playAudio = useCallback(async (base64Audio: string) => {
    if (!audioContextRef.current || !base64Audio) return;
    try {
      const audioBytes = decode(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current, 24000, 1);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.start();
    } catch (error) {
      console.error("Failed to decode or play audio:", error);
    }
  }, []);
  
  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMessage: ChatMessage = { id: Date.now().toString(), role: 'user', content: text };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const aiResponseString = await getMovieRecommendations(text, messages); // Pass previous messages for context
      const aiResponse: AiResponse = JSON.parse(aiResponseString);
      
      const modelMessage: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', content: aiResponse };
      setMessages(prev => [...prev, modelMessage]);

      const fullDialogue = `${aiResponse.intro_dialogue} ${aiResponse.closing_dialogue}`;
      const audio = await synthesizeSpeech(fullDialogue, currentVoice.geminiVoice);
      if (audio) {
        await playAudio(audio);
      }

    } catch (error: any) {
      console.error("Error communicating with Gemini:", error);
      let content = "I'm having trouble connecting to the studio. Please try again later.";
      if (error?.message?.includes('429') || error?.message?.toLowerCase().includes('quota')) {
        content = "🎬 It seems I'm in high demand! The studio is a bit busy. Please give me a moment before your next line. (Rate limit exceeded)";
      }
      const errorMessage: ChatMessage = { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        content
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [currentVoice.geminiVoice, playAudio, messages]);


  const startRecording = () => {
    if (recognition && !isRecording) {
      recognition.lang = currentLanguage.code;
      recognition.start();
      setIsRecording(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        sendMessage(transcript);
        stopRecording();
      };
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        stopRecording();
      };
    }
  };

  const stopRecording = () => {
    if (recognition && isRecording) {
      recognition.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };
  
  const clearMessages = () => {
    setMessages([]);
  };

  return { messages, isLoading, isRecording, currentVoice, setCurrentVoice, currentLanguage, setCurrentLanguage, sendMessage, toggleRecording, clearMessages };
};
