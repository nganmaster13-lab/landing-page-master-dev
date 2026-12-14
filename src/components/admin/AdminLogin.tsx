import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, KeyRound, Lock, Sparkles } from 'lucide-react';
import { getFirebaseMissingEnv, isFirebaseConfigured } from '../../lib/firebase';
import { signInWithEmail, signInWithGoogle } from '../../lib/firebaseAuth';
import { isLocalDemoSupported } from '../../lib/localDemoStore';
import type { PageRoute } from '../../types';

interface AdminLoginProps {
  navigate: (route: PageRoute) => void;
  onEnableLocalDemo: () => void;
  authNotice?: string | null;
  signedInEmail?: string | null;
  onSignOut?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  navigate,
  onEnableLocalDemo,
  authNotice,
  signedInEmail,
  onSignOut,
}) => {
  const firebaseReady = isFirebaseConfigured();
  const missingEnv = getFirebaseMissingEnv();
  const demoSupported = isLocalDemoSupported();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sai email hoặc mật khẩu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-center px-5 py-12">
      <div className="max-w-md w-full mx-auto">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại trang chủ
        </a>

        <div className="rounded-2xl border border-line bg-paper-2/50 p-7 sm:p-9 shadow-sm">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-accent font-medium">
            <Lock className="w-3.5 h-3.5" />
            Master Dev Admin
          </div>
          <h1 className="font-serif text-4xl tracking-tight mt-2">Quản trị nội dung</h1>
          <p className="text-sm text-muted mt-2 leading-relaxed">
            Đăng nhập để chỉnh sửa nội dung pháp lý, thêm app mới và tải ảnh trực tiếp lên Cloudflare R2 mà không cần deploy lại Netlify.
          </p>

          {(authNotice || error) && (
            <div className="mt-5 rounded-xl border border-accent/40 bg-accent/10 p-3.5 text-sm text-ink space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>{error || authNotice}</span>
              </div>
              {signedInEmail && onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="ml-6 text-xs underline hover:text-accent transition-colors"
                >
                  Đăng xuất tài khoản này ({signedInEmail})
                </button>
              )}
            </div>
          )}

          {!firebaseReady && (
            <div className="mt-5 rounded-xl border border-line bg-paper p-4 text-sm space-y-2">
              <p className="font-medium text-ink">Chưa cấu hình biến môi trường Firebase</p>
              <p className="text-muted text-xs leading-relaxed">
                Thiếu: <code className="font-mono text-ink">{missingEnv.join(', ')}</code>. Xem hướng dẫn trong <code className="font-mono text-ink">ADMIN_SETUP.md</code> để cấu hình <code className="font-mono text-ink">.env.local</code> hoặc Netlify Environment Variables.
              </p>
            </div>
          )}

          {firebaseReady && (
            <div className="mt-6 space-y-5">
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleLogin}
                className="w-full py-2.5 px-4 rounded-full bg-ink text-paper text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                Đăng nhập với Google
              </button>

              <div className="flex items-center gap-3 text-xs text-muted">
                <div className="h-px flex-1 bg-line" />
                <span>hoặc Email / Mật khẩu</span>
                <div className="h-px flex-1 bg-line" />
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <label className="block">
                  <span className="text-xs font-medium text-muted">Email quản trị</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nganmaster13@gmail.com"
                    className="mt-1 w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm focus:outline-none focus:border-ink"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-muted">Mật khẩu</span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm focus:outline-none focus:border-ink"
                  />
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-full border border-ink text-sm font-medium hover:bg-ink hover:text-paper transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Đang đăng nhập...' : 'Đăng nhập bằng Email'}
                </button>
              </form>
            </div>
          )}

          {demoSupported && (
            <div className="mt-6 pt-5 border-t border-line">
              <button
                type="button"
                onClick={onEnableLocalDemo}
                className="w-full py-2.5 px-4 rounded-xl border border-dashed border-ink/40 bg-paper text-sm font-medium hover:border-ink transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-accent" />
                Dùng thử Local Demo Mode (chỉ trên dev)
              </button>
              <p className="text-xs text-muted mt-2 text-center">
                Lưu thay đổi tạm thời vào localStorage để kiểm thử giao diện trước khi nối Firebase/R2.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
