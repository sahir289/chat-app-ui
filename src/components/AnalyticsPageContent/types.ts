export type AnalyticsData = {
    totalChatsToday: number;
    totalChats: number;
    activeChats: number;
    closedChats: number;
    avgResponseTime: number | null;
    pageViewsToday: number;
    totalLeads: number;
    conversionRate: number;
    averageRating?: number;
    totalRatings?: number;
    ratingDistribution?: {
      POOR: number;
      FAIR: number;
      GOOD: number;
      VERY_GOOD: number;
      EXCELLENT: number;
    };
    agentPerformance?: AgentPerformance;
  };
  
  export type ChatsPerDay = {
    date: string;
    count: number;
  }[];
  
export type AgentPerformance = {
  agent: { id: string; name: string | null; email: string };
  chats: number;
  activeChats: number;
  closedChats: number;
  messages: number;
  averageRating: number | null;
  totalRatings: number;
  currentChats: number;
  maxChats: number;
  utilizationPct: number | null;
  status: "ONLINE" | "OFFLINE" | "AWAY" | "BUSY" | null;
  lastSeen: string | null;
}[];
  
