import { IndexedEntity } from "./core-utils";
import type { UserProfile, Wallet, Transaction, Community, Post } from "@shared/types";
export class UserEntity extends IndexedEntity<UserProfile> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: UserProfile = {
    id: "",
    name: "",
    email: "",
    reputation: 0,
    joinedAt: 0,
    likedPosts: []
  };
  static async findByEmail(env: any, email: string): Promise<UserProfile | null> {
    const { items } = await this.list(env);
    return items.find(u => u.email === email) || null;
  }
}
export class CommunityEntity extends IndexedEntity<Community> {
  static readonly entityName = "community";
  static readonly indexName = "communities";
  static readonly initialState: Community = {
    id: "",
    name: "",
    description: "",
    memberCount: 0,
    reputationRequired: 0,
    treasuryBalance: 0,
    createdAt: 0
  };
  static seedData: Community[] = [
    {
      id: "comm-tech",
      name: "Tech Sovereignty",
      description: "Discussing decentralized tech, privacy, and digital rights.",
      bannerColor: "#3b82f6",
      memberCount: 1250,
      reputationRequired: 10,
      treasuryBalance: 5000,
      createdAt: Date.now()
    },
    {
      id: "comm-gov",
      name: "Governance Lab",
      description: "Designing the future of collective decision making.",
      bannerColor: "#10b981",
      memberCount: 840,
      reputationRequired: 25,
      treasuryBalance: 12000,
      createdAt: Date.now()
    },
    {
      id: "comm-eco",
      name: "Green Futures",
      description: "Sustainable living and regenerative economics.",
      bannerColor: "#f59e0b",
      memberCount: 620,
      reputationRequired: 5,
      treasuryBalance: 3200,
      createdAt: Date.now()
    }
  ];
}
export class PostEntity extends IndexedEntity<Post> {
  static readonly entityName = "post";
  static readonly indexName = "posts";
  static readonly initialState: Post = {
    id: "",
    authorId: "",
    authorName: "",
    content: "",
    reputationEarned: 0,
    likes: 0,
    commentsCount: 0,
    timestamp: 0
  };
}
export interface WalletState extends Wallet {
  history: Transaction[];
}
export class WalletEntity extends IndexedEntity<WalletState> {
  static readonly entityName = "wallet";
  static readonly indexName = "wallets";
  static readonly initialState: WalletState = {
    id: "",
    userId: "",
    balance: 0,
    currency: "CIV",
    updatedAt: 0,
    history: []
  };
  static async getByUserId(env: any, userId: string): Promise<WalletState> {
    const id = `wallet:${userId}`;
    const entity = new WalletEntity(env, id);
    let state = await entity.getState();
    if (!state.id) {
      state = {
        ...this.initialState,
        id,
        userId,
        balance: 100,
        updatedAt: Date.now(),
        history: [{
          id: crypto.randomUUID(),
          walletId: id,
          amount: 100,
          type: 'credit',
          category: 'bonus',
          description: 'Welcome Bonus',
          timestamp: Date.now()
        }]
      };
      await entity.save(state);
    }
    return state;
  }
  async addTransaction(tx: Omit<Transaction, 'id' | 'walletId' | 'timestamp'>): Promise<Transaction> {
    const newTx: Transaction = {
      ...tx,
      id: crypto.randomUUID(),
      walletId: this.id,
      timestamp: Date.now()
    };
    await this.mutate(s => ({
      ...s,
      balance: tx.type === 'credit' ? s.balance + tx.amount : s.balance - tx.amount,
      updatedAt: Date.now(),
      history: [newTx, ...s.history].slice(0, 50)
    }));
    return newTx;
  }
}