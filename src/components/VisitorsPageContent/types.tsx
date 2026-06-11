export type VisitorInfo = {
  url: string | null;
  referrer: string | null;
  userAgent: string | null;
  device: string | null;
  browser: string | null;
  country: string | null;
  ipAddress: string | null;
  firstSeen: string;
  lastSeen: string;
};

export type VisitorChat = {
  id: string;
  status: string;
  createdAt: string;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Visitor = {
  sessionId: string;
  visitorInfo: VisitorInfo | null;
  pagesViewed: string[];
  chats: VisitorChat[];
};

export type VisitorsResponse = {
  data: Visitor[];
  pagination: Pagination;
};

