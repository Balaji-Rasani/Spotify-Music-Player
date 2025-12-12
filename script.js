class MiniPlayer {
  constructor(audio, playBtn, progressBar, backBtn, forwardBtn, cover) {
    this.audio = audio;
    this.playBtn = playBtn;
    this.progressBar = progressBar;
    this.backBtn = backBtn;
    this.forwardBtn = forwardBtn;
    this.cover = cover;

    this.equalizerBars = document.querySelectorAll(".equalizer span");
    this.isPlaying = false;
    this.interval = null;

    // Audio analyser setup
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    this.src = this.audioCtx.createMediaElementSource(this.audio);

    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 1024; // Increased FFT size for better high frequency resolution

    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    this.src.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);

    // Controls
    this.playBtn.addEventListener("click", () => this.togglePlay());
    this.backBtn.addEventListener("click", () => this.audio.currentTime -= 10);
    this.forwardBtn.addEventListener("click", () => this.audio.currentTime += 10);

    this.audio.addEventListener("ended", () => this.resetPlayer());
  }

  togglePlay() {
    if (!this.isPlaying) {
      this.audioCtx.resume();
      this.audio.play();
      this.playBtn.textContent = "Pause ⏸️";
      this.isPlaying = true;

      this.updateProgress();
      this.animateEqualizer();
      this.startCoverRotation();
    } else {
      this.audio.pause();
      this.playBtn.textContent = "Play ▶️";
      this.isPlaying = false;
      clearInterval(this.interval);
      this.equalizerBars.forEach(b => b.style.height = "6px");
      this.stopCoverRotation();
    }
  }

  animateEqualizer() {
    const animate = () => {
      if (!this.isPlaying) return;

      this.analyser.getByteFrequencyData(this.dataArray);

      let ranges = [
        [0, 31],           // Bar 1: Bass
        [32, 95],          // Bar 2: Low-Mid
        [96, 255],         // Bar 3: Mid-High
        [256, this.dataArray.length - 1] // Bar 4: Treble
      ];

      for (let i = 0; i < 4; i++) {
        let [start, end] = ranges[i];
        let slice = this.dataArray.slice(start, end + 1);
        let maxVal = Math.max(...slice);
        let height = Math.max(6, (maxVal / 255) * 60);
        this.equalizerBars[i].style.height = height + "px";
      }

      requestAnimationFrame(animate);
    };

    animate();
  }

  updateProgress() {
    this.interval = setInterval(() => {
      if (this.audio.duration > 0) {
        let p = (this.audio.currentTime / this.audio.duration) * 100;
        this.progressBar.style.width = p + "%";
      }
    }, 100);
  }

  resetPlayer() {
    clearInterval(this.interval);
    this.progressBar.style.width = "0%";
    this.playBtn.textContent = "Play ▶️";
    this.isPlaying = false;
    this.equalizerBars.forEach(b => b.style.height = "6px");
    this.stopCoverRotation();
  }

  // ===== Cover Rotation Methods =====
  startCoverRotation() {
    this.cover.classList.add("playing");
  }

  stopCoverRotation() {
    this.cover.classList.remove("playing");
  }
}

// Initialize the mini player
const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const progressBar = document.querySelector(".progress");
const backBtn = document.getElementById("backBtn");
const forwardBtn = document.getElementById("forwardBtn");
const cover = document.querySelector(".cover");

new MiniPlayer(audio, playBtn, progressBar, backBtn, forwardBtn, cover);
// =========================
// PLAYLIST FUNCTIONALITY
// =========================

const playlistItems = document.querySelectorAll(".song");
const titleEl = document.getElementById("title");
const vocalsEl = document.getElementById("vocals");

playlistItems.forEach(item => {
  item.addEventListener("click", () => {
    // Remove old active class
    document.querySelector(".song.active")?.classList.remove("active");
    item.classList.add("active");

    // Read song data
    const file = item.dataset.file;
    const title = item.dataset.title;
    const vocals = item.dataset.vocals;
    const coverImg = item.dataset.cover;

    // Update UI
    audio.src = file;
    titleEl.textContent = title;
    vocalsEl.textContent = vocals;
    cover.src = coverImg;

    // Reset and Play
    audio.currentTime = 0;
    audio.play();

    playBtn.textContent = "Pause ⏸️";
    player.isPlaying = true;

    player.updateProgress();
    player.startCoverRotation();
  });
});

// Keep reference to the player instance so we can control it
const player = new MiniPlayer(audio, playBtn, progressBar, backBtn, forwardBtn, cover);
