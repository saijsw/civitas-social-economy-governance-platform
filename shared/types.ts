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
  relatedEntityId?: string; // Other user or community
}
export interface AuthResponse {
  user: UserProfile;
  token: string;
}
// Legacy support for template demos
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