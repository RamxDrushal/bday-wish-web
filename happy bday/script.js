"use strict";

/* =====================================================
   HAPPY BIRTHDAY — script
   Everything you will want to edit is in CONFIG below.
   ===================================================== */

const CONFIG = {
  name: "Sharie",

  // Photo shown behind the first screen
  heroImage: "images/Mainphoto.jpg",

  // Photos for the memory slider. Add or remove lines freely.
  // "caption" is optional: leave it as "" to show nothing.
  memories: [
    { src: "images/memory01.jpg", caption: "" },
    { src: "images/memory02.jpg", caption: "" },
    { src: "images/memory11.jpg", caption: "" },
    { src: "images/memory04.jpeg", caption: "" },
    { src: "images/memory05.jpeg", caption: "" },
    { src: "images/memory07.jpg", caption: "" },
    { src: "images/memory08.jpg", caption: "" },
    { src: "images/memory09.jpg", caption: "" },
    { src: "images/memory10.jpg", caption: "" }
  ],

  // The message she reads at the end. Use a blank line for a new paragraph.
  letterTitle: "First of all, Happy Birthday, Cherry! ❤️🎂",
  letter: `There are so many things I want to tell you. Honestly, sometimes I feel like you don't care about me anymore, and maybe that's okay. I've learned to accept that.

But one thing I want you to know is that I'm still in love with you. If there's even a little bit of love left in your heart for me, please text me just one word: "Yes." That's all I need. It would mean a lot to me, because then I'd know that you have feelings for me too.

I'll always wish the best for you, no matter what happens. May life bring you all the happiness and beautiful things you deserve. May life return all the goodness to you in the most beautiful ways.

You deserve endless happiness, love, and everything beautiful in this world.

Once again, Happy Birthday, Cherry. ❤️✨`,
  signature: "", // for example: "With love, Ramosh"

  // Optional video. Put the file in /videos and fill this in, for example:
  // video: { src: "videos/mostLikedVideo.mp4", poster: "images/videoPreview.jpeg" }
  video: null
};

/* =====================================================
   Helpers
   ===================================================== */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function placeholder(label) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='800'>` +
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
    `<stop offset='0' stop-color='#ffb3c7'/><stop offset='1' stop-color='#4a1d4f'/>` +
    `</linearGradient></defs><rect width='600' height='800' fill='url(#g)'/>` +
    `<text x='300' y='410' font-family='Georgia,serif' font-size='34' fill='white' ` +
    `text-anchor='middle' opacity='.85'>${label}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

// Shows a soft placeholder if a photo file is missing.
function setImage(img, src, label) {
  img.addEventListener(
    "error",
    () => {
      img.src = placeholder(label);
    },
    { once: true }
  );
  img.src = src;
}

/* =====================================================
   Name + hero photo
   ===================================================== */

$$("[data-name]").forEach((el) => (el.textContent = CONFIG.name));
document.title = `Happy Birthday, ${CONFIG.name} 🎀`;
setImage($("#heroImg"), CONFIG.heroImage, `Happy birthday ${CONFIG.name}`);

/* =====================================================
   Music
   ===================================================== */

const music = $("#bgMusic");
const soundToggle = $("#soundToggle");
let musicWanted = false;
let resumeAfterVideo = false;

if (music) music.volume = 0.5;

function syncSoundButton() {
  const playing = !!music && !music.paused;
  soundToggle.classList.toggle("is-playing", playing);
  soundToggle.setAttribute("aria-pressed", String(playing));
  soundToggle.setAttribute("aria-label", playing ? "Turn music off" : "Turn music on");
}

async function playMusic() {
  if (!music) return;
  try {
    await music.play();
  } catch (error) {
    // The browser blocked playback. She can still use the sound button.
  }
  syncSoundButton();
}

soundToggle.addEventListener("click", () => {
  if (!music) return;
  if (music.paused) {
    musicWanted = true;
    playMusic();
  } else {
    musicWanted = false;
    music.pause();
    syncSoundButton();
  }
});

music?.addEventListener("play", syncSoundButton);
music?.addEventListener("pause", syncSoundButton);

/* =====================================================
   Stages and transitions
   ===================================================== */

const ORDER = ["hero", "intro", "ready", "cake", "memories"];
const stages = Object.fromEntries(
  $$(".stage").map((el) => [el.dataset.stageName, el])
);
const wipe = $("#wipe");
const progressBars = $$("#progress span");
let busy = false;

