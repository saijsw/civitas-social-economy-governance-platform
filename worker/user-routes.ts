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

  app.post('/api/communities', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const userInstance = new UserEntity(c.env, userId);
    if (!await userInstance.exists()) return notFound(c, 'User not found');
    const { name, description } = await c.req.json();
    if (!name?.trim()) return bad(c, 'Community name required');
    const id = crypto.randomUUID();
    const community = await CommunityEntity.create(c.env, {
      id,
      name: name.trim(),
      description: description || '',
      memberCount: 1,
      reputationRequired: 0,
      treasuryBalance: 0,
      createdAt: Date.now() as any
    });
    await userInstance.mutate(s => ({ ...s, reputation: s.reputation + 5 }));
    return ok(c, community);
  });
  app.get('/api/communities/:id', async (c) => {
    const id = c.req.param('id');
    const comm = new CommunityEntity(c.env, id);
    if (!await comm.exists()) return notFound(c, 'Community not found');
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

  app.post('/api/posts/:id/like', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const postId = c.req.param('id');
    const post = new PostEntity(c.env, postId);
    if (!await post.exists()) return notFound(c);
    const user = new UserEntity(c.env, userId);
    if (!await user.exists()) return bad(c, 'User not found');
    const userState = await user.getState();
    const postState = await post.getState();
    userState.likedPosts ||= [];
    const alreadyLiked = userState.likedPosts.includes(postId);
    const newLikedPosts = alreadyLiked ? userState.likedPosts.filter(p => p !== postId) : [...userState.likedPosts, postId];
    await user.mutate(s => ({...s, likedPosts: newLikedPosts}));
    const delta = alreadyLiked ? -1 : 1;
    await post.mutate(s => ({...s, likes: s.likes + delta}));
    if (!alreadyLiked) {
      const authorUser = new UserEntity(c.env, postState.authorId);
      await authorUser.mutate(s => ({...s, reputation: s.reputation + 1}));
    }
    return ok(c, { liked: !alreadyLiked, likes: postState.likes + delta });
  });
  // WALLET & GOVERNANCE
  app.get('/api/wallet/me', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const user = new UserEntity(c.env, userId);
    if (!await user.exists()) return notFound(c, 'User not found');
    await WalletEntity.getByUserId(c.env, userId);
    const wallet = new WalletEntity(c.env, `wallet:${userId}`);
    return ok(c, await wallet.getState());
  });
  app.post('/api/wallet/transfer', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const { recipientId, amount, category, description, relatedEntityId } = await c.req.json();
    if (!recipientId || !amount || amount <= 0) return bad(c, 'Invalid transfer parameters');
    if (userId === recipientId) return bad(c, 'Cannot transfer to yourself');
    
    await WalletEntity.getByUserId(c.env, userId);
    await WalletEntity.getByUserId(c.env, recipientId);
    const senderWallet = new WalletEntity(c.env, `wallet:${userId}`);
    const recipientWallet = new WalletEntity(c.env, `wallet:${recipientId}`);
    
    const sState = await senderWallet.getState();
    if (!sState || sState.balance < amount) return bad(c, 'Insufficient balance');
    // Double-check balance right before transaction to prevent race conditions
    const finalState = await senderWallet.getState();
    if (!finalState || finalState.balance < amount) return bad(c, 'Insufficient balance');
    
    await senderWallet.addTransaction({
      amount,
      type: 'debit',
      category: category || 'transfer',
      description: description || `Transfer to ${recipientId}`,
      relatedEntityId,
      timestamp: Date.now()
    });
    await recipientWallet.addTransaction({
      amount,
      type: 'credit',
      category: category || 'transfer',
      description: description || `Transfer from ${userId}`,
      relatedEntityId,
      timestamp: Date.now()
    });
    // Reputation bonus for first transfer of the day
    const userInstance = new UserEntity(c.env, userId);
    const today = new Date();
    today.setHours(0,0,0,0);
    const updatedState = await senderWallet.getState();
    const hasToday = updatedState?.history?.some(tx => tx.timestamp > today.getTime() && tx.category === 'tip') || false;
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
    await WalletEntity.getByUserId(c.env, userId);
    const wallet = new WalletEntity(c.env, `wallet:${userId}`);
    const walletState = await wallet.getState();
    return ok(c, walletState?.history || []);
  });
}