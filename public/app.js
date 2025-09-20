// app.js (Final dengan Inventaris Iklan)
document.addEventListener('DOMContentLoaded', () => {
    // Deklarasi Elemen
    const initialLinksList = document.getElementById('initial-links-list');
    const finalDownloadArea = document.getElementById('final-download-area');
    const newsFeed = document.getElementById('newsFeed');
    const qInput = document.getElementById('newsQuery');
    const searchBtn = document.getElementById('searchNews');

    // Variabel global untuk menyimpan data
    let tombolAds = [];
    let iklanInventory = [];

    // --- FUNGSI-FUNGSI BANTU ---

    function getAdUrl(type, identifier) {
        if (type === 'tombol') {
            const ad = tombolAds.find(a => a.kategori === identifier);
            return ad ? ad.url : '#';
        }
        return '#'; // URL default jika terjadi kesalahan
    }

    function createAdElement(iklan) {
        if (!iklan) return document.createDocumentFragment();
        const adContainer = document.createElement('div');
        adContainer.className = 'ad-widget';
        if (iklan.tipe_iklan === 'script') {
            adContainer.innerHTML = iklan.konten_iklan;
        } else if (iklan.tipe_iklan === 'gambar') {
            adContainer.innerHTML = `<a href="${iklan.url_tujuan}" target="_blank" rel="noopener"><img src="${iklan.konten_iklan}" alt="${iklan.nama_iklan}" style="width:100%; height:auto;" /></a>`;
        }
        return adContainer;
    }
    
    function getRandomItems(arr, num) {
        const shuffled = [...arr].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, num);
    }

    // --- FUNGSI-FUNGSI UTAMA ---

    function createFinalDownloadButton(downloadUrl) {
        const timerButton = document.createElement('button');
        timerButton.className = 'btn';
        timerButton.disabled = true;
        let countdown = 20;
        timerButton.textContent = `Tunggu ${countdown} detik...`;
        finalDownloadArea.appendChild(timerButton);

        const timer = setInterval(() => {
            countdown--;
            timerButton.textContent = `Tunggu ${countdown} detik...`;
            if (countdown <= 0) {
                clearInterval(timer);
                const finalButton = document.createElement('button');
                finalButton.className = 'btn';
                finalButton.textContent = 'Download File';
                finalButton.addEventListener('click', () => {
                    window.open(getAdUrl('tombol', 'tombol2'), '_blank');
                    window.location.href = downloadUrl;
                });
                timerButton.replaceWith(finalButton);
            }
        }, 1000);
    }

    async function fetchNews(q = 'Indonesia') {
        if (!newsFeed) return;
        newsFeed.innerHTML = '<p>Memuat berita…</p>';
        try {
            const res = await fetch(`/news?q=${encodeURIComponent(q)}`);
            const data = await res.json();
            newsFeed.innerHTML = '';
            if (!data.articles || data.articles.length === 0) {
                newsFeed.innerHTML = '<p>Tidak ada berita ditemukan.</p>'; return;
            }
            data.articles.forEach(a => {
                const node = document.createElement('div');
                node.className = 'article';
                node.innerHTML = `<h4><a href="${a.link}" target="_blank" rel="noopener">${a.title}</a></h4><p>${(a.description || '').replace(/<[^>]*>?/gm, '').substring(0,150)}...</p><small>${a.source || ''} • ${a.pubDate || ''}</small>`;
                newsFeed.appendChild(node);
            });
        } catch (err) {
            newsFeed.innerHTML = `<p style="color:red;">Gagal memuat berita.</p>`;
        }
    }

    function populateStaticAds() {
        const newsAdContainer = document.getElementById('ads-placeholder');
        const sidebarAdContainer = document.getElementById('sidebar-ad-container');
        const affiliateAdContainer = document.getElementById('affiliate-ad-container');

        if (newsAdContainer) {
            const ads = getRandomItems(iklanInventory.filter(ad => ad.kategori === 'google_adsense'), 1);
            newsAdContainer.innerHTML = '';
            ads.forEach(ad => newsAdContainer.appendChild(createAdElement(ad)));
        }
        if (sidebarAdContainer) {
            const ads = getRandomItems(iklanInventory.filter(ad => ad.kategori === 'platform_iklan'), 2);
            sidebarAdContainer.innerHTML = '';
            ads.forEach(ad => sidebarAdContainer.appendChild(createAdElement(ad)));
        }
        if (affiliateAdContainer) {
            const ads = getRandomItems(iklanInventory.filter(ad => ad.kategori === 'affiliate'), 2);
            affiliateAdContainer.innerHTML = '';
            ads.forEach(ad => affiliateAdContainer.appendChild(createAdElement(ad)));
        }
    }

    // --- Fungsi Render ---

    function renderHomePage(downloadLinks) {
        if (!initialLinksList) return;
        initialLinksList.innerHTML = '';
        if (downloadLinks.length === 0) {
            initialLinksList.innerHTML = '<p>Belum ada link.</p>'; return;
        }
        
        downloadLinks.forEach(link => {
            const card = document.createElement('div');
            card.className = 'link-card';
            card.innerHTML = `<span class="link-title">${link.title}</span>`;
            
            const button = document.createElement('button');
            button.className = 'btn';
            button.textContent = 'Klik Disini';
            button.dataset.url = link.url;
            button.dataset.title = link.title;
            
            card.appendChild(button);
            initialLinksList.appendChild(card);
        });
    }

    function renderSingleFileView(link) {
        if (!initialLinksList || !finalDownloadArea) return;

        // Tampilkan judul di sidebar kiri
        initialLinksList.innerHTML = `<h3>Mengunduh:</h3><div class="link-card-single">${link.title}</div>`;

        // Mulai alur download di sidebar kanan
        const initialButton = document.createElement('button');
        initialButton.className = 'btn';
        initialButton.textContent = 'Klik Disini untuk Memulai';
        
        initialButton.addEventListener('click', () => {
            window.open(getAdUrl('tombol', 'tombol1'), '_blank');
            createFinalDownloadButton(link.url);
            // Ganti tombol awal dengan pesan berhasil
            initialLinksList.innerHTML = `<p class="success-message">✅ Proses dimulai, scroll ke kanan!</p>`;
        });

        finalDownloadArea.innerHTML = '';
        finalDownloadArea.appendChild(initialButton);
    }

    // --- Inisialisasi Halaman ---
    async function initializePage() {
        // Ambil SEMUA data yang mungkin dibutuhkan
        try {
            const [resTombol, resIklan] = await Promise.all([
                fetch('/api/link_tombol'),
                fetch('/api/iklan_inventory')
            ]);
            tombolAds = (await resTombol.json()).links || [];
            iklanInventory = (await resIklan.json()).links || [];
        } catch (e) { console.error("Gagal memuat data iklan:", e); }

        // Cek apakah ada parameter ?url=ID di URL
        const urlParams = new URLSearchParams(window.location.search);
        const fileId = urlParams.get('url');

        if (fileId) {
            // Jika ADA, muat tampilan untuk satu file
            try {
                const res = await fetch(`/api/link_download/${fileId}`);
                if (!res.ok) throw new Error('Url tidak ditemukan');
                const data = await res.json();
                renderSingleFilePage(data.link);
            } catch (err) {
                if(initialLinksList) initialLinksList.innerHTML = `<p style="color:red;">Error: ${err.message}</p>`;
            }
        } else {
            // Jika TIDAK ADA, muat tampilan halaman utama
            try {
                const res = await fetch('/api/link_download');
                const data = await res.json();
                renderHomePage(data.links || []);
            } catch (err) {
                if(initialLinksList) initialLinksList.innerHTML = `<p style="color:red;">Gagal memuat daftar link.</p>`;
            }
        }

        // Selalu jalankan fungsi untuk berita dan iklan statis
        fetchNews();
        populateStaticAds();
    }
    
    // --- Event Listeners ---
    if (initialLinksList) {
        initialLinksList.addEventListener('click', (e) => {
            const button = e.target.closest('button.btn');
            if (button && button.dataset.url) {
                const card = button.closest('.link-card');
                window.open(getAdUrl('tombol', 'tombol1'), '_blank');
                createFinalDownloadButton(button.dataset.url);
                if (card) card.innerHTML = '<p class="success-message">✅ Proses dimulai, scroll ke kanan!</p>';
            }
        });
    }

    initializePage();
});