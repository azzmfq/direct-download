// admin.js (Final dengan semua fungsi lengkap)
document.addEventListener('DOMContentLoaded', () => {
    // Deklarasi Elemen
    const adminKeyInput = document.getElementById('adminKey');
    const saveKeyBtn = document.getElementById('saveKey');
    const managementSections = document.getElementById('managementSections');
    
    const downloadForm = document.getElementById('downloadForm');
    const downloadList = document.getElementById('downloadList');

    const tombolIklanForm1 = document.getElementById('tombolIklanForm1');
    const tombolIklanForm2 = document.getElementById('tombolIklanForm2');
    const tombolList = document.getElementById('tombolList');

    const iklanForm = document.getElementById('iklanForm');
    const iklanList = document.getElementById('iklanList');
    const urlTujuanInput = iklanForm.querySelector('[name="url_tujuan"]');

    let isLoading = false;
    function getKey() { return sessionStorage.getItem('ADMIN_KEY') || ''; }
    
    // --- FUNGSI UTAMA & AUTENTIKASI ---
    async function verifyKeyAndLoadData(key) {
        if (!key) return;
        if (isLoading) return;
        isLoading = true;
        try {
            const res = await fetch('/api/auth/check', { method: 'POST', headers: { 'x-admin-key': key } });
            if (res.ok) {
                sessionStorage.setItem('ADMIN_KEY', key);
                managementSections.classList.remove('hidden');
                loadAllData();
            } else {
                sessionStorage.removeItem('ADMIN_KEY');
                alert('Admin Key Salah!');
                managementSections.classList.add('hidden');
            }
        } catch (err) { alert('Gagal terhubung ke server.'); } 
        finally { isLoading = false; }
    }
    
    function loadAllData() {
        loadDownloadLinks();
        loadTombolLinks();
        loadIklanInventory();
    }

    // --- FUNGSI-FUNGSI LOAD & RENDER ---

    async function loadDownloadLinks() {
        downloadList.innerHTML = '<p>Memuat link download...</p>';
        try {
            const res = await fetch('/api/link_download', { headers: { 'x-admin-key': getKey() } });
            const data = await res.json();
            downloadList.innerHTML = '';
            if (!data.links || data.links.length === 0) {
                downloadList.innerHTML = '<p style="color:grey;">Belum ada link download.</p>';
                return;
            }
            data.links.forEach(item => downloadList.appendChild(renderDownloadItem(item)));
        } catch (err) {
            downloadList.innerHTML = `<p style="color:red;">Gagal memuat link download.</p>`;
        }
    }

    async function loadTombolLinks() {
        tombolList.innerHTML = '<p>Memuat iklan tombol...</p>';
        try {
            const res = await fetch('/api/link_tombol', { headers: { 'x-admin-key': getKey() } });
            const data = await res.json();
            tombolList.innerHTML = '';
            if (!data.links || data.links.length === 0) {
                tombolList.innerHTML = '<p style="color:grey;">Belum ada iklan tombol.</p>';
                return;
            }
            data.links.forEach(item => tombolList.appendChild(renderTombolItem(item)));
        } catch (err) {
            tombolList.innerHTML = `<p style="color:red;">Gagal memuat iklan tombol.</p>`;
        }
    }

    async function loadIklanInventory() {
        iklanList.innerHTML = '<p>Memuat inventaris iklan...</p>';
        try {
            const res = await fetch('/api/iklan_inventory', { headers: { 'x-admin-key': getKey() } });
            const data = await res.json();
            iklanList.innerHTML = '';
            if (!data.links || data.links.length === 0) {
                iklanList.innerHTML = '<p style="color:grey;">Belum ada iklan di inventaris.</p>';
                return;
            }
            data.links.forEach(item => iklanList.appendChild(renderIklanInventoryItem(item)));
        } catch (err) {
            iklanList.innerHTML = `<p style="color:red;">Gagal memuat inventaris iklan.</p>`;
        }
    }

    // --- FUNGSI RENDER UNTUK SETIAP JENIS DATA ---
    function renderDownloadItem(item) {
        const card = document.createElement('div');
        card.className = 'link-card';
        card.innerHTML = `<div><div class="link-title">${item.title}</div><small>${item.url}</small></div><button class="btn btn-hapus" data-id="${item.id}" data-type="download">Hapus</button>`;
        return card;
    }
    function renderTombolItem(item) {
        const card = document.createElement('div');
        card.className = 'link-card';
        card.innerHTML = `<div><div class="link-title">Iklan ${item.kategori}</div><small>${item.url}</small></div><button class="btn btn-hapus" data-id="${item.id}" data-type="tombol">Hapus</button>`;
        return card;
    }
    function renderIklanInventoryItem(item) {
        const card = document.createElement('div');
        card.className = 'link-card';
        card.innerHTML = `
            <div>
                <div class="link-title">${item.nama_iklan} <span class="kategori">[${item.kategori}]</span></div>
                <small>Tipe: ${item.tipe_iklan} | Ukuran: ${item.ukuran || 'N/A'}</small>
            </div>
            <button class="btn btn-hapus" data-id="${item.id}" data-type="inventory">Hapus</button>
        `;
        return card;
    }

    // --- EVENT LISTENERS ---
    saveKeyBtn.addEventListener('click', () => verifyKeyAndLoadData(adminKeyInput.value.trim()));

    iklanForm.querySelector('[name="tipe_iklan"]').addEventListener('change', (e) => {
        urlTujuanInput.classList.toggle('hidden', e.target.value !== 'gambar');
    });
    
    [downloadForm, tombolIklanForm1, tombolIklanForm2, iklanForm].forEach(form => {
        if (!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const endpointMap = { downloadForm: '/api/link_download', tombolIklanForm1: '/api/link_tombol', tombolIklanForm2: '/api/link_tombol', iklanForm: '/api/iklan_inventory' };
            const callbackMap = { downloadForm: loadDownloadLinks, tombolIklanForm1: loadTombolLinks, tombolIklanForm2: loadTombolLinks, iklanForm: loadIklanInventory };
            
            await fetch(endpointMap[form.id], { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': getKey() }, body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
            e.target.reset();
            if (form.id === 'iklanForm') urlTujuanInput.classList.add('hidden'); // Sembunyikan lagi setelah submit
            if(callbackMap[form.id]) callbackMap[form.id]();
        });
    });
    
    managementSections.addEventListener('click', async (e) => {
        const button = e.target.closest('.btn-hapus');
        if (!button || !confirm('Apakah Anda yakin?')) return;
        
        const { id, type } = button.dataset;
        let endpoint = '', callback = null;

        if (type === 'download') { endpoint = `/api/link_download/${id}`; callback = loadDownloadLinks; } 
        else if (type === 'tombol') { endpoint = `/api/link_tombol/${id}`; callback = loadTombolLinks; } 
        else if (type === 'inventory') { endpoint = `/api/iklan_inventory/${id}`; callback = loadIklanInventory; }

        if (endpoint) {
            await fetch(endpoint, { method: 'DELETE', headers: { 'x-admin-key': getKey() } });
            if (callback) callback();
        }
    });

    // --- INISIALISASI ---
    function init() {
        const storedKey = getKey();
        adminKeyInput.value = storedKey;
        if (storedKey) verifyKeyAndLoadData(storedKey);
    }
    init();
});