import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import type { Profile, StudentDetails } from '../types/auth';

type SessionContextValue = {
  loading: boolean;
  authenticated: boolean;
  profile: Profile | null;
  details: StudentDetails | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [details, setDetails] = useState<StudentDetails | null>(null);
  const [authenticated, setAuthenticated] = useState(false);

  async function loadProfile(userId: string) {
    if (!supabase) return;
    const [profileResult, detailsResult] = await Promise.all([
      supabase.from('profiles').select('id,full_name,email,phone,role').eq('id', userId).maybeSingle(),
      supabase.from('student_details').select('student_id,gender,institution,university,degree,department,current_year,semester,cgpa,percentage,annual_family_income').eq('student_id', userId).maybeSingle(),
    ]);

    if (profileResult.error) throw profileResult.error;
    setProfile(profileResult.data as Profile | null);
    setDetails(detailsResult.error ? null : (detailsResult.data as StudentDetails | null));
  }

  async function syncSession() {
    if (!isSupabaseConfigured || !supabase) {
      setAuthenticated(false);
      setProfile(null);
      setDetails(null);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session) {
      setAuthenticated(false);
      setProfile(null);
      setDetails(null);
      setLoading(false);
      return;
    }
    try {
      await loadProfile(data.session.user.id);
      setAuthenticated(true);
    } catch {
      setAuthenticated(false);
      setProfile(null);
      setDetails(null);
    } finally {
      setLoading(false);
    }
  }

  async function refreshProfile() {
    if (!supabase) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await loadProfile(data.user.id);
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setAuthenticated(false);
    setProfile(null);
    setDetails(null);
  }

  useEffect(() => {
    void syncSession();
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAuthenticated(false);
        setProfile(null);
        setDetails(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      void loadProfile(session.user.id)
        .then(() => setAuthenticated(true))
        .catch(() => {
          setAuthenticated(false);
          setProfile(null);
          setDetails(null);
        })
        .finally(() => setLoading(false));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <SessionContext.Provider value={{ loading, authenticated, profile, details, refreshProfile, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used within SessionProvider');
  return context;
}
