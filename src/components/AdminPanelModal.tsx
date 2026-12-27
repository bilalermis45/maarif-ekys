import React, { useCallback, useEffect, useState } from 'react';
import {
  Crown,
  ExternalLink,
  Loader2,
  RefreshCw,
  Shield,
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

interface AdminPanelModalProps {
  open: boolean;
  onClose: () => void;
  isAdmin: boolean;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  open,
  onClose,
  isAdmin,
}) => {
  const [rows, setRows] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [{ data: profiles, error: pErr }, { data: states, error: sErr }] =
        await Promise.all([
          supabase.from('profiles').select('id, display_name, updated_at'),
          supabase.from('user_study_state').select('user_id, state, updated_at'),
        ]);

      if (pErr) throw pErr;
      if (sErr) throw sErr;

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veriler alınamadı.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (open && isAdmin) loadOverview();
  }, [open, isAdmin, loadOverview]);

  if (!open || !isAdmin) return null;

  const totalSolved = rows.reduce((a, r) => a + r.solved, 0);
  const avgAcc =
    rows.filter((r) => r.solved > 0).length > 0
      ? Math.round(
          rows.filter((r) => r.solved > 0).reduce((a, r) => a + r.accuracy, 0) /
            rows.filter((r) => r.solved > 0).length
        )
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between bg-[#1E3A5F] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C9A227] text-slate-950">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-academic text-base font-bold leading-tight">
                Yönetici Paneli (Admin)
              </h2>
              <p className="text-[11px] text-slate-200">
                Tüm kullanıcı istatistikleri, başarı özetleri ve sistem kontrolü
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadOverview}
              disabled={loading}
              className="rounded-lg bg-white/10 p-2 text-slate-100 hover:bg-white/20 cursor-pointer"
              title="Yenile"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Kayıtlı Kullanıcı
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xl font-extrabold text-[#1E3A5F]">
                <Users className="h-4 w-4 text-[#C9A227]" /> {rows.length}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Toplam Çözülen
              </div>
              <div className="mt-1 text-xl font-extrabold text-[#1E3A5F] tabular-nums">
                {totalSolved}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Ortalama Başarı
              </div>
              <div className="mt-1 text-xl font-extrabold text-emerald-700 tabular-nums">
                %{avgAcc}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-10 text-xs text-slate-500 gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Kullanıcı verileri yükleniyor...
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-3.5 py-2.5">Aday</th>
                    <th className="px-3 py-2.5 text-right">Çözülen</th>
                    <th className="px-3 py-2.5 text-right">Başarı</th>
                    <th className="px-3 py-2.5 text-right">Hata Havuzu</th>
                    <th className="px-3 py-2.5 text-right">Son Eşitleme</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-3.5 py-6 text-center text-slate-400">
                        Henüz kayıtlı kullanıcı verisi yok.
                      </td>
                    </tr>
                  ) : (
                    rows.map((r) => (
                      <tr key={r.userId} className="hover:bg-slate-50/60">
                        <td className="px-3.5 py-2.5 font-semibold text-[#1E3A5F]">
                          {r.displayName}
                          <div className="text-[10px] font-mono text-slate-400">
                            {r.userId.slice(0, 8)}…
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums font-semibold">
                          {r.solved}
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums font-bold text-emerald-700">
                          {r.solved > 0 ? `%${r.accuracy}` : '—'}
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-amber-700">
                          {r.errorPoolCount}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-500 whitespace-nowrap">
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
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-emerald-600" />
              Yetki kaynağı: <strong>app_metadata.role = "admin"</strong> (istemci tarafından değiştirilemez)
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
