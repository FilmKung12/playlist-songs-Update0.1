const table = document.getElementById("songTable");
const searchInput = document.getElementById("searchInput");
const artistSelect = document.getElementById("artistSelect");
const pagination = document.getElementById("pagination");

let songs = [];
let filteredSongs = [];

let currentPage = 1;
const rowsPerPage = 100; // ⭐ 1 หน้า = 100 เพลง

const SHEET_CSV_URL =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vTTjsN_4lIaiWM42Eg_nnZjQQSkzhrfqypd98ybfyZclxeoaMHZeOIzAXnNT2B-0-0eVkkpJl1JMrDJ/pub?gid=0&single=true&output=csv";

// ===== โหลดข้อมูล =====
fetch(SHEET_CSV_URL)
    .then(res => res.text())
    .then(text => {
        const rows = text.trim().split("\n").slice(1);

        songs = rows.map(row => {
            const cols = row.split(",");
            const clean = s => s ? s.replace(/^"|"$/g, "").trim() : "";

            return {
                no: Number(clean(cols[0])),
                title: clean(cols[1]),
                artist: clean(cols[2])
            };
        }).filter(s => s.title && s.artist);

        setupArtists();
        filteredSongs = songs;

        renderPage(1);
        renderPagination();
    });

// ===== dropdown ศิลปิน =====
function setupArtists() {
    const artists = [...new Set(songs.map(s => s.artist))].sort();
    artists.forEach(a => {
        const opt = document.createElement("option");
        opt.value = a;
        opt.textContent = a;
        artistSelect.appendChild(opt);
    });
}

// ===== แสดงข้อมูลตามหน้า =====
function renderPage(page) {
    currentPage = page;
    table.innerHTML = "";

    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageSongs = filteredSongs.slice(start, end);

    pageSongs.forEach(song => {
        table.innerHTML += `
            <tr>
                <td>${song.no}</td>
                <td>${song.title}</td>
                <td>${song.artist}</td>
            </tr>
        `;
    });

    renderPagination();
}

// ===== สร้างปุ่มเปลี่ยนหน้า =====
function renderPagination() {
    pagination.innerHTML = "";
    const pageCount = Math.ceil(filteredSongs.length / rowsPerPage);

    if (pageCount <= 1) return;

    // ปุ่มก่อนหน้า
    if (currentPage > 1) {
        pagination.innerHTML += `
            <button onclick="renderPage(${currentPage - 1})">«</button>
        `;
    }

    for (let i = 1; i <= pageCount; i++) {
        pagination.innerHTML += `
            <button class="${i === currentPage ? 'active' : ''}"
                onclick="renderPage(${i})">${i}</button>
        `;
    }

    // ปุ่มถัดไป
    if (currentPage < pageCount) {
        pagination.innerHTML += `
            <button onclick="renderPage(${currentPage + 1})">»</button>
        `;
    }
}

// ===== ค้นหา / กรอง =====
function filterSongs() {
    const keyword = searchInput.value.toLowerCase();
    const artist = artistSelect.value;

    filteredSongs = songs.filter(song => {
        const matchText =
            song.title.toLowerCase().includes(keyword) ||
            song.artist.toLowerCase().includes(keyword);

        const matchArtist =
            artist === "" || song.artist === artist;

        return matchText && matchArtist;
    });

    renderPage(1);
}

searchInput.addEventListener("keyup", filterSongs);
artistSelect.addEventListener("change", filterSongs);