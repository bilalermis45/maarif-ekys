import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import type { AuthState } from '../state/useAuth';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  auth: AuthState;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  localSolvedCount: number;
  onPushLocalToCloud: () => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  auth,
  syncStatus,
  lastSyncedAt,
  localSolvedCount,
  onPushLocalToCloud,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await auth.signInWithEmail(email, password);
        if (res.error) setFeedback({ type: 'err', text: res.error });
        else {
          setFeedback({ type: 'ok', text: 'Giriş başarılı! İlerlemeniz eşitleniyor...' });
          setPassword('');
        }
      } else {
        const res = await auth.signUpWithEmail(email, password, name);
        if (res.error) setFeedback({ type: 'err', text: res.error });
        else if (res.needsEmailConfirm) {
          setFeedback({
            type: 'ok',
            text: 'Kayıt oluşturuldu! E-posta adresinize gönderilen doğrulama linkine tıkladıktan sonra giriş yapabilirsiniz.',
          });
          setMode('login');
          setPassword('');
        } else {
          setFeedback({
            type: 'ok',
            text: 'Hesabınız açıldı ve tüm verileriniz bulutla eşleşti!',
          });
          setPassword('');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveName = async () => {
    if (!editName.trim()) return;
    setBusy(true);
    const res = await auth.updateDisplayName(editName);
    setBusy(false);
    setFeedback(
      res.error
        ? { type: 'err', text: res.error }
        : { type: 'ok', text: 'Görünen adınız güncellendi.' }
    );
    if (!res.error) setEditName('');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/45 sm:p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={auth.user ? 'Hesabım & Bulut Kayıt' : 'Giriş Yap / Kayıt Ol'}
        className="w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#E6E2DA] bg-white shadow-[0_8px_24px_rgba(24,24,27,0.08)]"
      >
        <div className="flex items-center justify-between border-b border-[#E6E2DA] bg-white px-5 py-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EDF1F6] text-[#1E3A5F]">
              <User className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-academic text-base font-bold leading-tight text-[#1A1D21]">
                {auth.user ? 'Hesabım & Bulut Kayıt' : 'Giriş Yap / Kayıt Ol'}
              </h2>
              <p className="text-[11px] text-[#686C74]">
                Her kullanıcının ilerlemesi ayrı ve şifreli saklanır
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="rounded-lg p-1.5 text-[#686C74] hover:bg-[#F2EFE9] hover:text-[#1A1D21] transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {auth.user ? (
            <>
              <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#1A1D21]">{auth.displayName}</div>
                    <div className="text-xs text-[#686C74] flex items-center gap-1 mt-0.5">
                      <Mail className="h-3 w-3" /> {auth.user.email}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      syncStatus === 'error'
                        ? 'bg-rose-50 text-rose-700'
                        : syncStatus === 'syncing'
                        ? 'bg-[#F6F1E3] text-[#7A5C1B]'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <Cloud className="h-3 w-3" />
                    {syncStatus === 'syncing'
                      ? 'Eşitleniyor...'
                      : syncStatus === 'error'
                      ? 'Hata'
                      : 'Bulut Aktif'}
                  </span>
                </div>
                {lastSyncedAt && (
                  <div className="text-[11px] text-[#686C74]">
                    Son eşitleme: {new Date(lastSyncedAt).toLocaleTimeString('tr-TR')}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#686C74]">
                  Görünen Adı Güncelle
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder={auth.displayName}
                    className="flex-1 rounded-xl border border-[#E6E2DA] px-3 py-2 text-xs text-[#1A1D21] placeholder:text-[#686C74] focus:border-[#1E3A5F] focus:outline-none"
                  />
                  <button
                    onClick={handleSaveName}
                    disabled={busy || !editName.trim()}
                    className="rounded-xl bg-[#1E3A5F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#162C49] disabled:opacity-50 cursor-pointer"
                  >
                    Kaydet
                  </button>
                </div>
              </div>

              <button
                onClick={async () => {
                  setBusy(true);
                  await onPushLocalToCloud();
                  setBusy(false);
                  setFeedback({ type: 'ok', text: 'Tüm verileriniz buluta gönderildi.' });
                }}
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2D5B5] bg-[#F6F1E3] py-2.5 text-xs font-bold text-[#7A5C1B] hover:bg-[#EFE6CE] cursor-pointer"
              >
                <Cloud className="h-4 w-4" />
                Şimdi Bulutla Eşitle ({localSolvedCount} çözülmüş soru)
              </button>

              <button
                onClick={async () => {
                  await auth.signOut();
                  setFeedback(null);
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Çıkış Yap
              </button>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F2EFE9] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-[#1E3A5F] shadow-2xs'
                      : 'text-[#52555A]'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" /> Giriş Yap
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-white text-[#1E3A5F] shadow-2xs'
                      : 'text-[#52555A]'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" /> Kayıt Ol
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {mode === 'signup' && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-[#52555A]">Ad Soyad</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Örn: Bilal Ermiş"
                      className="w-full rounded-xl border border-[#E6E2DA] px-3.5 py-2.5 text-sm text-[#1A1D21] placeholder:text-[#686C74] focus:border-[#1E3A5F] focus:outline-none"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#52555A]">E-posta</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@mail.com"
                    className="w-full rounded-xl border border-[#E6E2DA] px-3.5 py-2.5 text-sm text-[#1A1D21] placeholder:text-[#686C74] focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#52555A]">Şifre</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="En az 6 karakter"
                    className="w-full rounded-xl border border-[#E6E2DA] px-3.5 py-2.5 text-sm text-[#1A1D21] placeholder:text-[#686C74] focus:border-[#1E3A5F] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] py-3 text-sm font-bold text-white hover:bg-[#162C49] disabled:opacity-60 cursor-pointer"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === 'login' ? 'Giriş Yap' : 'Ücretsiz Hesap Oluştur'}
                </button>
              </form>

              <div className="flex items-start gap-2 rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3 text-[11px] text-[#52555A]">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Verileriniz <strong>Supabase RLS</strong> ile korunur; başka hiçbir kullanıcı
                  çözdüğünüz soruları, hata defterinizi veya AI raporlarınızı göremez.
                  {localSolvedCount > 0 && (
                    <strong className="block mt-1 text-[#1E3A5F]">
                      İlk girişinizde bu cihazdaki {localSolvedCount} soru otomatik olarak
                      hesabınızla birleştirilir.
                    </strong>
                  )}
                </span>
              </div>
            </>
          )}

          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
