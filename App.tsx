import React, { useState, useEffect, useCallback } from 'react';
import { useCineVoice } from './hooks/useCineVoice';
import { Movie as MovieType, Feedback } from './types';
import { VOICE_OPTIONS, SUPPORTED_LANGUAGES } from './constants';
import Navbar from './components/Navbar';
import ChatView from './components/ChatView';
import WishlistView from './components/WishlistView';
import DashboardView from './components/DashboardView';
import HistoryView from './components/HistoryView';
import FeedbackModal from './components/FeedbackModal';

export type Page = 'chat' | 'wishlist' | 'dashboard' | 'history';

export default function App() {
    const cineVoice = useCineVoice();
    const [currentPage, setCurrentPage] = useState<Page>('chat');
    const [wishlist, setWishlist] = useState<MovieType[]>([]);
    
    // New Feedback State
    const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
    const [selectedMovieForFeedback, setSelectedMovieForFeedback] = useState<MovieType | null>(null);

    useEffect(() => {
        try {
            const storedWishlist = localStorage.getItem('cinevoice-wishlist');
            if (storedWishlist) {
                setWishlist(JSON.parse(storedWishlist));
            }
        } catch (error) {
            console.error("Failed to load wishlist from local storage:", error);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('cinevoice-wishlist', JSON.stringify(wishlist));
    }, [wishlist]);
    
    // New: Load feedback from localStorage
    useEffect(() => {
        try {
            const storedFeedback = localStorage.getItem('cinevoice-feedback');
            if (storedFeedback) {
                setFeedbackList(JSON.parse(storedFeedback));
            }
        } catch (error) {
            console.error("Failed to load feedback from local storage:", error);
        }
    }, []);

    // New: Save feedback to localStorage
    useEffect(() => {
        localStorage.setItem('cinevoice-feedback', JSON.stringify(feedbackList));
    }, [feedbackList]);

    const handleToggleWishlist = useCallback((movie: MovieType) => {
        setWishlist(prevWishlist => {
            const isAlreadyInWishlist = prevWishlist.some(item => item.title === movie.title);
            if (isAlreadyInWishlist) {
                return prevWishlist.filter(item => item.title !== movie.title);
            } else {
                return [...prevWishlist, movie];
            }
        });
    }, []);

    // New: Feedback handlers
    const handleOpenFeedbackModal = useCallback((movie: MovieType) => {
        setSelectedMovieForFeedback(movie);
        setIsFeedbackModalOpen(true);
    }, []);

    const handleCloseFeedbackModal = useCallback(() => {
        setIsFeedbackModalOpen(false);
        setSelectedMovieForFeedback(null);
    }, []);

    const handleSubmitFeedback = useCallback((rating: number, comment: string) => {
        if (!selectedMovieForFeedback) return;
        
        const newFeedback: Feedback = {
            id: Date.now().toString(),
            movieTitle: selectedMovieForFeedback.title,
            rating,
            comment,
            user: 'admin', // Hardcoded as per screenshot
            timestamp: new Date().toISOString(),
        };

        setFeedbackList(prev => [newFeedback, ...prev].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
        handleCloseFeedbackModal();
    }, [selectedMovieForFeedback, handleCloseFeedbackModal]);
    
    const renderPage = () => {
        switch(currentPage) {
            case 'chat':
                return <ChatView {...cineVoice} onToggleWishlist={handleToggleWishlist} onGiveFeedback={handleOpenFeedbackModal} wishlist={wishlist} voiceOptions={VOICE_OPTIONS} supportedLanguages={SUPPORTED_LANGUAGES} />;
            case 'wishlist':
                return <WishlistView wishlist={wishlist} onToggleWishlist={handleToggleWishlist} onGiveFeedback={handleOpenFeedbackModal} onBack={() => setCurrentPage('chat')} />;
            case 'dashboard':
                return <DashboardView onToggleWishlist={handleToggleWishlist} onGiveFeedback={handleOpenFeedbackModal} wishlist={wishlist} feedbackList={feedbackList} />;
            case 'history':
                return <HistoryView messages={cineVoice.messages} onClearHistory={cineVoice.clearMessages} />;
            default:
                return <ChatView {...cineVoice} onToggleWishlist={handleToggleWishlist} onGiveFeedback={handleOpenFeedbackModal} wishlist={wishlist} voiceOptions={VOICE_OPTIONS} supportedLanguages={SUPPORTED_LANGUAGES} />;
        }
    };

    return (
        <div className="flex flex-col h-screen bg-gray-900 text-gray-100 font-sans">
            <Navbar 
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
            />
            {renderPage()}
            {isFeedbackModalOpen && selectedMovieForFeedback && (
                <FeedbackModal 
                    isOpen={isFeedbackModalOpen}
                    onClose={handleCloseFeedbackModal}
                    movie={selectedMovieForFeedback}
                    onSubmit={handleSubmitFeedback}
                />
            )}
        </div>
    );
}