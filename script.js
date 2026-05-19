const musicList = [
    {
        title: "Moonlight Sonata",
        artist: "Ludwig van Beethoven",
        img: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=400&q=80",
        src: "https://upload.wikimedia.org/wikipedia/commons/e/e4/Beethoven_Moonlight_1st_movement.ogg"
    },
    {
        title: "Gymnopédie No. 1",
        artist: "Erik Satie",
        img: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&q=80",
        src: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Erik_Satie_-_Gymnop%C3%A9die_No._1.ogg"
    },
    {
        title: "The Entertainer",
        artist: "Scott Joplin",
        img: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&q=80",
        src: "https://upload.wikimedia.org/wikipedia/commons/d/d4/The_Entertainer_-_Scott_Joplin.ogg"
    },
    {
        title: "Prelude in C Major",
        artist: "Johann Sebastian Bach",
        img: "https://images.unsplash.com/photo-1501612780327-45045538702b?w=400&q=80",
        src: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Bach_Prelude_in_C_Major.ogg"
    }
];

const container = document.querySelector('.player-container');
const albumArt = document.querySelector('#album-art');
const songTitle = document.querySelector('#song-title');
const artistName = document.querySelector('#artist-name');
const mainAudio = document.querySelector('#main-audio');
const playPauseBtn = document.querySelector('#play-pause-btn');
const playPauseIcon = playPauseBtn.querySelector('i');
const prevBtn = document.querySelector('#prev-btn');
const nextBtn = document.querySelector('#next-btn');
const progressArea = document.querySelector('#progress-area');
const progressBar = document.querySelector('#progress-bar');
const currentTimeEl = document.querySelector('#current-time');
const totalDurationEl = document.querySelector('#total-duration');
const shuffleBtn = document.querySelector('#shuffle-btn');
const repeatBtn = document.querySelector('#repeat-btn');
const playlistToggle = document.querySelector('#playlist-toggle');
const closePlaylistBtn = document.querySelector('#close-playlist');
const playlistList = document.querySelector('#playlist-list');
const volumeArea = document.querySelector('#volume-area');
const volumeBar = document.querySelector('#volume-bar');
const volIcon = document.querySelector('#vol-icon');
const albumArtContainer = document.querySelector('.album-art-container');

let musicIndex = 0;
let isPlaying = false;
let isShuffle = false;
let repeatMode = 'none'; // 'none', 'one', 'all'

window.addEventListener('load', () => {
    loadMusic(musicIndex);
    renderPlaylist();
});

