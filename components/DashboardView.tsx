import React, { useState, useEffect, useMemo } from 'react';
import { getDashboardData } from './geminiService';
import { Movie, DashboardData, DashboardAnalyticsData, Feedback } from '../types';
import MovieCard from './MovieCard';
import DashboardAnalytics from './DashboardAnalytics';
import StarRating from './StarRating';

interface DashboardViewProps {
  onToggleWishlist: (movie: Movie) => void;
  onGiveFeedback: (movie: Movie) => void;
  wishlist: Movie[];
  feedbackList: Feedback[];
}

const RatingDistributionChart: React.FC<{ feedbackList: Feedback[] }> = ({ feedbackList }) => {
    const counts = [1, 2, 3, 4, 5].map(star => 
        feedbackList.filter(f => Number(f.rating) === star).length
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

const DashboardView: React.FC<DashboardViewProps> = ({ onToggleWishlist, onGiveFeedback, wishlist, feedbackList }) => {
    const [data, setData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const responseString = await getDashboardData();
                const responseData: DashboardData = JSON.parse(responseString);
                setData(responseData);
            } catch (err: any) {
                let errorMessage = "Failed to fetch dashboard data. The cinematic universe is currently unavailable.";
                if (err?.message?.includes('429') || err?.message?.toLowerCase().includes('quota')) {
                    errorMessage = "The dashboard is very popular right now! Please try again in a few moments. (Rate limit exceeded)";
                }
                setError(errorMessage);
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const groupedByPlatform = useMemo(() => {
        if (!data) return {};
        return data.trending_movies.reduce((acc, movie) => {
            const platform = movie.ott_platform || 'Other';
            if (!acc[platform]) {
                acc[platform] = [];
            }
            acc[platform].push(movie);
            return acc;
        }, {} as Record<string, Movie[]>);
    }, [data]);

    const analyticsData: DashboardAnalyticsData | null = useMemo(() => {
        if (!data) return null;
        const platformCounts = data.trending_movies.reduce((acc, movie) => {
            const platform = movie.ott_platform || 'Other';
            acc[platform] = (acc[platform] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Fix: Explicitly type the destructured `count` as `number` to resolve the TypeScript error 'Operator > cannot be applied to types unknown and number'.
        const topPlatform = Object.entries(platformCounts).reduce((top, [name, count]: [string, number]) => {
            return count > top.count ? { name, count } : top;
        }, { name: '', count: 0 });

        return {
            totalTitles: data.trending_movies.length,
            platformCounts,
            topPlatform,
        };
    }, [data]);

    if (isLoading) {
        return (
            <div className="flex-1 flex justify-center items-center">
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-cyan-400 rounded-full animate-pulse delay-0"></div>
                    <div className="w-4 h-4 bg-cyan-400 rounded-full animate-pulse delay-200"></div>
                    <div className="w-4 h-4 bg-cyan-400 rounded-full animate-pulse delay-400"></div>
                    <span className="text-xl ml-4 text-gray-400">Loading Dashboard...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return <div className="flex-1 flex justify-center items-center text-red-400 text-xl p-6">{error}</div>;
    }

    return (
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
            <div className="max-w-6xl mx-auto">
                <h2 className="text-4xl font-bold text-white font-serif mb-2">Trending Dashboard</h2>
                <p className="text-gray-400 mb-8">{data?.analytics_summary}</p>
                
                {analyticsData && <DashboardAnalytics data={analyticsData} />}

                <div className="space-y-10 mt-10">
                    {/* Fix: Explicitly type the destructured `movies` as `Movie[]` to resolve the error 'Property map does not exist on type unknown'. */}
                    {Object.entries(groupedByPlatform).map(([platform, movies]: [string, Movie[]]) => (
                        <section key={platform}>
                            <h3 className="text-2xl font-bold text-cyan-400 font-serif mb-4 border-b-2 border-gray-700 pb-2">{platform}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {movies.map(movie => (
                                    <MovieCard 
                                        key={movie.title}
                                        movie={movie}
                                        onToggleWishlist={onToggleWishlist}
                                        isInWishlist={wishlist.some(item => item.title === movie.title)}
                                        onGiveFeedback={onGiveFeedback}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                <div className="mt-12">
                    <h2 className="text-4xl font-bold text-white font-serif mb-8 border-t-2 border-gray-700 pt-8">Feedback Dashboard</h2>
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
            </div>
        </main>
    );
};

export default DashboardView;
