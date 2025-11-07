// api/generate.js
export default async function handler(req, res) {
    // Basic CORS (same-origin on Vercel usually doesn't need this;
    // leave "*" during testing; later you can lock to your domain)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.status(204).end();
  
    if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  
    try {
      const { prompt, model = 'gemini-2.5-flash' } = req.body || {};
      if (!prompt) return res.status(400).json({ error: 'Missing prompt' });
  
      const key = process.env.GEMINI_API_KEY; // <-- set this in Vercel env vars
      if (!key) return res.status(500).json({ error: 'Server missing GEMINI_API_KEY' });
  
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
  
      const upstream = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
  
      const data = await upstream.json();
  
      if (!upstream.ok) {
        const msg = data?.error?.message || 'Upstream API error';
        return res.status(upstream.status).json({ error: msg });
      }
  
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return res.status(200).json({ text });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Server error' });
    }
  }
  