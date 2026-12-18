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

  let context: any[] = [];
  if (supabase) {
    const { data } = await supabase.from('scholarships').select('name,provider,description,required_documents,deadline,minimum_cgpa,maximum_family_income').eq('is_active', true).limit(5);
    context = data || [];
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return res.json({
      answer: 'ScholarAI is in local mode. Ask about a listed scholarship, deadline or required documents.',
      sources: context.map((item) => item.name).filter(Boolean),
    });
  }

  try {
    const prompt = `Answer only from this scholarship context: ${JSON.stringify(context)}. If absent, say unavailable. Question: ${message}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    const payload = await response.json();
    const answer = payload.candidates?.[0]?.content?.parts?.[0]?.text || 'The answer is unavailable.';
    res.json({ answer, sources: context.map((item) => item.name).filter(Boolean) });
  } catch {
    res.status(502).json({ error: 'AI provider request failed' });
  }
});

app.listen(port, '0.0.0.0', () => console.log(`ScholarAI backend listening on port ${port}`));
