import { supabase } from './supabase';
import type { UserRole } from '../types/auth';

export async function fetchProfileAndRole(userId: string) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('profiles')
    .select('id,full_name,email,phone,role')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('No profile is linked to this authenticated account. Run migration 002 and promote the admin profile.');
  return data as { id: string; full_name: string; email: string; phone: string | null; role: UserRole };
}

export async function ensureStudentProfile(userId: string, fullName: string, email: string) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const profile = await supabase.from('profiles').upsert({
    id: userId,
    full_name: fullName,
    email,
    role: 'student',
  }, { onConflict: 'id' });
  if (profile.error) throw profile.error;

  const details = await supabase.from('student_details').upsert({
    student_id: userId,
  }, { onConflict: 'student_id' });
  if (details.error) throw details.error;
}
