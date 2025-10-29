
import React from 'react';
import { DashboardAnalyticsData } from '../types';

interface DashboardAnalyticsProps {
    data: DashboardAnalyticsData;
}

const StatCard: React.FC<{ title: string; value: string | number; description: string }> = ({ title, value, description }) => (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
        <p className="text-sm text-gray-400 font-medium">{title}</p>
        <p className="text-4xl font-bold text-white mt-1">{value}</p>
        <p className="text-xs text-cyan-400 mt-2">{description}</p>
    </div>
);

const PlatformBar: React.FC<{ name: string; count: number; maxCount: number }> = ({ name, count, maxCount }) => {
    const widthPercentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
    return (
        <div className="flex items-center space-x-4 mb-3">
            <span className="w-1/4 text-sm font-semibold text-gray-300 text-right">{name}</span>
            <div className="w-3/4 bg-gray-700 rounded-full h-4">
                <div 
                    className="bg-cyan-500 h-4 rounded-full flex items-center justify-end pr-2"
                    style={{ width: `${widthPercentage}%` }}
                >
                   <span className="text-xs font-bold text-white">{count}</span>
                </div>
            </div>
        </div>
    );
};

const DashboardAnalytics: React.FC<DashboardAnalyticsProps> = ({ data }) => {
    // Fix: Explicitly type the destructured array elements in the sort callback to ensure `a` and `b` are treated as numbers for the arithmetic operation.
    const sortedPlatforms = Object.entries(data.platformCounts).sort(([, a]: [string, number], [, b]: [string, number]) => b - a);
    const maxCount = data.topPlatform.count;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 bg-gray-800/50 border border-gray-700 rounded-xl p-6">
                <h4 className="text-lg font-bold text-white mb-4">Trending Titles by Platform</h4>
                <div className="max-h-48 overflow-y-auto pr-2">
                    {sortedPlatforms.map(([name, count]) => (
                        <PlatformBar key={name} name={name} count={count} maxCount={maxCount} />
                    ))}
                </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
                 <StatCard 
                    title="Total Titles"
                    value={data.totalTitles}
                    description="Movies & series currently trending"
                />
                <StatCard 
                    title="Top Platform"
                    value={data.topPlatform.name}
                    description={`${data.topPlatform.count} trending titles`}
                />
            </div>
        </div>
    );
};

export default DashboardAnalytics;