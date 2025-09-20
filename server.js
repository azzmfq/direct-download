// server.js (Final dengan pemisahan API yang Benar)
require('dotenv').config();
const express = require('express');
const path = require('path');
const db = require('./db');
const axios = require('axios');
const xml2js = require('xml2js');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function requireAdmin(req, res, next) {
    const key = req.header('x-admin-key') || '';
    if (!process.env.ADMIN_KEY) return res.status(500).json({ status: 'error', message: 'ADMIN_KEY not set' });
    if (key !== process.env.ADMIN_KEY) return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    next();
}

// --- API UNTUK PENGUNJUNG PUBLIK (TIDAK PERLU KEY) ---
app.get('/api/link_download', async (req, res) => {
    const rows = await db.all('SELECT * FROM link_download ORDER BY id DESC');
    res.json({ links: rows });
});
app.get('/api/link_download/:id', async (req, res) => {
    const link = await db.get('SELECT * FROM link_download WHERE id = ?', [req.params.id]);
    res.json({ link });
});
app.get('/api/link_tombol', async (req, res) => {
    const rows = await db.all('SELECT * FROM link_tombol');
    res.json({ links: rows });
});
app.get('/api/iklan_inventory', async (req, res) => {
    const rows = await db.all('SELECT * FROM iklan_inventory');
    res.json({ links: rows });
});

// --- GOOGLE NEWS PROXY ---
app.get('/news', async (req, res) => {
    try {
        const parser = new xml2js.Parser({ explicitArray: false });
        const q = req.query.q ? encodeURIComponent(req.query.q) : 'Indonesia';
        const rssUrl = `https://news.google.com/rss/search?q=${q}&hl=id&gl=ID&ceid=ID:ID`;
        
        const response = await axios.get(rssUrl, { timeout: 10000 });
        const result = await parser.parseStringPromise(response.data);
        
        const items = result?.rss?.channel?.item || [];
        const simplified = (Array.isArray(items) ? items : [items]).map(item => ({
            title: item.title,
            link: item.link,
            pubDate: item.pubDate,
            source: item.source?._,
            description: item.description || ''
        }));
        
        res.json({ status: 'ok', articles: simplified });
    } catch (err) {
        console.error('News proxy error:', err.message);
        res.status(500).json({ status: 'error', message: 'Gagal mengambil berita dari sumber eksternal.' });
    }
});

function requireAdmin(req, res, next) {
    const key = req.header('x-admin-key') || '';
    if (!process.env.ADMIN_KEY) return res.status(500).json({ status: 'error', message: 'ADMIN_KEY not set' });
    if (key !== process.env.ADMIN_KEY) return res.status(401).json({ status: 'error', message: 'Unauthorized' });
    next();
}

app.post('/api/auth/check', requireAdmin, (req, res) => res.json({ status: 'ok' }));

// --- API UNTUK PANEL ADMIN (WAJIB PAKAI KEY) ---
app.post('/api/link_download', requireAdmin, async (req, res) => {
    const { title, url } = req.body;
    await db.run('INSERT INTO link_download (title,url) VALUES (?,?)', [title, url]);
    res.json({ status: 'ok' });
});
app.delete('/api/link_download/:id', requireAdmin, async (req, res) => {
    await db.run('DELETE FROM link_download WHERE id = ?', [req.params.id]);
    res.json({ status: 'ok' });
});

app.post('/api/link_tombol', requireAdmin, async (req, res) => {
    const { url, kategori } = req.body;
    await db.run(`INSERT INTO link_tombol (kategori, url) VALUES (?, ?) ON CONFLICT(kategori) DO UPDATE SET url=excluded.url`, [kategori, url]);
    res.json({ status: 'ok' });
});
app.delete('/api/link_tombol/:id', requireAdmin, async (req, res) => {
    await db.run('DELETE FROM link_tombol WHERE id = ?', [req.params.id]);
    res.json({ status: 'ok' });
});

app.post('/api/iklan_inventory', requireAdmin, async (req, res) => {
    const { nama_iklan, kategori, tipe_iklan, konten_iklan, url_tujuan, ukuran } = req.body;
    await db.run(
        `INSERT INTO iklan_inventory (nama_iklan, kategori, tipe_iklan, konten_iklan, url_tujuan, ukuran) VALUES (?, ?, ?, ?, ?, ?)`,
        [nama_iklan, kategori, tipe_iklan, konten_iklan, url_tujuan, ukuran]
    );
    res.json({ status: 'ok' });
});
app.delete('/api/iklan_inventory/:id', requireAdmin, async (req, res) => {
    await db.run('DELETE FROM iklan_inventory WHERE id = ?', [req.params.id]);
    res.json({ status: 'ok' });
});

// --- FALLBACK & START SERVER ---
app.get('*', (req, res) => { res.sendFile(path.join(__dirname, 'public', 'index.html')); });
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server berjalan di http://localhost:${port}`));