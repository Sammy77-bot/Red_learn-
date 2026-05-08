export type Topic = {
  id: string;
  name: string;
  isActive: boolean;
  priority: number;
  createdAt: number;
};

export type UploadedPdf = {
  id: string;
  name: string;
  text: string;
  createdAt: number;
};

export type KnowledgeCard = {
  id: string;
  topicId: string;
  topicName: string;
  title: string;
  coverPrompt: string;
  sourceHint: string;
  bullets: string[];
  tags: string[];
  createdAt: number;
  stats: {
    likes: number;
    comments: number;
    views: number;
  };
};

export type UserComment = {
  id: string;
  cardId: string;
  authorName: string;
  authorBadge?: string;
  content: string;
  createdAt: number;
  likes: number;
};