function showStage(name) {
  Object.values(stages).forEach((el) => el.classList.remove("is-active"));
  stages[name].classList.add("is-active");
  document.body.dataset.stage = name;
  window.scrollTo(0, 0);

  const index = ORDER.indexOf(name);
  progressBars.forEach((bar, i) => bar.classList.toggle("on", i < index));
}

// Circle reveal that grows out of the button she tapped.
async function go(name, fromEl) {
  if (busy) return;
  busy = true;

  if (reduceMotion) {
    showStage(name);
    busy = false;
    return;
  }

  const rect = fromEl?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const radius = Math.hypot(window.innerWidth, window.innerHeight);

  wipe.style.visibility = "visible";
  await wipe.animate(
    [
      { clipPath: `circle(0px at ${x}px ${y}px)` },
      { clipPath: `circle(${radius}px at ${x}px ${y}px)` }
    ],
    { duration: 600, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" }
  ).finished;

  showStage(name);

  await wipe.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 500,
    easing: "ease-out",
    fill: "forwards"
  }).finished;

  wipe.getAnimations().forEach((animation) => animation.cancel());
  wipe.style.visibility = "hidden";
  busy = false;
}

/* =====================================================
   Stage 1–3: hero, intro, are you ready
   ===================================================== */

$("#startBtn").addEventListener("click", (event) => {
  musicWanted = true;
  playMusic();
  go("intro", event.currentTarget);
});

$("#introNext").addEventListener("click", (event) => go("ready", event.currentTarget));
$("#introBack").addEventListener("click", (event) => go("hero", event.currentTarget));

const yesBtn = $("#yesBtn");
const noBtn = $("#noBtn");
const noLines = ["No", "Are you sure?", "Really sure?", "Think again", "Okay, last chance"];
let noCount = 0;

yesBtn.addEventListener("click", (event) => go("cake", event.currentTarget));

// "No" only makes the "Yes" button bigger, until "No" gives up.
noBtn.addEventListener("click", () => {
  noCount += 1;
  if (noCount >= noLines.length) {
    noBtn.hidden = true;
    yesBtn.textContent = "Yes, obviously";
    yesBtn.style.transform = "scale(1.12)";
    return;
  }
  noBtn.textContent = noLines[noCount];
  yesBtn.style.transform = `scale(${1 + noCount * 0.12})`;
});

/* =====================================================
   Confetti
   ===================================================== */

const canvas = $("#confetti");
const ctx = canvas.getContext("2d");
const COLORS = ["#ffd38a", "#ffb3c7", "#fff6ee", "#ff7fa6", "#c9a7ff"];
let particles = [];
let frame = 0;
let dpr = 1;

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function burst(x, y, options = {}) {
  if (reduceMotion) return;
  const { count = 90, angle = -Math.PI / 2, spread = Math.PI * 2, power = 9 } = options;

  for (let i = 0; i < count; i++) {
    const direction = angle + (Math.random() - 0.5) * spread;
    const speed = power * (0.4 + Math.random() * 0.8);
    particles.push({
      x,
      y,
      vx: Math.cos(direction) * speed,
      vy: Math.sin(direction) * speed,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.3,
      life: 150 + Math.random() * 90,
      color: COLORS[i % COLORS.length],
      heart: Math.random() < 0.18
    });
  }
  if (!frame) frame = requestAnimationFrame(tick);
}

