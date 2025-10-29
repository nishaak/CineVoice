
import React from 'react';
import { Movie } from '../types';
import { ListIcon, PlayIcon } from './Icons';

interface MovieCardProps {
  movie: Movie;
  onToggleWishlist: (movie: Movie) => void;
  isInWishlist: boolean;
  onGiveFeedback: (movie: Movie) => void;
}

const getPlatformDomain = (platform: string): string | null => {
    const p = platform.toLowerCase();
    if (p.includes('netflix')) return 'netflix.com';
    if (p.includes('amazon') && p.includes('prime')) return 'primevideo.com';
    if (p.includes('disney+')) return 'disneyplus.com';
    if (p.includes('hulu')) return 'hulu.com';
    if (p.includes('hbo') || p.includes('max')) return 'max.com';
    if (p.includes('apple tv')) return 'tv.apple.com';
    if (p.includes('peacock')) return 'peacocktv.com';
    if (p.includes('paramount')) return 'paramountplus.com';
    return null;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, onToggleWishlist, isInWishlist, onGiveFeedback }) => {
  const domain = getPlatformDomain(movie.ott_platform);
  const trailerSearchQuery = domain 
    ? `site:${domain} "${movie.title}" trailer`
    : `"${movie.title}" trailer ${movie.ott_platform}`;
  const trailerUrl = `https://www.google.com/search?q=${encodeURIComponent(trailerSearchQuery)}`;

  return (
    <div className="bg-gray-800 rounded-2xl overflow-hidden shadow-lg w-full max-w-md border border-gray-700 transform transition-all hover:scale-105 hover:shadow-cyan-500/20">
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
            <h3 className="text-2xl font-bold text-white font-serif pr-4">{movie.title}</h3>
            <span className="flex-shrink-0 bg-gray-700 text-cyan-400 text-xs font-semibold px-3 py-1 rounded-full">{movie.ott_platform}</span>
        </div>
        <p className="text-gray-400 mb-4 h-12 overflow-hidden">{movie.summary}</p>
        <div className="flex justify-between items-center mb-5">
          <span className="text-cyan-400 font-semibold">{movie.rating}</span>
          <a href={movie.watch_link} target="_blank" rel="noopener noreferrer" className="text-sm bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-full transition-colors">
            Watch Now
          </a>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={() => onGiveFeedback(movie)}
            className="flex items-center justify-center w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-3 rounded-lg transition-colors text-sm"
          >
            Give Feedback
          </button>
          <button 
            onClick={() => onToggleWishlist(movie)}
            className={`flex items-center justify-center w-full py-2 px-3 rounded-lg transition-colors text-sm ${
              isInWishlist 
                ? 'bg-cyan-500/30 text-cyan-400 hover:bg-red-500/30 hover:text-red-400' 
                : 'bg-gray-700/50 text-gray-300 hover:bg-cyan-500/30 hover:text-cyan-400'}`}
          >
            <ListIcon className="w-5 h-5 mr-2" />
            {isInWishlist ? 'In Wishlist' : 'Wishlist'}
          </button>
           <a 
            href={trailerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-full bg-gray-700/50 hover:bg-green-500/30 text-gray-300 hover:text-green-400 py-2 px-3 rounded-lg transition-colors text-sm"
          >
            <PlayIcon className="w-5 h-5 mr-2" />
            Trailer
          </a>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
