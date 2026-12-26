import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { SessionUser } from '@/types/portal';

export interface AuthUserRecord {
  email: string;
  password?: string;
  accessCode?: string;
  clientId: string;
  displayName?: string;
}

export const SESSION_COOKIE_NAME = 'zenith_session';

const DEFAULT_DEMO_USERS: AuthUserRecord[] = [
  {
    email: 'demo@peoplesinlimites.com',
    password: 'zenith2026',
    accessCode: 'PEOPLES-DEMO',
    clientId: 'peoplesinlimites',
    displayName: 'People Sin Límites',
  },
];

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    'zenith-grid-portal-dev-secret-change-in-production'
  );
}

/**
 * Lee los usuarios configurados en `AUTH_USERS_JSON` y asegura que el usuario
 * piloto `peoplesinlimites` esté disponible para pruebas inmediatas.
 * Punto de extensión único para migrar a Supabase Auth cuando se requiera.
 */
export function getAllowedUsers(): AuthUserRecord[] {
  const raw = process.env.AUTH_USERS_JSON;
  if (!raw) {
    return DEFAULT_DEMO_USERS;
  }

  try {
    const parsed = JSON.parse(raw) as AuthUserRecord[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_DEMO_USERS;
    }

    const hasDemo = parsed.some((u) => u.clientId === 'peoplesinlimites');
    return hasDemo ? parsed : [...parsed, ...DEFAULT_DEMO_USERS];
  } catch {
    return DEFAULT_DEMO_USERS;
  }
}

export function verifyCredentials(params: {
  mode: 'credentials' | 'code';
  email?: string;
  password?: string;
  accessCode?: string;
}): SessionUser | null {
  const users = getAllowedUsers();

  if (params.mode === 'code') {
    const code = (params.accessCode || '').trim();
    if (!code) return null;
    const matched = users.find(
      (u) => u.accessCode && u.accessCode.toUpperCase() === code.toUpperCase()
    );
    if (!matched) return null;
    return {
      email: matched.email,
      clientId: matched.clientId,
      displayName: matched.displayName || matched.clientId,
    };
  }

  const email = (params.email || '').trim().toLowerCase();
  const password = params.password || '';
  if (!email || !password) return null;

  const matched = users.find(
    (u) => u.email.toLowerCase() === email && u.password === password
  );
  if (!matched) return null;

  return {
    email: matched.email,
    clientId: matched.clientId,
    displayName: matched.displayName || matched.clientId,
  };
}

export function signSessionToken(user: SessionUser): string {
  const payload = {
    ...user,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 días
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionUser & { exp?: number };

    if (!decoded.clientId || !decoded.email) return null;
    if (decoded.exp && Date.now() > decoded.exp) return null;

    return {
      email: decoded.email,
      clientId: decoded.clientId,
      displayName: decoded.displayName || decoded.clientId,
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
