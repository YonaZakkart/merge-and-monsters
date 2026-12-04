import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import {
  clearSessionCookie,
  createSession,
  encryptToken,
  readSession,
  setSessionCookie,
} from './auth';
import { prisma } from './db';
import { RateLimitError, fetchRepoDataForUser, fetchUserRepos } from './github';

const OAUTH_STATE_COOKIE = 'mm_oauth_state';
const GITHUB_AUTHORIZE = 'https://github.com/login/oauth/authorize';
const GITHUB_TOKEN = 'https://github.com/login/oauth/access_token';
const GITHUB_USER = 'https://api.github.com/user';

export const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true, database: Boolean(prisma) }));

app.get('/api/auth/login', (c) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const appUrl = process.env.APP_URL;
  if (!clientId || !appUrl) return c.json({ code: 'oauth_not_configured' }, 503);

  const state = randomBytes(16).toString('hex');
  setCookie(c, OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  });

  const url = new URL(GITHUB_AUTHORIZE);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', `${appUrl}/api/auth/callback`);
  url.searchParams.set('scope', 'read:user repo');
  url.searchParams.set('state', state);
  return c.redirect(url.toString());
});

app.get('/api/auth/callback', async (c) => {
  if (!prisma) return c.json({ code: 'database_not_configured' }, 503);
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const appUrl = process.env.APP_URL;
  if (!clientId || !clientSecret || !appUrl) {
    return c.json({ code: 'oauth_not_configured' }, 503);
  }

  const code = c.req.query('code');
  const state = c.req.query('state');
  const expected = getCookie(c, OAUTH_STATE_COOKIE);
  deleteCookie(c, OAUTH_STATE_COOKIE, { path: '/' });
  if (!code || !state || !expected || state !== expected) {
    return c.json({ code: 'invalid_oauth_state' }, 400);
  }

  const tokenResponse = await fetch(GITHUB_TOKEN, {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: `${appUrl}/api/auth/callback`,
    }),
  });
  const tokenBody = (await tokenResponse.json()) as { access_token?: string };
  if (!tokenBody.access_token) return c.json({ code: 'oauth_exchange_failed' }, 401);

  const userResponse = await fetch(GITHUB_USER, {
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${tokenBody.access_token}`,
    },
  });
  if (!userResponse.ok) return c.json({ code: 'github_user_failed' }, 401);
  const githubUser = (await userResponse.json()) as {
    id: number;
    login: string;
    avatar_url?: string;
  };

  const user = await prisma.user.upsert({
    where: { githubId: String(githubUser.id) },
    create: {
      githubId: String(githubUser.id),
      login: githubUser.login,
      avatarUrl: githubUser.avatar_url ?? null,
      tokenCipher: encryptToken(tokenBody.access_token),
    },
    update: {
      login: githubUser.login,
      avatarUrl: githubUser.avatar_url ?? null,
      tokenCipher: encryptToken(tokenBody.access_token),
    },
  });

  const session = await createSession(prisma, user.id);
  setSessionCookie(c, session);
  return c.redirect('/');
});

app.post('/api/auth/logout', async (c) => {
  if (!prisma) return c.json({ code: 'database_not_configured' }, 503);
  const session = await readSession(c, prisma);
  if (session) await prisma.session.delete({ where: { id: session.id } });
  clearSessionCookie(c);
  return c.json({ ok: true });
});

app.get('/api/me', async (c) => {
  if (!prisma) return c.json({ code: 'database_not_configured' }, 503);
  const session = await readSession(c, prisma);
  if (!session) return c.json({ code: 'unauthorized' }, 401);
  return c.json({
    login: session.user.login,
    avatarUrl: session.user.avatarUrl,
  });
});

app.get('/api/repos', async (c) => {
  if (!prisma) return c.json({ code: 'database_not_configured' }, 503);
  const session = await readSession(c, prisma);
  if (!session) return c.json({ code: 'unauthorized' }, 401);
  try {
    return c.json(await fetchUserRepos(prisma, session.userId));
  } catch {
    return c.json({ code: 'github_request_failed' }, 502);
  }
});

app.get('/api/repos/:owner/:repo/telemetry', async (c) => {
  if (!prisma) return c.json({ code: 'database_not_configured' }, 503);
  const session = await readSession(c, prisma);
  if (!session) return c.json({ code: 'unauthorized' }, 401);

  try {
    const data = await fetchRepoDataForUser(
      prisma,
      session.userId,
      c.req.param('owner'),
      c.req.param('repo')
    );
    return c.json(data);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return c.json({ code: 'rate_limited' }, 429);
    }
    return c.json({ code: 'github_request_failed' }, 502);
  }
});

app.use('*', serveStatic({ root: './client/dist' }));
app.get('*', serveStatic({ path: './client/dist/index.html' }));
