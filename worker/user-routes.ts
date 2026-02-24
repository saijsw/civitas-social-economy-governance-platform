import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, WalletEntity, CommunityEntity, PostEntity } from "./entities";
import { ok, bad, notFound } from './core-utils';
import type { CreatePostRequest } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // SEED
  app.post('/api/sys/seed', async (c) => {
    await CommunityEntity.ensureSeed(c.env);
    return ok(c, { message: 'Seed data initialized' });
  });
  // AUTH
  app.post('/api/auth/register', async (c) => {
    const { name, email, password } = await c.req.json();
    const displayName = name?.trim() || 'Anonymous Citizen';
    if (!email || !password) return bad(c, 'Missing required fields');
    const existing = await UserEntity.findByEmail(c.env, email);
    if (existing) return bad(c, 'User already exists');
    const userId = crypto.randomUUID();
    const user = await UserEntity.create(c.env, {
      id: userId,
      name: displayName,
      email,
      reputation: 10,
      joinedAt: Date.now()
    });
    await WalletEntity.getByUserId(c.env, userId);
    return ok(c, { user, token: `mock-token-${userId}` });
  });
  app.post('/api/auth/login', async (c) => {
    const { email, password } = await c.req.json();
    const user = await UserEntity.findByEmail(c.env, email);
    if (!user) return bad(c, 'Invalid credentials');
    return ok(c, { user, token: `mock-token-${user.id}` });
  });
  // USERS
  app.get('/api/users/me', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const user = new UserEntity(c.env, userId);
    if (!await user.exists()) return notFound(c, 'User not found');
    return ok(c, await user.getState());
  });
  // COMMUNITIES
  app.get('/api/communities', async (c) => {
    await CommunityEntity.ensureSeed(c.env);
    const result = await CommunityEntity.list(c.env);
    return ok(c, result.items || []);
  });
  app.get('/api/communities/:id', async (c) => {
    const id = c.req.param('id');
    const comm = new CommunityEntity(c.env, id);
    if (!await comm.exists()) return notFound(c);
    return ok(c, await comm.getState());
  });
  // POSTS
  app.get('/api/posts', async (c) => {
    const communityId = c.req.query('communityId');
    const { items } = await PostEntity.list(c.env);
    let filtered = (items || []).sort((a, b) => b.timestamp - a.timestamp);
    if (communityId) {
      filtered = filtered.filter(p => p.communityId === communityId);
    }
    return ok(c, filtered);
  });
  app.post('/api/posts', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const body = await c.req.json<CreatePostRequest>();
    if (!body.content) return bad(c, 'Content is required');
    const userInstance = new UserEntity(c.env, userId);
    const user = await userInstance.getState();
    if (!user) return bad(c, 'User not found');
    let communityName = undefined;
    if (body.communityId) {
      const comm = new CommunityEntity(c.env, body.communityId);
      const cState = await comm.getState();
      if (cState) {
        communityName = cState.name;
      }
    }
    const postId = crypto.randomUUID();
    const post = await PostEntity.create(c.env, {
      id: postId,
      authorId: userId,
      authorName: user.name,
      authorAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`,
      communityId: body.communityId,
      communityName,
      content: body.content,
      reputationEarned: 0,
      likes: 0,
      commentsCount: 0,
      timestamp: Date.now()
    });
    await userInstance.mutate(s => ({ ...s, reputation: s.reputation + 1 }));
    return ok(c, post);
  });
  // WALLET & GOVERNANCE
  app.get('/api/wallet/me', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const user = new UserEntity(c.env, userId);
    if (!await user.exists()) return notFound(c, 'User not found');
    const wallet = await WalletEntity.getByUserId(c.env, userId);
    return ok(c, wallet);
  });
  app.post('/api/wallet/transfer', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const { recipientId, amount, category, description, relatedEntityId } = await c.req.json();
    if (!recipientId || !amount || amount <= 0) return bad(c, 'Invalid transfer parameters');
    if (userId === recipientId) return bad(c, 'Cannot transfer to yourself');
    const senderWallet = new WalletEntity(c.env, `wallet:${userId}`);
    const recipientWallet = new WalletEntity(c.env, `wallet:${recipientId}`);
    const sState = await senderWallet.getState();
    if (sState.balance < amount) return bad(c, 'Insufficient balance');
    // Double-check balance right before transaction to prevent race conditions
    const finalState = await senderWallet.getState();
    if (finalState.balance < amount) return bad(c, 'Insufficient balance');
    await senderWallet.addTransaction({
      amount,
      type: 'debit',
      category: category || 'transfer',
      description: description || `Transfer to ${recipientId}`,
      relatedEntityId
    });
    await recipientWallet.addTransaction({
      amount,
      type: 'credit',
      category: category || 'transfer',
      description: description || `Transfer from ${userId}`,
      relatedEntityId
    });
    // Reputation bonus for first transfer of the day
    const userInstance = new UserEntity(c.env, userId);
    const today = new Date().setHours(0,0,0,0);
    const updatedState = await senderWallet.getState();
    const hasToday = updatedState.history.some(tx => tx.timestamp > today && tx.category === 'tip');
    if (!hasToday && category === 'tip') {
      await userInstance.mutate(s => ({ ...s, reputation: s.reputation + 2 }));
    }
    return ok(c, { success: true });
  });
  app.get('/api/wallet/history', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const user = new UserEntity(c.env, userId);
    if (!await user.exists()) return notFound(c, 'User not found');
    const wallet = await WalletEntity.getByUserId(c.env, userId);
    return ok(c, wallet?.history || []);
  });
}