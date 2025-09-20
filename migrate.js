// migrate.js (Final dengan 3 Tabel Terpisah)
const db = require('./db');

async function migrate() {
    console.log('Memulai migrasi dengan 3 tabel terpisah...');
    await db.run(`DROP TABLE IF EXISTS links`);
    await db.run(`DROP TABLE IF EXISTS settings`);
    await db.run(`DROP TABLE IF EXISTS link_download`);
    await db.run(`DROP TABLE IF EXISTS link_tombol`);
    await db.run(`DROP TABLE IF EXISTS link_iklan`);
    await db.run(`DROP TABLE IF EXISTS iklan_inventory`);

    // Tabel 1: Untuk link download
    await db.run(`CREATE TABLE IF NOT EXISTS link_download (id INTEGER PRIMARY KEY, title TEXT NOT NULL, url TEXT NOT NULL)`);
    console.log('Tabel link_download dibuat.');

    // Tabel 2: Khusus untuk iklan di tombol download
    await db.run(`CREATE TABLE IF NOT EXISTS link_tombol (id INTEGER PRIMARY KEY, kategori TEXT UNIQUE NOT NULL, url TEXT NOT NULL)`);
    console.log('Tabel link_tombol dibuat.');
    
    // Tabel 3: Inventaris untuk semua iklan lainnya
    await db.run(`
        CREATE TABLE IF NOT EXISTS iklan_inventory (
            id INTEGER PRIMARY KEY,
            nama_iklan TEXT NOT NULL,
            kategori TEXT NOT NULL,
            tipe_iklan TEXT NOT NULL,
            konten_iklan TEXT NOT NULL,
            url_tujuan TEXT,
            ukuran TEXT
        )
    `);
    console.log('Tabel iklan_inventory dibuat.');

    // Isi data contoh
    await db.run("INSERT INTO link_download (title, url) VALUES (?, ?)", ['Contoh File Download', 'https://www.gutenberg.org/files/1342/1342-0.txt']);
    await db.run("INSERT INTO link_tombol (kategori, url) VALUES (?, ?)", ['tombol1', 'https://example.com/iklan-tombol-satu']);
    await db.run("INSERT INTO iklan_inventory (nama_iklan, kategori, tipe_iklan, konten_iklan, url_tujuan, ukuran) VALUES (?, ?, ?, ?, ?, ?)", ['Contoh Banner Affiliate', 'affiliate', 'gambar', '/images/contoh-banner.png', 'https://example.com/produk-affiliate', '300x250']);
    
    console.log('Migrasi selesai.');
    process.exit(0);
}

migrate().catch(err => { console.error(err); process.exit(1); });