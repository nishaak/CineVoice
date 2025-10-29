import React, { useState } from 'react';
import { Movie } from '../types';
import { CloseIcon, StarIcon } from './Icons';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie: Movie;
  onSubmit: (rating: number, comment: string) => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, movie, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (rating > 0) {
      onSubmit(rating, comment);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 animate-fade-in-fast">
      <div className="bg-gray-800 rounded-2xl shadow-lg w-full max-w-md border border-gray-700 p-8 relative m-4">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-bold text-white font-serif mb-2">Give Feedback</h2>
        <p className="text-gray-400 mb-6">Movie: <span className="font-semibold text-cyan-400">{movie.title}</span></p>

        <div className="mb-6">
          <p className="text-gray-300 mb-2 font-semibold">Select Rating</p>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                <StarIcon
                  className={`w-8 h-8 cursor-pointer transition-colors ${
                    (hoverRating || rating) >= star ? 'text-yellow-400' : 'text-gray-600'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="comment" className="block text-gray-300 mb-2 font-semibold">Your comments (optional)</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            className="w-full bg-gray-700 border-2 border-gray-600 rounded-lg p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
            placeholder="What did you think of the movie?"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={rating === 0}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 rounded-full transition-colors text-lg"
        >
          Submit Feedback
        </button>
      </div>
    </div>
  );
};

export default FeedbackModal;
