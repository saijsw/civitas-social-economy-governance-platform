import { IndexedEntity } from "./core-utils";
import type { UserProfile, Wallet, Transaction } from "@shared/types";
export class UserEntity extends IndexedEntity<UserProfile> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: UserProfile = {
    id: "",
    name: "",
    email: "",
    reputation: 0,
    joinedAt: 0
  };
  static async findByEmail(env: any, email: string): Promise<UserProfile | null> {
    const { items } = await this.list(env);
    return items.find(u => u.email === email) || null;
  }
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
        balance: 100, // Welcome bonus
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
      // We don't necessarily need to index wallets by ID if we derive the ID from userId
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
      history: [newTx, ...s.history].slice(0, 50) // Keep last 50
    }));
    return newTx;
  }
}