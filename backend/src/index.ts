import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { createClient } from '@supabase/supabase-js';

const app = express();
app.use(cors());
app.use(express.json());

const port = Number(process.env.PORT || 4000);
const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = supabaseUrl && serviceKey ? createClient(supabaseUrl, serviceKey) : null;

async function authenticatedUser(req: express.Request) {
  if (!supabase) throw new Error('Supabase is not configured');
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) throw new Error('Authorization required');
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) throw new Error('Invalid or expired session');
  return data.user;
}

app.get('/health', (_req, res) => res.json({ ok: true, service: 'ScholarAI backend' }));

app.get('/scholarships', async (_req, res) => {
  if (!supabase) return res.json([]);
  const { data, error } = await supabase.from('scholarships').select('*').eq('is_active', true).order('deadline');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.get('/admin/stats', async (_req, res) => {
  if (!supabase) return res.json({ students: 0, scholarships: 0, applications: 0, pending: 0, approved: 0, rejected: 0 });
  const [profiles, scholarships, applications] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('scholarships').select('id', { count: 'exact', head: true }),
    supabase.from('applications').select('status', { count: 'exact' }),
  ]);
  const rows = applications.data || [];
  res.json({
    students: profiles.count || 0,
    scholarships: scholarships.count || 0,
    applications: applications.count || 0,
    pending: rows.filter((row) => ['Submitted', 'Under Review', 'Documents Required'].includes(row.status)).length,
    approved: rows.filter((row) => row.status === 'Approved').length,
    rejected: rows.filter((row) => row.status === 'Rejected').length,
  });
});

app.post('/chat', async (req, res) => {
  const message = String(req.body.message || '').trim();
  if (!message) return res.status(400).json({ error: 'Message is required' });
  let user;
  try {
    user = await authenticatedUser(req);
  } catch (error) {
    return res.status(401).json({ error: error instanceof Error ? error.message : 'Unauthorized' });
  }

  const [{ data: profile }, { data: details }, { data: scholarships }] = await Promise.all([
    supabase!.from('profiles').select('id,full_name,role').eq('id', user.id).maybeSingle(),
    supabase!.from('student_details').select('*').eq('student_id', user.id).maybeSingle(),
    supabase!.from('scholarships').select('name,provider,description,required_documents,deadline,minimum_cgpa,maximum_family_income,gender_eligibility,official_source_url,application_url').eq('is_active', true).limit(20),
  ]);
  if (!profile || profile.role !== 'student') return res.status(403).json({ error: 'Student account required' });

  const context = scholarships || [];

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    const answer = 'ScholarAI is in local mode. Ask about a listed scholarship, deadline or required documents.';
    await supabase!.from('chatbot_messages').insert([
      { student_id: user.id, role: 'user', message },
      { student_id: user.id, role: 'assistant', message: answer },
    ]);
    return res.json({
      answer,
      sources: context.map((item: any) => ({ name: item.name, url: item.official_source_url || item.application_url })).filter((item: any) => item.name),
    });
  }

  try {
    const prompt = `Use only this verified or explicitly marked data. Never invent scholarship details. If information is unavailable, say unavailable.\nStudent profile context: ${JSON.stringify(details || {})}\nScholarship context: ${JSON.stringify(context)}\nQuestion: ${message}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    const payload = await response.json();
    const answer = payload.candidates?.[0]?.content?.parts?.[0]?.text || 'The answer is unavailable.';
    await supabase!.from('chatbot_messages').insert([
      { student_id: user.id, role: 'user', message },
      { student_id: user.id, role: 'assistant', message: answer },
    ]);
    res.json({ answer, sources: context.map((item: any) => ({ name: item.name, url: item.official_source_url || item.application_url })).filter((item: any) => item.name) });
  } catch {
    res.status(502).json({ error: 'AI provider request failed' });
  }
});

app.post('/recommendations', async (req, res) => {
  let user;
  try {
    user = await authenticatedUser(req);
  } catch (error) {
    return res.status(401).json({ error: error instanceof Error ? error.message : 'Unauthorized' });
  }

  const [{ data: profile }, { data: details }, { data: scholarships }] = await Promise.all([
    supabase!.from('profiles').select('id,role').eq('id', user.id).maybeSingle(),
    supabase!.from('student_details').select('cgpa,annual_family_income,degree,department,state,gender,extra_activities').eq('student_id', user.id).maybeSingle(),
    supabase!.from('scholarships').select('id,name,category,eligibility_criteria,minimum_cgpa,maximum_family_income,gender_eligibility,eligible_states,eligible_courses,eligible_institutions').eq('is_active', true),
  ]);
  if (!profile || profile.role !== 'student') return res.status(403).json({ error: 'Student account required' });

  const mlUrl = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
  try {
    const response = await fetch(`${mlUrl.replace(/\/$/, '')}/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profile: {
          cgpa: details?.cgpa ?? null,
          annual_income: details?.annual_family_income ?? null,
          degree: details?.degree ?? null,
          department: details?.department ?? null,
          state: details?.state ?? null,
          interests: details?.extra_activities ? String(details.extra_activities).split(',').map((value: string) => value.trim()).filter(Boolean) : [],
          gender: details?.gender ?? null,
        },
        scholarships: (scholarships || []).map((item: any) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          degree: Array.isArray(item.eligible_courses) ? item.eligible_courses.join(' ') : null,
          department: item.eligibility_criteria?.department ?? null,
          state: Array.isArray(item.eligible_states) ? item.eligible_states.join(' ') : null,
          minimum_cgpa: item.minimum_cgpa,
          maximum_income: item.maximum_family_income,
          gender_eligibility: item.gender_eligibility || 'All genders',
        })),
      }),
    });
    if (!response.ok) throw new Error(`ML service returned ${response.status}`);
    const payload = await response.json();
    res.json(payload);
  } catch (error) {
    res.status(503).json({ error: 'Recommendation service unavailable', detail: error instanceof Error ? error.message : 'Unknown error' });
  }
});

app.get('/chat/history', async (req, res) => {
  let user;
  try {
    user = await authenticatedUser(req);
  } catch (error) {
    return res.status(401).json({ error: error instanceof Error ? error.message : 'Unauthorized' });
  }
  const { data, error } = await supabase!.from('chatbot_messages')
    .select('id,role,message,created_at')
    .eq('student_id', user.id)
    .order('created_at', { ascending: true })
    .limit(100);
  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.delete('/chat/history', async (req, res) => {
  let user;
  try {
    user = await authenticatedUser(req);
  } catch (error) {
    return res.status(401).json({ error: error instanceof Error ? error.message : 'Unauthorized' });
  }
  const { error } = await supabase!.from('chatbot_messages').delete().eq('student_id', user.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ cleared: true });
});

app.listen(port, '0.0.0.0', () => console.log(`ScholarAI backend listening on port ${port}`));
