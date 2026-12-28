import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export interface AuthState {
  session: Session | null;
  user: User | null;
  displayName: string;
  isAdmin: boolean;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ error: string | null; needsEmailConfirm: boolean }>;
  signOut: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<{ error: string | null }>;
}

function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'E-posta veya şifre hatalı.';
  if (m.includes('email not confirmed')) return 'Lütfen önce e-posta adresinize gelen doğrulama bağlantısına tıklayın.';
  if (m.includes('already registered')) return 'Bu e-posta adresi zaten kayıtlı. Giriş yapabilirsiniz.';
  if (m.includes('password should be at least')) return 'Şifre en az 6 karakter olmalıdır.';
  if (m.includes('invalid email')) return 'Lütfen geçerli bir e-posta adresi girin.';
  if (m.includes('rate limit')) return 'Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.';
  return message;
}

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [displayName, setDisplayName] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  const profileReqRef = useRef(0);

  const loadProfile = useCallback(async (user: User | null) => {
    const reqId = ++profileReqRef.current;
    if (!user) {
      setDisplayName('');
      return;
    }
    const { data } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .maybeSingle();

    if (reqId !== profileReqRef.current) return;
    const fallback =
      (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split('@')[0] ||
      'Aday';
    setDisplayName(data?.display_name?.trim() || fallback);
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      loadProfile(data.session?.user ?? null).finally(() => {
        if (mounted) setLoading(false);
      });
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      loadProfile(nextSession?.user ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return { error: error ? translateAuthError(error.message) : null };
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string, name: string) => {
      const cleanName = name.trim() || email.split('@')[0] || 'Aday';
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: cleanName },
        },
      });
      if (error) {
        return { error: translateAuthError(error.message), needsEmailConfirm: false };
      }

      if (data.session && data.user) {
        await supabase
          .from('profiles')
          .upsert({ id: data.user.id, display_name: cleanName });
        setDisplayName(cleanName);
        return { error: null, needsEmailConfirm: false };
      }

      return { error: null, needsEmailConfirm: true };
    },
    []
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setDisplayName('');
  }, []);

  const updateDisplayName = useCallback(
    async (name: string) => {
      const user = session?.user;
      if (!user) return { error: 'Oturum açık değil.' };
      const clean = name.trim();
      if (!clean) return { error: 'İsim boş olamaz.' };
      const { error } = await supabase
        .from('profiles')
        .upsert({ id: user.id, display_name: clean });
      if (error) return { error: error.message };
      setDisplayName(clean);
      return { error: null };
    },
    [session?.user]
  );

  // Strictly from server-controlled app_metadata (never user_metadata!)
  const isAdmin = session?.user?.app_metadata?.role === 'admin';

  return {
    session,
    user: session?.user ?? null,
    displayName,
    isAdmin,
    loading,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    updateDisplayName,
  };
}
