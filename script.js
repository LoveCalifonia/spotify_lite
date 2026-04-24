const musicPlayer = document.querySelector('.music-player');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const audio = document.getElementById('audio');
const progress = document.getElementById('progress-bar');
const title = document.getElementById('title');
const artist = document.getElementById('artist');
const cover = document.getElementById('cover');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const playlistEl = document.getElementById('playlist');

// Daftar 5 Lagu (Pastikan file berada di folder yang sesuai)
const songs = [
    {
        name: 'lagu1',
        title: 'Fix You',
        artist: 'Coldplay',
        cover: 'cover.jpeg',
        src: 'fixyou.mp3'
    },
    {
        name: 'lagu2',
        title: 'Lord Huron',
        artist: 'Lord Huron',
        cover: 'cover.jpeg',
        src: 'lordhuron.mp3'
    },
    {
        name: 'lagu3',
        title: 'Ours To Keep',
        artist: 'Unknown Artist',
        cover: 'cover.jpeg',
        src: 'ourstokeep.mp3'
    },
    {
        name: 'lagu4',
        title: 'Penjaga Hati',
        artist: 'Nadhif Basalamah',
        cover: 'cover.jpeg',
        src: 'penjagahati.mp3'
    },
    {
        name: 'lagu5',
        title: 'Someone To Stay',
        artist: 'Vancouver Sleep Clinic',
        cover: 'cover.jpeg',
        src: 'someonetostay.mp3'
    }
];

// Melacak lagu yang sedang dimainkan
let songIndex = 0;

// Fungsi Render Playlist
function renderPlaylist() {
    playlistEl.innerHTML = '';
    songs.forEach((song, index) => {
        const li = document.createElement('li');
        li.classList.add('playlist-item');
        if (index === songIndex) {
            li.classList.add('active');
        }

        li.innerHTML = `
            <img src="images/${song.cover}" onerror="this.src='https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=200&h=200'" alt="${song.title}">
            <div class="playlist-item-info">
                <h4>${song.title}</h4>
                <p>${song.artist}</p>
            </div>
        `;

        // Klik lagu di playlist untuk memutarnya
        li.addEventListener('click', () => {
            songIndex = index;
            loadSong(songs[songIndex]);
            playSong();
        });

        playlistEl.appendChild(li);
    });
}

function updatePlaylistUI() {
    const items = playlistEl.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        if (index === songIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Render list lagu ke layar
renderPlaylist();

// Load lagu saat pertama kali halaman dibuka
loadSong(songs[songIndex]);

// Memperbarui detail lagu ke DOM
function loadSong(song) {
    title.innerText = song.title;
    artist.innerText = song.artist;
    audio.src = `songs/${song.src}`;
    cover.src = `images/${song.cover}`;

    // Fallback image jika gambar tidak ditemukan
    cover.onerror = function () {
        this.src = 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=200&h=200';
    };

    // Update highlight di playlist
    updatePlaylistUI();
}

// Fungsi untuk Play
function playSong() {
    musicPlayer.classList.add('play');
    playBtn.querySelector('i.fas').classList.remove('fa-play');
    playBtn.querySelector('i.fas').classList.add('fa-pause');
    audio.play();
}

// Fungsi untuk Pause
function pauseSong() {
    musicPlayer.classList.remove('play');
    playBtn.querySelector('i.fas').classList.remove('fa-pause');
    playBtn.querySelector('i.fas').classList.add('fa-play');
    audio.pause();
}

// Lagu Sebelumnya
function prevSong() {
    songIndex--;
    if (songIndex < 0) {
        songIndex = songs.length - 1;
    }
    loadSong(songs[songIndex]);

    // Jika sedang play, langsung putar
    if (musicPlayer.classList.contains('play')) {
        playSong();
    }
}

// Lagu Selanjutnya
function nextSong() {
    songIndex++;
    if (songIndex > songs.length - 1) {
        songIndex = 0;
    }
    loadSong(songs[songIndex]);

    // Jika sedang play, langsung putar
    if (musicPlayer.classList.contains('play')) {
        playSong();
    }
}

// Format waktu dari detik menjadi M:SS
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' + sec : sec}`;
}

// Update UI Progress Bar saat lagu berjalan
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;

    // Update text waktu berjalan
    currentTimeEl.innerText = formatTime(currentTime);

    // Update text durasi total (hanya sekali jika sudah didapat)
    if (duration) {
        durationEl.innerText = formatTime(duration);
    }

    // Update nilai dari input range dan background gradasinya
    if (duration) {
        const progressPercent = (currentTime / duration) * 100;
        progress.value = progressPercent;
        // Mengubah variabel CSS untuk efek isi progress
        progress.style.setProperty('--progress', `${progressPercent}%`);
    }
}

// Event Listeners

// Tombol Play / Pause
playBtn.addEventListener('click', () => {
    const isPlaying = musicPlayer.classList.contains('play');
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
});

// Tombol Prev / Next
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);

// Update progress berjalan
audio.addEventListener('timeupdate', updateProgress);

// Interaksi drag / klik pada progress bar (mengubah lagu maju/mundur)
progress.addEventListener('input', function () {
    const duration = audio.duration;
    if (duration) {
        // Mengatur ulang durasi audio ke posisi klik bar
        audio.currentTime = (this.value / 100) * duration;

        // Memperbarui CSS variable biar langsung mulus di layar
        this.style.setProperty('--progress', `${this.value}%`);
    }
});

// Otomatis play lagu selanjutnya ketika selesai
audio.addEventListener('ended', nextSong);

// Mengupdate durasi di UI saat lagu berhasil di-load ke memory
audio.addEventListener('loadedmetadata', () => {
    durationEl.innerText = formatTime(audio.duration);
});
