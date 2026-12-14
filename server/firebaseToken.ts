import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';

const FIREBASE_JWKS_URL = new URL(
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'
);

const defaultJwks = createRemoteJWKSet(FIREBASE_JWKS_URL);

export interface VerifiedAdminUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  signInProvider?: string;
}

export interface VerifyFirebaseTokenOptions {
  projectId: string;
  adminEmails?: string[];
  adminUids?: string[];
  jwks?: ReturnType<typeof createRemoteJWKSet>;
  verifyJwtFn?: (
    token: string,
    projectId: string
  ) => Promise<JWTPayload & { email?: string; email_verified?: boolean; firebase?: { sign_in_provider?: string } }>;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export function parseCsvList(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function verifyFirebaseAdminRequest(
  request: Request,
  options: VerifyFirebaseTokenOptions
): Promise<VerifiedAdminUser> {
  const { projectId, adminEmails = [], adminUids = [] } = options;

  if (!projectId) {
    throw new AuthError('FIREBASE_PROJECT_ID chưa được cấu hình trên server.', 503);
  }

  const normalizedEmails = adminEmails.map((e) => e.toLowerCase());
  const normalizedUids = adminUids;

  if (normalizedEmails.length === 0 && normalizedUids.length === 0) {
    throw new AuthError('ADMIN_EMAILS hoặc ADMIN_UIDS chưa được cấu hình trên server.', 403);
  }

  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) {
    throw new AuthError('Thiếu Authorization Bearer token.', 401);
  }

  const token = match[1].trim();
  let payload: JWTPayload & {
    email?: string;
    email_verified?: boolean;
    firebase?: { sign_in_provider?: string };
  };

  try {
    if (options.verifyJwtFn) {
      payload = await options.verifyJwtFn(token, projectId);
    } else {
      const result = await jwtVerify(token, options.jwks ?? defaultJwks, {
        issuer: `https://securetoken.google.com/${projectId}`,
        audience: projectId,
        algorithms: ['RS256'],
      });
      payload = result.payload as typeof payload;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Token không hợp lệ.';
    throw new AuthError(`Xác thực Firebase token thất bại: ${message}`, 401);
  }

  const uid = typeof payload.sub === 'string' ? payload.sub : '';
  const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
  const emailVerified = Boolean(payload.email_verified);
  const signInProvider = payload.firebase?.sign_in_provider;

  if (!uid) {
    throw new AuthError('Firebase token thiếu sub (UID).', 401);
  }

  const uidAllowed = normalizedUids.length > 0 && normalizedUids.includes(uid);
  const emailAllowed = normalizedEmails.length > 0 && Boolean(email) && normalizedEmails.includes(email);

  if (!uidAllowed && !emailAllowed) {
    throw new AuthError('Tài khoản không nằm trong danh sách quản trị viên (ADMIN_EMAILS).', 403);
  }

  // OAuth providers (e.g. Google) must have verified emails.
  // Firebase Console manually created password users default to email_verified=false,
  // so allow password provider when exact email or UID matches the server allowlist.
  if (!uidAllowed && signInProvider !== 'password' && !emailVerified) {
    throw new AuthError('Email tài khoản OAuth chưa được xác minh.', 403);
  }

  return {
    uid,
    email,
    emailVerified,
    signInProvider,
  };
}
