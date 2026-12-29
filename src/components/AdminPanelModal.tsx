import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  ExternalLink,
  Flag,
  Loader2,
  RefreshCw,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { StudyState } from '../types';

interface AdminUserRow {
  userId: string;
  displayName: string;
  solved: number;
  correct: number;
  accuracy: number;
  errorPoolCount: number;
  sessionsCount: number;
  updatedAt: string | null;
}

interface QuestionReportRow {
  id: string;
  user_id: string;
  question_id: string;
  subject_id: string;
  reason: string;
  note: string;
  status: string;
  created_at: string;
}

interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
  isAdmin: boolean;
}

const REASON_LABELS: Record<string, string> = {
  wrong_key: 'Hatalı Cevap',
  ambiguous: 'Muğlak Şık',
  weak: 'Zayıf Çeldirici',
  typo: 'Yazım / Biçim',
  outdated: 'Güncel Değil',
};

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  open,
  onClose,
  isAdmin,
}) => {
  const [tab, setTab] = useState<'users' | 'reports'>('users');
  const [rows, setRows] = useState<AdminUserRow[]>([]);
  const [reports, setReports] = useState<QuestionReportRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [
        { data: profiles, error: pErr },
        { data: states, error: sErr },
        { data: reps, error: rErr },
      ] = await Promise.all([
        supabase.from('profiles').select('id, display_name, updated_at'),
        supabase.from('user_study_state').select('user_id, state, updated_at'),
        supabase
          .from('question_reports')
          .select('id, user_id, question_id, subject_id, reason, note, status, created_at')
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

      if (pErr) throw pErr;
      if (sErr) throw sErr;
      if (rErr) throw rErr;

      const stateMap = new Map<string, { state: Partial<StudyState>; updated_at: string }>();
      for (const s of states ?? []) {
        stateMap.set(s.user_id, {
          state: (s.state ?? {}) as Partial<StudyState>,
          updated_at: s.updated_at,
        });
      }

      const ids = new Set<string>([
        ...(profiles ?? []).map((p) => p.id),
        ...(states ?? []).map((s) => s.user_id),
      ]);

      const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));

      const list: AdminUserRow[] = Array.from(ids).map((id) => {
        const prof = profileMap.get(id);
        const stWrap = stateMap.get(id);
        const st = stWrap?.state ?? {};
        const attempts = Object.values(st.attempts ?? {});
        const solved = attempts.length;
        const correct = attempts.filter((a) => a.lastResult === 'correct').length;
        const accuracy = solved > 0 ? Math.round((correct / solved) * 100) : 0;
        return {
          userId: id,
          displayName: prof?.display_name?.trim() || 'İsimsiz Aday',
          solved,
          correct,
          accuracy,
          errorPoolCount: Object.keys(st.errorPool ?? {}).length,
          sessionsCount: Array.isArray(st.sessions) ? st.sessions.length : 0,
          updatedAt: stWrap?.updated_at ?? prof?.updated_at ?? null,
        };
      });

      list.sort((a, b) => b.solved - a.solved);
      setRows(list);
      setReports((reps ?? []) as QuestionReportRow[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veriler alınamadı.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (open && isAdmin) loadOverview();
  }, [open, isAdmin, loadOverview]);

  useEffect(() => {
    if (!open || !isAdmin) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isAdmin, onClose]);

  const handleResolveReport = async (id: string, nextStatus: string) => {
    setError(null);
    const { error: uErr } = await supabase
      .from('question_reports')
      .update({ status: nextStatus })
      .eq('id', id);
    if (uErr) {
      setError(`Bildirim güncellenemedi: ${uErr.message}`);
      return;
    }
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
    );
  };

  const handleDeleteReport = async (id: string) => {
    setError(null);
    const { error: dErr } = await supabase.from('question_reports').delete().eq('id', id);
    if (dErr) {
      setError(`Bildirim silinemedi: ${dErr.message}`);
      return;
    }
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  if (!open || !isAdmin) return null;

  const totalSolved = rows.reduce((a, r) => a + r.solved, 0);
  const openReportCount = reports.filter((r) => r.status === 'open').length;
  const avgAcc =
    rows.filter((r) => r.solved > 0).length > 0
      ? Math.round(
          rows.filter((r) => r.solved > 0).reduce((a, r) => a + r.accuracy, 0) /
            rows.filter((r) => r.solved > 0).length
        )
      : 0;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/45 sm:p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Yönetici Paneli"
        className="w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#E6E2DA] bg-white shadow-[0_8px_24px_rgba(24,24,27,0.08)]"
      >
        <div className="flex items-center justify-between border-b border-[#E6E2DA] bg-white px-5 py-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6F1E3] text-[#7A5C1B]">
              <Crown className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-academic text-base font-bold leading-tight text-[#1A1D21]">
                Yönetici Paneli (Admin)
              </h2>
              <p className="text-[11px] text-[#686C74]">
                Kullanıcı istatistikleri ve soru kalite bildirim kutusu
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={loadOverview}
              disabled={loading}
              aria-label="Yenile"
              className="rounded-lg border border-[#E6E2DA] bg-white p-1.5 text-[#52555A] hover:bg-[#F8F7F4] hover:text-[#1A1D21] transition cursor-pointer"
              title="Yenile"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="rounded-lg p-1.5 text-[#686C74] hover:bg-[#F2EFE9] hover:text-[#1A1D21] transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-2 border-b border-[#E6E2DA] bg-[#F8F7F4] px-5 py-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              tab === 'users'
                ? 'bg-[#1E3A5F] text-white'
                : 'text-[#52555A] hover:bg-white'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Kullanıcılar ({rows.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              tab === 'reports'
                ? 'bg-[#1E3A5F] text-white'
                : 'text-[#52555A] hover:bg-white'
            }`}
          >
            <Flag className="h-3.5 w-3.5" /> Soru Bildirimleri
            {openReportCount > 0 && (
              <span className="rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">
                {openReportCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-10 text-xs text-[#686C74] gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Yükleniyor...
            </div>
          ) : tab === 'users' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#686C74]">
                    Kayıtlı Kullanıcı
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xl font-bold text-[#1E3A5F] tabular-nums">
                    <Users className="h-4 w-4 text-[#9E7B2F]" /> {rows.length}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#686C74]">
                    Toplam Çözülen
                  </div>
                  <div className="mt-1 text-xl font-bold text-[#1E3A5F] tabular-nums">
                    {totalSolved}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-3.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#686C74]">
                    Ortalama Başarı
                  </div>
                  <div className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">
                    %{avgAcc}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E6E2DA]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8F7F4] text-[10px] uppercase tracking-wider text-[#686C74] border-b border-[#E6E2DA]">
                    <tr>
                      <th className="px-3.5 py-2.5">Aday</th>
                      <th className="px-3 py-2.5 text-right">Çözülen</th>
                      <th className="px-3 py-2.5 text-right">Başarı</th>
                      <th className="px-3 py-2.5 text-right">Hata Havuzu</th>
                      <th className="px-3 py-2.5 text-right">Son Eşitleme</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E2DA]/70">
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3.5 py-6 text-center text-[#686C74]">
                          Henüz kayıtlı kullanıcı verisi yok.
                        </td>
                      </tr>
                    ) : (
                      rows.map((r) => (
                        <tr key={r.userId} className="hover:bg-[#F8F7F4]/70">
                          <td className="px-3.5 py-2.5 font-semibold text-[#1A1D21]">
                            {r.displayName}
                            <div className="text-[10px] font-mono text-[#686C74]">
                              {r.userId.slice(0, 8)}…
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-[#1A1D21]">
                            {r.solved}
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums font-bold text-emerald-700">
                            {r.solved > 0 ? `%${r.accuracy}` : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-[#7A5C1B]">
                            {r.errorPoolCount}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[#686C74] whitespace-nowrap">
                            {r.updatedAt
                              ? new Date(r.updatedAt).toLocaleString('tr-TR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : reports.length === 0 ? (
            <div className="rounded-xl border border-[#E6E2DA] bg-[#F8F7F4] p-8 text-center text-xs text-[#686C74]">
              Henüz raporlanan soru yok. Test çözerken &ldquo;Raporla&rdquo; butonuna basılan sorular burada toplanır.
            </div>
          ) : (
            <div className="space-y-2.5">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-xl border border-[#E6E2DA] border-l-[3px] bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    r.status === 'resolved'
                      ? 'border-l-emerald-600'
                      : 'border-l-[#9E7B2F]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-[#EDF1F6] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1E3A5F]">
                        {r.question_id}
                      </span>
                      <span className="rounded bg-[#F8F7F4] border border-[#E6E2DA] px-2 py-0.5 text-[10px] font-semibold text-[#52555A]">
                        {REASON_LABELS[r.reason] || r.reason}
                      </span>
                      <span className="text-[10px] text-[#686C74]">
                        {new Date(r.created_at).toLocaleString('tr-TR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    {r.note && (
                      <p className="text-xs text-[#52555A] leading-relaxed">{r.note}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleResolveReport(
                          r.id,
                          r.status === 'resolved' ? 'open' : 'resolved'
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                        r.status === 'resolved'
                          ? 'bg-emerald-700 text-white'
                          : 'border border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {r.status === 'resolved' ? 'Çözüldü' : 'Çözüldü İşaretle'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReport(r.id)}
                      aria-label="Bildirimi sil"
                      className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8F7F4] border border-[#E6E2DA] px-4 py-3 text-[11px] text-[#52555A]">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-emerald-600" />
              Yetki: <strong>app_metadata.role = "admin"</strong>
            </span>
            <a
              href="https://supabase.com/dashboard/project/ueycbdndqygcwjgucukq/auth/users"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#1E3A5F] hover:underline"
            >
              Supabase Kullanıcı Yönetimi <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
