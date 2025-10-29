
export interface Movie {
  title: string;
  summary: string;
  rating: string;
  watch_link: string;
  ott_platform: string;
}

export interface AiResponse {
  response_style: string;
  voice_mode: string;
  intro_dialogue: string;
  recommendations: Movie[];
  closing_dialogue: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string | AiResponse;
}

export type PrebuiltVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface VoiceOption {
  id: string;
  name: string;
  geminiVoice: PrebuiltVoiceName;
}

export interface LanguageOption {
  name: string;
  code: string;
}

export interface DashboardData {
  trending_movies: Movie[];
  analytics_summary: string;
}

export interface CachedDashboardData {
  timestamp: number;
  data: DashboardData;
}

export interface DashboardAnalyticsData {
    totalTitles: number;
    platformCounts: Record<string, number>;
    topPlatform: { name: string; count: number };
}

export interface Feedback {
  id: string;
  movieTitle: string;
  rating: number;
  comment?: string;
  timestamp: string;
  user: string;
}