function tick() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter((p) => p.life > 0 && p.y < window.innerHeight + 40);

  for (const p of particles) {
    p.vy += 0.14;
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life -= 1;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life / 40);
    ctx.fillStyle = p.color;
    if (p.heart) {
      ctx.font = `${p.h + 6}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("♥", 0, 0);
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.restore();
  }

  if (particles.length) {
    frame = requestAnimationFrame(tick);
  } else {
    frame = 0;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function celebrate(originEl) {
  const rect = originEl?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

  burst(x, y, { count: 110, power: 11 });
  setTimeout(() => {
    burst(0, window.innerHeight * 0.85, { count: 70, angle: -1.05, spread: 0.8, power: 15 });
    burst(window.innerWidth, window.innerHeight * 0.85, { count: 70, angle: -Math.PI + 1.05, spread: 0.8, power: 15 });
  }, 350);
}

/* =====================================================
   Stage 4: cake
   ===================================================== */

const cake = $("#cake");
const cakeStage = stages.cake;
const cakeTitle = $("#cakeTitle");
const cakeSub = $("#cakeSub");
const blowBtn = $("#blowBtn");
let blownOut = false;

const CAKE_COPY = {
  title: "Make a wish.",
  sub: "Think of it. You don't have to tell anyone.",
  button: "Blow out the candles"
};

function blowOut() {
  if (blownOut) return;
  blownOut = true;
  cake.classList.add("is-out");
  cakeStage.classList.add("is-out");
  cake.setAttribute("aria-label", "A birthday cake with the candles blown out");

  cakeTitle.textContent = `Happy birthday, ${CONFIG.name}.`;
  cakeSub.textContent = "I hope every part of that wish comes true.";
  blowBtn.textContent = "See your memories";

  celebrate(cake);
}

function resetCake() {
  blownOut = false;
  cake.classList.remove("is-out");
  cakeStage.classList.remove("is-out");
  cake.setAttribute("aria-label", "A birthday cake with three lit candles");
  cakeTitle.textContent = CAKE_COPY.title;
  cakeSub.textContent = CAKE_COPY.sub;
  blowBtn.textContent = CAKE_COPY.button;
}

cake.addEventListener("click", blowOut);
blowBtn.addEventListener("click", (event) => {
  if (!blownOut) blowOut();
  else go("memories", event.currentTarget);
});

/* =====================================================
   Stage 5: memories slider
   ===================================================== */

const carousel = $("#carousel");
const memCaption = $("#memCaption");
const memCount = $("#memCount");
const memories = CONFIG.memories;
let active = 0;
let dragStartX = null;
let dragged = false;

const slides = memories.map((memory, i) => {
  const slide = document.createElement("button");
  slide.type = "button";
  slide.className = "slide";
  slide.setAttribute("aria-label", memory.caption || `Memory ${i + 1}`);

  const img = new Image();
  img.alt = "";
  img.draggable = false;
  setImage(img, memory.src, `Memory ${i + 1}`);

  slide.append(img);
  carousel.append(slide);

  slide.addEventListener("click", () => {
    if (dragged) return;
    const offset = Number(slide.style.getPropertyValue("--o"));
    if (offset === 0) openPhoto();
    else if (offset < 0) step(-1);
    else step(1);
  });

  return slide;
});

function layoutSlides() {
  const total = slides.length;
  slides.forEach((slide, i) => {
    let offset = i - active;
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;
    const distance = Math.abs(offset);

    slide.style.setProperty("--o", offset);
    slide.style.setProperty("--abs", Math.min(distance, 2));
    slide.classList.toggle("is-center", distance === 0);
    slide.classList.toggle("is-far", distance > 1);
    slide.tabIndex = distance === 0 ? 0 : -1;
    slide.setAttribute("aria-hidden", distance > 1 ? "true" : "false");
  });

  memCaption.textContent = memories[active]?.caption || "";
  memCount.textContent = `${active + 1} / ${total}`;
}

function step(direction) {
  if (!slides.length) return;
  active = (active + direction + slides.length) % slides.length;
  layoutSlides();
}

$("#memPrev").addEventListener("click", () => step(-1));
$("#memNext").addEventListener("click", () => step(1));

// Swipe on touch screens and with the mouse.
carousel.addEventListener("pointerdown", (event) => {
  dragStartX = event.clientX;
  dragged = false;
});

carousel.addEventListener("pointerup", (event) => {
  if (dragStartX === null) return;
  const dx = event.clientX - dragStartX;
  dragStartX = null;
  if (Math.abs(dx) > 45) {
    dragged = true;
    step(dx < 0 ? 1 : -1);
    setTimeout(() => (dragged = false), 60);
  }
});

carousel.addEventListener("pointercancel", () => (dragStartX = null));

/* =====================================================
   Modals
   ===================================================== */

const openModals = [];

function openModal(modal, focusEl) {
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("noScroll");
  openModals.push(modal);
  focusEl?.focus({ preventScroll: true });
}

function closeModal(modal) {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  const index = openModals.indexOf(modal);
  if (index > -1) openModals.splice(index, 1);
  if (!openModals.length) document.body.classList.remove("noScroll");
}

function wireModal(modal, closeBtn, onClose) {
  const close = () => {
    closeModal(modal);
    onClose?.();
  };
  closeBtn.addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });
  modal._close = close;
}

/* Photo preview */

const photoModal = $("#photoModal");
const photoFull = $("#photoFull");

function openPhoto() {
  const memory = memories[active];
  photoFull.onerror = () => {
    photoFull.onerror = null;
    photoFull.src = placeholder(`Memory ${active + 1}`);
  };
  photoFull.src = memory.src;
  photoFull.alt = memory.caption || `Memory ${active + 1}`;
  openModal(photoModal, $("#closePhoto"));
}

wireModal(photoModal, $("#closePhoto"));

/* Message */

const messageModal = $("#messageModal");
const letterEl = $("#letter");
const signEl = $("#letterSign");
let typingTimer = null;

$("#letterTitle").textContent = CONFIG.letterTitle;

function finishLetter() {
  clearInterval(typingTimer);
  typingTimer = null;
  letterEl.textContent = CONFIG.letter;
  letterEl.classList.remove("is-typing");
  signEl.textContent = CONFIG.signature;
}

function typeLetter() {
  clearInterval(typingTimer);
  signEl.textContent = "";

  if (reduceMotion) {
    finishLetter();
    return;
  }

  letterEl.textContent = "";
  letterEl.classList.add("is-typing");
  let i = 0;

  typingTimer = setInterval(() => {
    i += 1;
    letterEl.textContent = CONFIG.letter.slice(0, i);
    if (i >= CONFIG.letter.length) {
      finishLetter();
      burst(window.innerWidth / 2, window.innerHeight * 0.4, { count: 60, power: 8 });
    }
  }, 26);
}

// Tap the letter to show it all at once.
letterEl.addEventListener("click", () => {
  if (typingTimer) finishLetter();
});

wireModal(messageModal, $("#closeMessage"), () => {
  clearInterval(typingTimer);
  typingTimer = null;
});

$("#messageBtn").addEventListener("click", () => {
  openModal(messageModal, $("#closeMessage"));
  typeLetter();
});

/* Optional video */

const videoBtn = $("#videoBtn");
const videoModal = $("#videoModal");
const videoEl = $("#video");

if (CONFIG.video?.src) {
  videoBtn.hidden = false;
  videoEl.src = CONFIG.video.src;
  if (CONFIG.video.poster) videoEl.poster = CONFIG.video.poster;

  videoBtn.addEventListener("click", () => {
    resumeAfterVideo = !!music && !music.paused;
    if (resumeAfterVideo) music.pause();
    openModal(videoModal, $("#closeVideo"));
    videoEl.play().catch(() => {});
  });
}

wireModal(videoModal, $("#closeVideo"), () => {
  videoEl.pause();
  if (resumeAfterVideo && musicWanted) playMusic();
  resumeAfterVideo = false;
});

/* =====================================================
   Start over
   ===================================================== */

$("#restartBtn").addEventListener("click", (event) => {
  noCount = 0;
  noBtn.hidden = false;
  noBtn.textContent = noLines[0];
  yesBtn.textContent = "Yes, I'm ready";
  yesBtn.style.transform = "";
  go("hero", event.currentTarget).then(resetCake);
});

/* =====================================================
   Floating hearts (quiet, in the background)
   ===================================================== */

const heartsLayer = $("#hearts");
const HEARTS = ["💗", "💖", "💕", "✨"];

function spawnHeart() {
  if (document.hidden || reduceMotion) return;
  if (heartsLayer.childElementCount > 14) return;

  const heart = document.createElement("span");
  heart.className = "heart";
  heart.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
  heart.style.left = `${Math.random() * 100}vw`;
  heart.style.fontSize = `${14 + Math.random() * 12}px`;
  heart.style.setProperty("--sway", `${(Math.random() - 0.5) * 80}px`);
  heart.style.setProperty("--spin", `${(Math.random() - 0.5) * 80}deg`);
  heart.style.animationDuration = `${7 + Math.random() * 5}s`;
  heartsLayer.append(heart);
  setTimeout(() => heart.remove(), 12500);
}
setInterval(spawnHeart, 1600);

/* =====================================================
   Keyboard
   ===================================================== */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && openModals.length) {
    openModals[openModals.length - 1]._close?.();
    return;
  }

  const inMemories = stages.memories.classList.contains("is-active");
  if (inMemories && !openModals.length) {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  }
});

/* =====================================================
   Start
   ===================================================== */

layoutSlides();
showStage("hero");