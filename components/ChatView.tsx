import React, { useRef, useEffect } from 'react';
import { ChatMessage, AiResponse, Movie as MovieType, VoiceOption, LanguageOption } from '../types';
import MovieCard from './MovieCard';
import { MicIcon, SendIcon, StopIcon, SpeakerIcon, GlobeIcon, TrashIcon } from './Icons';

interface ChatViewProps {
    messages: ChatMessage[];
    isLoading: boolean;
    isRecording: boolean;
    sendMessage: (text: string) => void;
    toggleRecording: () => void;
    onToggleWishlist: (movie: MovieType) => void;
    onGiveFeedback: (movie: MovieType) => void;
    wishlist: MovieType[];
    currentVoice: VoiceOption;
    setCurrentVoice: (voice: VoiceOption) => void;
    voiceOptions: VoiceOption[];
    currentLanguage: LanguageOption;
    setCurrentLanguage: (lang: LanguageOption) => void;
    supportedLanguages: LanguageOption[];
    clearMessages: () => void;
}

const Message: React.FC<{ message: ChatMessage; onToggleWishlist: (movie: MovieType) => void; onGiveFeedback: (movie: MovieType) => void; wishlist: MovieType[]; }> = ({ message, onToggleWishlist, onGiveFeedback, wishlist }) => {
    const isInWishlist = (movieTitle: string) => wishlist.some(item => item.title === movieTitle);

    if (message.role === 'user') {
        return (
            <div className="flex justify-end mb-4">
                <div className="bg-cyan-600 text-white rounded-l-2xl rounded-tr-2xl py-3 px-5 max-w-lg">
                    <p>{message.content as string}</p>
                </div>
            </div>
        );
    }

    if (typeof message.content === 'string') {
        return (
             <div className="flex justify-start mb-4">
                <div className="bg-gray-700 text-white rounded-r-2xl rounded-tl-2xl py-3 px-5 max-w-lg">
                    <p>{message.content}</p>
                </div>
            </div>
        );
    }

    const aiResponse = message.content as AiResponse;

    return (
        <div className="flex flex-col items-start mb-4 space-y-4">
            <div className="bg-gray-700 text-white rounded-r-2xl rounded-tl-2xl py-3 px-5 max-w-lg">
              <p className="italic">"{aiResponse.intro_dialogue}"</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {aiResponse.recommendations.map((movie) => (
                    <MovieCard 
                        key={movie.title} 
                        movie={movie} 
                        onToggleWishlist={onToggleWishlist}
                        isInWishlist={isInWishlist(movie.title)}
                        onGiveFeedback={onGiveFeedback}
                    />
                ))}
            </div>
            <div className="bg-gray-700 text-white rounded-r-2xl rounded-tl-2xl py-3 px-5 max-w-lg">
              <p className="italic">"{aiResponse.closing_dialogue}"</p>
            </div>
        </div>
    );
};


const ChatView: React.FC<ChatViewProps> = ({ messages, isLoading, isRecording, sendMessage, toggleRecording, onToggleWishlist, onGiveFeedback, wishlist, currentVoice, setCurrentVoice, voiceOptions, currentLanguage, setCurrentLanguage, supportedLanguages, clearMessages }) => {
    const [inputValue, setInputValue] = React.useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        sendMessage(inputValue);
        setInputValue('');
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    };
    
    const handleClearHistory = () => {
        const isConfirmed = window.confirm("Are you sure you want to clear the chat history? This action cannot be undone.");
        if (isConfirmed) {
          clearMessages();
        }
    };

    return (
        <>
            <main className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto">
                    {messages.map((msg) => <Message key={msg.id} message={msg} onToggleWishlist={onToggleWishlist} onGiveFeedback={onGiveFeedback} wishlist={wishlist} />)}
                    {isLoading && (
                         <div className="flex justify-start mb-4">
                            <div className="bg-gray-700 rounded-r-2xl rounded-tl-2xl py-3 px-5">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse delay-0"></div>
                                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse delay-200"></div>
                                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse delay-400"></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>
            </main>

            <footer className="bg-gray-800/50 backdrop-blur-sm border-t border-gray-700 p-4">
                <div className="max-w-4xl mx-auto flex items-center space-x-2 sm:space-x-4">
                    <button
                        onClick={handleClearHistory}
                        disabled={isLoading || messages.length === 0}
                        className="bg-gray-600 hover:bg-red-600 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-full p-3 transition-colors flex-shrink-0"
                        title="Clear Chat History"
                    >
                        <TrashIcon className="w-6 h-6" />
                    </button>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Tell me what you're in the mood for..."
                        className="flex-1 bg-gray-700 border-2 border-gray-600 rounded-full py-3 px-5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading || !inputValue.trim()}
                        className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-full p-3 transition-colors flex-shrink-0"
                    >
                        <SendIcon className="w-6 h-6" />
                    </button>
                    <button
                        onClick={toggleRecording}
                        disabled={isLoading}
                        className={`rounded-full p-3 transition-colors flex-shrink-0 ${
                            isRecording 
                                ? 'bg-red-600 hover:bg-red-500 animate-pulse' 
                                : 'bg-gray-600 hover:bg-gray-500'
                        } disabled:bg-gray-600 disabled:cursor-not-allowed`}
                    >
                        {isRecording ? <StopIcon className="w-6 h-6 text-white"/> : <MicIcon className="w-6 h-6 text-white" />}
                    </button>
                    <div className="hidden sm:flex items-center space-x-2">
                        <div className="flex items-center space-x-2 bg-gray-700/80 rounded-full p-1 border border-gray-600">
                            <GlobeIcon className="w-5 h-5 text-cyan-400 ml-2"/>
                            <select
                                value={currentLanguage.code}
                                onChange={(e) => {
                                    const selectedLang = supportedLanguages.find(v => v.code === e.target.value);
                                    if(selectedLang) setCurrentLanguage(selectedLang);
                                }}
                                className="bg-transparent text-white border-none focus:ring-0 outline-none appearance-none pr-2 cursor-pointer text-sm font-medium"
                            >
                                {supportedLanguages.map(lang => (
                                    <option key={lang.code} value={lang.code} className="bg-gray-800">{lang.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center space-x-2 bg-gray-700/80 rounded-full p-1 border border-gray-600">
                            <SpeakerIcon className="w-5 h-5 text-cyan-400 ml-2"/>
                            <select
                                value={currentVoice.id}
                                onChange={(e) => {
                                    const selectedVoice = voiceOptions.find(v => v.id === e.target.value);
                                    if(selectedVoice) setCurrentVoice(selectedVoice);
                                }}
                                className="bg-transparent text-white border-none focus:ring-0 outline-none appearance-none pr-2 cursor-pointer text-sm font-medium"
                            >
                                {voiceOptions.map(voice => (
                                    <option key={voice.id} value={voice.id} className="bg-gray-800">{voice.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    );
};

export default ChatView;