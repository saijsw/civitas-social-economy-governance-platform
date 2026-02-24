export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  reputation: number;
  avatarUrl?: string;
  bio?: string;
  joinedAt: number;
  likedPosts?: string[];
}
export interface Community {
  id: string;
  name: string;
  description: string;
  avatarUrl?: string;
  bannerColor?: string;
  memberCount: number;
  reputationRequired: number;
  treasuryBalance: number;
  createdAt: number;
}
export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  communityId?: string;
  communityName?: string;
  content: string;
  reputationEarned: number;
  likes: number;
  commentsCount: number;
  timestamp: number;
}
export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: number;
}
export interface CreatePostRequest {
  content: string;
  communityId?: string;
}
export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  updatedAt: number;
}
export interface Transaction {
  id: string;
  walletId: string;
  amount: number;
  type: 'credit' | 'debit';
  category: 'tip' | 'reward' | 'governance' | 'transfer' | 'bonus';
  description: string;
  timestamp: number;
  relatedEntityId?: string;
}
export interface AuthResponse {
  user: UserProfile;
  token: string;
}
export interface User {
  id: string;
  name: string;
}
export interface Chat {
  id: string;
  title: string;
}
export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  text: string;
  ts: number;
}