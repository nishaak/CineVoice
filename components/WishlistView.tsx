import React from 'react';
import { Movie } from '../types';
import MovieCard from './MovieCard';
import { ArrowLeftIcon } from './Icons';

interface WishlistViewProps {
  wishlist: Movie[];
  onToggleWishlist: (movie: Movie) => void;
  onGiveFeedback: (movie: Movie) => void;
  onBack: () => void;
}

const WishlistView: React.FC<WishlistViewProps> = ({ wishlist, onToggleWishlist, onGiveFeedback, onBack }) => {
  return (
    <div className="flex-1 overflow-y-auto p-6 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl font-bold text-white font-serif">My Wishlist</h2>
          <button 
            onClick={onBack}
            className="flex items-center bg-gray-700 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-full transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to Chat
          </button>
        </div>
        
        {wishlist.length === 0 ? (
          <div className="text-center bg-gray-800 p-10 rounded-2xl border border-gray-700">
            <h3 className="text-2xl text-gray-400">Your wishlist is empty.</h3>
            <p className="text-gray-500 mt-2">Go ahead, talk to CineVoice and discover your next favorite movie!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wishlist.map((movie) => (
              <MovieCard 
                key={movie.title} 
                movie={movie} 
                onToggleWishlist={onToggleWishlist}
                isInWishlist={true}
                onGiveFeedback={onGiveFeedback}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistView;
