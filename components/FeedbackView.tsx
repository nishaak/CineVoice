import React from 'react';
import { Feedback } from '../types';
import StarRating from './StarRating';

interface FeedbackViewProps {
  feedbackList: Feedback[];
}

const RatingDistributionChart: React.FC<{ feedbackList: Feedback[] }> = ({ feedbackList }) => {
    const counts = [1, 2, 3, 4, 5].map(star => 
        feedbackList.filter(f => f.rating === star).length
    );
    const maxCount = Math.max(...counts, 1);
    const colors = ['#fde047', '#f59e0b', '#84cc16', '#22d3ee', '#38bdf8'];
    
    return (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-6">Rating Distribution</h3>
            <div className="flex justify-between items-end h-48 space-x-4">
                {counts.map((count, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center justify-end">
                        <div 
                            className="w-full rounded-t-md transition-all duration-500"
                            style={{ height: `${(count / maxCount) * 100}%`, backgroundColor: colors[index % colors.length] }}
                            title={`${count} review${count !== 1 ? 's' : ''}`}
                        ></div>
                        <span className="text-sm text-gray-400 mt-2">{index + 1}★</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const FeedbackItem: React.FC<{ feedback: Feedback }> = ({ feedback }) => {
    return (
        <div className="bg-gray-800/50 border-l-4 border-cyan-500 p-4 rounded-r-lg">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-bold text-blue-400">{feedback.user}</p>
                    <p className="text-lg font-semibold text-white">{feedback.movieTitle}</p>
                    <p className="text-xs text-gray-500 mt-1">{new Date(feedback.timestamp).toLocaleString()}</p>
                </div>
                <StarRating rating={feedback.rating} />
            </div>
            {feedback.comment && (
                <p className="text-gray-300 mt-3 italic">"{feedback.comment}"</p>
            )}
        </div>
    );
};

const FeedbackView: React.FC<FeedbackViewProps> = ({ feedbackList }) => {
  return (
    <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold text-white font-serif mb-8">Feedback Dashboard</h2>
        
        {feedbackList.length === 0 ? (
          <div className="text-center bg-gray-800 p-10 rounded-2xl border border-gray-700">
            <h3 className="text-2xl text-gray-400">No feedback has been submitted yet.</h3>
            <p className="text-gray-500 mt-2">Rate some movies to see the dashboard in action!</p>
          </div>
        ) : (
          <div className="space-y-8">
            <RatingDistributionChart feedbackList={feedbackList} />
            
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Recent Feedback</h3>
              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                {feedbackList.map(item => (
                  <FeedbackItem key={item.id} feedback={item} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default FeedbackView;
