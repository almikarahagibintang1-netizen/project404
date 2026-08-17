export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const TOKEN = process.env.VERCEL_TOKEN;
    if (!TOKEN) return res.status(500).json({ error: 'VERCEL_TOKEN belum diset' });
    const { name, html } = req.body || {};
    if (!name || !html) return res.status(400).json({ error: 'name dan html wajib diisi' });
    const safeName = name.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 50) || 'project';
    try {
        const response = await fetch('https://api.vercel.com/v13/deployments', {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: safeName, files: [{ file: 'index.html', data: html }], projectSettings: { framework: null }, target: 'production' })
        });
        const data = await response.json();
        if (!response.ok) return res.status(response.status).json({ error: data.error?.message || JSON.stringify(data) });
        return res.status(200).json({ url: data.url });
    } catch (err) { return res.status(500).json({ error: err.message }); }
}

