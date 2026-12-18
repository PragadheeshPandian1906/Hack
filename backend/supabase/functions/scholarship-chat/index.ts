import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  try {
    const { message, student_id } = await req.json();
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization')! } },
    });
    const { data: scholarships } = await supabase
      .from('scholarships')
      .select('name,provider,description,required_documents,deadline,minimum_cgpa,maximum_family_income')
      .eq('is_active', true)
      .limit(8);

    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    if (!geminiKey) return new Response(JSON.stringify({ answer: 'AI is unavailable. Scholarship records could not be summarized.', sources: [] }), { headers: { 'Content-Type': 'application/json' } });

    const prompt = `Use only this scholarship context. If unavailable, explicitly say unavailable.\nContext: ${JSON.stringify(scholarships)}\nQuestion: ${message}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    const payload = await response.json();
    const answer = payload.candidates?.[0]?.content?.parts?.[0]?.text || 'The answer is unavailable.';
    return new Response(JSON.stringify({ answer, sources: (scholarships || []).map((item: any) => item.name) }), { headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: String(error) }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
});