function loadMusic(index) {
    const song = musicList[index];
    songTitle.innerText = song.title;
    artistName.innerText = song.artist;
    albumArt.src = song.img;
    mainAudio.src = song.src;
    
    const items = document.querySelectorAll('.playlist-item');
    items.forEach(item => item.classList.remove('playing'));
    if(items[index]) {
        items[index].classList.add('playing');
        items[index].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function playMusic() {
    isPlaying = true;
    playPauseIcon.classList.remove('fa-play');
    playPauseIcon.classList.add('fa-pause');
    albumArtContainer.classList.add('playing');
    mainAudio.play();
}

function pauseMusic() {
    isPlaying = false;
    playPauseIcon.classList.add('fa-play');
    playPauseIcon.classList.remove('fa-pause');
    albumArtContainer.classList.remove('playing');
    mainAudio.pause();
}

playPauseBtn.addEventListener('click', () => {
    isPlaying ? pauseMusic() : playMusic();
});

function nextMusic() {
    if (isShuffle) {
        let randIndex;
        do {
            randIndex = Math.floor(Math.random() * musicList.length);
        } while (randIndex === musicIndex);
        musicIndex = randIndex;
    } else {
        musicIndex = (musicIndex + 1) % musicList.length;
    }
    loadMusic(musicIndex);
    playMusic();
}

function prevMusic() {
    musicIndex = (musicIndex - 1 + musicList.length) % musicList.length;
    loadMusic(musicIndex);
    playMusic();
}

nextBtn.addEventListener('click', nextMusic);
prevBtn.addEventListener('click', prevMusic);

mainAudio.addEventListener('timeupdate', (e) => {
    const currentTime = e.target.currentTime;
    const duration = e.target.duration;
    if (duration) {
        const progressWidth = (currentTime / duration) * 100;
        progressBar.style.width = `${progressWidth}%`;

        currentTimeEl.innerText = formatTime(currentTime);
        totalDurationEl.innerText = formatTime(duration);
    }
});

mainAudio.addEventListener('loadeddata', () => {
    totalDurationEl.innerText = formatTime(mainAudio.duration);
});

function formatTime(time) {
    if (isNaN(time)) return "0:00";
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

progressArea.addEventListener('click', (e) => {
    const progressWidth = progressArea.clientWidth;
    const clickedOffsetX = e.offsetX;
    const songDuration = mainAudio.duration;
    
    mainAudio.currentTime = (clickedOffsetX / progressWidth) * songDuration;
    if (!isPlaying) {
        playMusic();
    }
});

// Autoplay & Repeat Logic
mainAudio.addEventListener('ended', () => {
    if (repeatMode === 'one') {
        mainAudio.currentTime = 0;
        playMusic();
    } else if (repeatMode === 'all' || musicIndex < musicList.length - 1) {
        // Next song plays automatically
        nextMusic();
    } else if (isShuffle) {
        nextMusic();
    } else {
        // Stopped if repeat is none and it's the last song
        pauseMusic();
    }
});

shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
});

repeatBtn.addEventListener('click', () => {
    if (repeatMode === 'none') {
        repeatMode = 'all';
        repeatBtn.classList.add('active');
        repeatBtn.innerHTML = '<i class="fa-solid fa-repeat"></i>';
    } else if (repeatMode === 'all') {
        repeatMode = 'one';
        repeatBtn.classList.add('active');
        repeatBtn.innerHTML = '<i class="fa-solid fa-repeat"></i><span style="font-size: 0.6em; position:absolute; font-weight:bold; transform:translate(-8px, -2px)">1</span>';
    } else {
        repeatMode = 'none';
        repeatBtn.classList.remove('active');
        repeatBtn.innerHTML = '<i class="fa-solid fa-repeat"></i>';
    }
});

playlistToggle.addEventListener('click', () => {
    container.classList.add('show-playlist');
});

closePlaylistBtn.addEventListener('click', () => {
    container.classList.remove('show-playlist');
});

function renderPlaylist() {
    playlistList.innerHTML = '';
    musicList.forEach((song, index) => {
        const li = document.createElement('li');
        li.classList.add('playlist-item');
        if (index === musicIndex) li.classList.add('playing');
        
        li.innerHTML = `
            <img src="${song.img}" alt="${song.title}" class="playlist-item-img">
            <div class="playlist-item-info">
                <div class="playlist-item-title">${song.title}</div>
                <div class="playlist-item-artist">${song.artist}</div>
            </div>
            <div class="playlist-item-duration" id="dur-${index}">...</div>
        `;
        
        li.addEventListener('click', () => {
            musicIndex = index;
            loadMusic(musicIndex);
            playMusic();
            container.classList.remove('show-playlist');
        });

        playlistList.appendChild(li);

        const audio = new Audio(song.src);
        audio.addEventListener('loadedmetadata', () => {
            document.getElementById(`dur-${index}`).innerText = formatTime(audio.duration);
        });
    });
}

volumeArea.addEventListener('click', (e) => {
    const volumeWidth = volumeArea.clientWidth;
    const clickedOffsetX = e.offsetX;
    let volume = clickedOffsetX / volumeWidth;
    
    if (volume < 0.05) volume = 0;
    if (volume > 0.95) volume = 1;
    
    mainAudio.volume = volume;
    volumeBar.style.width = `${volume * 100}%`;
    updateVolumeIcon(volume);
});

// Dragging support for progress and volume can be added, but click works beautifully.

function updateVolumeIcon(vol) {
    volIcon.className = '';
    if (vol === 0) {
        volIcon.classList.add('fa-solid', 'fa-volume-xmark');
    } else if (vol < 0.5) {
        volIcon.classList.add('fa-solid', 'fa-volume-low');
    } else {
        volIcon.classList.add('fa-solid', 'fa-volume-high');
    }
}

mainAudio.volume = 0.5;
updateVolumeIcon(0.5);
