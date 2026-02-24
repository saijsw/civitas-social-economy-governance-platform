import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, WalletEntity } from "./entities";
import { ok, bad, notFound } from './core-utils';
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // AUTH
  app.post('/api/auth/register', async (c) => {
    const { name, email, password } = await c.req.json();
    if (!name || !email || !password) return bad(c, 'Missing required fields');
    const existing = await UserEntity.findByEmail(c.env, email);
    if (existing) return bad(c, 'User already exists');
    const userId = crypto.randomUUID();
    const user = await UserEntity.create(c.env, {
      id: userId,
      name,
      email,
      reputation: 10, // Starting reputation
      joinedAt: Date.now()
    });
    // Initialize wallet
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
  // WALLET
  app.get('/api/wallet/me', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) return bad(c, 'Unauthorized');
    const userId = authHeader.replace('mock-token-', '');
    const wallet = await WalletEntity.getByUserId(c.env, userId);
    return ok(c, wallet);
  });
}