import React from 'react';
import { ChatMessage, AiResponse } from '../types';
import { TrashIcon } from './Icons';

interface HistoryViewProps {
  messages: ChatMessage[];
  onClearHistory: () => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ messages, onClearHistory }) => {
  const handleClearHistory = () => {
    const isConfirmed = window.confirm("Are you sure you want to clear the chat history? This action cannot be undone.");
    if (isConfirmed) {
      onClearHistory();
    }
  };

  return (
    <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8 border-b-2 border-gray-700 pb-4">
          <h2 className="text-4xl font-bold text-white font-serif">Chat History</h2>
          {messages.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="flex items-center space-x-2 bg-red-900/50 hover:bg-red-700/70 text-red-400 font-semibold py-2 px-4 rounded-full transition-colors duration-200"
            >
              <TrashIcon className="w-5 h-5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
        
        {messages.length === 0 ? (
          <div className="text-center bg-gray-800 p-10 rounded-2xl border border-gray-700">
            <h3 className="text-2xl text-gray-400">No history yet.</h3>
            <p className="text-gray-500 mt-2">Start a conversation with CineVoice to see your history here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg) => (
              <div key={msg.id}>
                {msg.role === 'user' ? (
                  <div className="flex justify-end">
                    <div className="bg-gray-800 border border-cyan-700/50 text-white rounded-l-xl rounded-tr-xl py-2 px-4 max-w-lg">
                      <p className="font-semibold text-cyan-400 text-sm mb-1">You</p>
                      <p>{msg.content as string}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-start">
                     <div className="bg-gray-800 border border-gray-700 text-white rounded-r-xl rounded-tl-xl py-2 px-4 max-w-lg">
                        <p className="font-semibold text-gray-400 text-sm mb-1">CineVoice</p>
                        {typeof msg.content === 'string' ? (
                            <p>{msg.content}</p>
                        ) : (
                            <p className="italic">
                                Provided { (msg.content as AiResponse).recommendations.length } movie recommendations.
                            </p>
                        )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default HistoryView;