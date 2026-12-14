/* ═══════════════════════════════════════════════════
   SHITSJS.JS — THE.MAN.DO
   Photos + Videos + Riddles + Music + Carousel
═══════════════════════════════════════════════════ */

/* ── PHOTOS DATA ─────────────────────────────────── */
/* ── PHOTOS — built automatically ─────────────────────
   FILES come from  media.js        (made by build_media.py from your folders)
   WORDS come from  photos-data.js  (the only file you edit)
   So there is NOTHING to change in this file when you add a photo.
──────────────────────────────────────────────────────── */
const PHOTOS = {};

(function buildPhotos() {
  const media = window.MEDIA      || {};
  const text  = window.PHOTO_TEXT || {};

  if (!window.MEDIA) console.warn('media.js not found — run the "Build media list" action on GitHub.');

  new Set([...Object.keys(media), ...Object.keys(text)]).forEach(id => {
    const m = media[id] || {};
    const t = text[id]  || {};
    const images = (Array.isArray(t.images) && t.images.length) ? t.images : (m.images || []);

    if (!images.length) {
      if (t.title || t.letter) console.warn('photos-data.js has words for #' + id + ' but no photo sh' + id + '.jpg was found.');
      return;
    }

    PHOTOS[id] = {
      images,
      imgSrc:   images[0],
      title:    t.title    || '------------',
      date:     t.date     || '',
      location: t.location || '',
      letter:   t.letter   || '',
      sign:     t.sign     || '— M',
      riddle:   t.riddle   || '',
      answer:   t.answer   || '',
      quote:    t.quote    || '',
      music:    ('music' in t) ? t.music : (m.music || ''),
      lock:     t.lock     || '',
    };
  });
})();

/* ── BUILD THE GRID FROM THE DATA ───────────────────── */
function escAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function photoCellHTML(id, p) {
  const first = p.images[0];

  if (p.lock) {            // locked photo: lock UI until the code is typed
    return `
      <div class="photo-cell locked" data-answer="${escAttr(p.lock)}">
        <img src="${escAttr(first)}" class="locked-photo" alt="" onclick="openPhoto(${id}, event)">
        <div class="lock-overlay">
          <div class="lock-icon">🔒</div>
          <div class="lock-hint">LOCKED<br>ENTER THE CODE</div>
          <div class="lock-input-wrap">
            <input class="lock-input" type="text" placeholder="answer..." autocomplete="off" spellcheck="false">
            <button class="lock-submit" onclick="unlockPhoto(this)">→</button>
          </div>
          <div class="lock-wrong">wrong.</div>
        </div>
      </div>`;
  }

  const cls = ['photo-cell'];
  if (p.images.length > 1)    cls.push('is-multi');   // shows the "more photos" badge
  if (/\.gif$/i.test(first))  cls.push('is-gif');     // shows the GIF badge
  return `
      <div class="${cls.join(' ')}" onclick="openPhoto(${id}, event)">
        <img src="${escAttr(first)}" alt="">
        <div class="photo-overlay"><span class="overlay-hint">READ →</span></div>
      </div>`;
}

function buildPhotoGrid() {
  const grid = document.getElementById('photoGrid');
  if (!grid) return;
  const ids = Object.keys(PHOTOS).sort((a, b) => a - b);
  const msg = t => '<p style="grid-column:1/-1;padding:60px 20px;text-align:center;font-family:var(--font-mono);font-size:0.55rem;letter-spacing:3px;color:rgba(240,160,20,0.4);text-transform:uppercase;line-height:2;">' + t + '</p>';
  if (!window.MEDIA) { grid.innerHTML = msg('Photo list not found<br>upload media.js, or run "Build media list" on GitHub'); return; }
  grid.innerHTML = ids.length
    ? ids.map(id => photoCellHTML(id, PHOTOS[id])).join('')
    : msg('No photos found yet<br>name them like sh1.jpg and put them in photos/Shits');
}

if (document.getElementById('photoGrid')) buildPhotoGrid();
else document.addEventListener('DOMContentLoaded', buildPhotoGrid);

/* ── CAROUSEL STATE ──────────────────────────────── */
let carouselImages = [];
let carouselIndex  = 0;

/* ── OPEN PHOTO ──────────────────────────────────── */
function openPhoto(id, evt) {
  // Stop click from bubbling to lightbox backdrop
  if (evt) evt.stopPropagation();

  const data = PHOTOS[id];
  if (!data) return;

  // Build image array
  carouselImages = Array.isArray(data.images)
    ? data.images
    : (data.imgSrc ? [data.imgSrc] : []);
  carouselIndex = 0;

  // Setup carousel
  const wrap  = document.getElementById('carouselWrap');
  const track = document.getElementById('carouselTrack');
  const dots  = document.getElementById('carouselDots');
  const ph    = document.getElementById('lbPlaceholder');

  if (carouselImages.length > 0) {
    track.innerHTML = carouselImages.map(src =>
      `<div class="carousel-slide">
        <img src="${src}" alt="" style="${src.match(/\.gif$/i) ? 'object-fit:contain' : 'object-fit:cover'}">
      </div>`
    ).join('');

    dots.innerHTML = carouselImages.length > 1
      ? carouselImages.map((_, i) =>
          `<button class="carousel-dot ${i === 0 ? 'active' : ''}" onclick="carouselGo(${i})"></button>`
        ).join('')
      : '';

    if (ph) ph.style.display = 'none';
    wrap.style.display = 'block';
    updateCarousel();
  } else {
    wrap.style.display = 'none';
    if (ph) ph.style.display = 'flex';
  }

  // Letter
  document.getElementById('lbFrom').textContent  = 'FROM — THE.MAN.DO';
  document.getElementById('lbDate').textContent  = (data.date || '') + (data.location ? ' · ' + data.location : '');
  document.getElementById('lbTitle').textContent = data.title  || '';
  document.getElementById('lbBody').textContent  = data.letter || '';
  document.getElementById('lbSign').textContent  = data.sign   || '— M';

  // Riddle
  const box = document.getElementById('riddleBox');
  box.classList.remove('unlocked-state');
  document.getElementById('riddleInput').value     = '';
  document.getElementById('riddleWrong').classList.remove('show');
  box.dataset.answer = (data.answer || '').toLowerCase();
  document.getElementById('riddleQuestion').textContent = data.riddle || '';
  document.getElementById('unlockedQuote').textContent  = data.quote  || '';
  box.style.display = data.riddle ? '' : 'none';   // no riddle written → hide the box

  // Music
  const music    = document.getElementById('photoMusic');
  const musicSrc = document.getElementById('photoMusicSrc');
  if (music && data.music) {
    musicSrc.src = data.music;
    music.load();
    music.volume = 0;
    music.play().catch(() => {});
    let v = 0;
    const fi = setInterval(() => {
      v = Math.min(v + 0.05, 0.35);
      music.volume = v;
      if (v >= 0.35) clearInterval(fi);
    }, 80);
  } else if (music) {
    music.pause();
    music.currentTime = 0;
  }

  // Mark grid cell as multi if has multiple images
  document.querySelectorAll('.photo-cell').forEach(cell => {
    cell.classList.remove('is-active-multi');
  });

  // Show/hide swipe hint
  const hint = document.getElementById('carouselHint');
  if (hint) hint.style.display = carouselImages.length > 1 ? 'block' : 'none';

  // Open lightbox
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

/* ── CLOSE LIGHTBOX ──────────────────────────────── */
function closeLightbox(e) {
  if (e) {
    const isBackdrop = e.target === document.getElementById('lightbox');
    const isClose    = e.target.classList.contains('lb-close');
    if (!isBackdrop && !isClose) return;
  }

  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';

  // Fade out music
  const music = document.getElementById('photoMusic');
  if (music) {
    const fo = setInterval(() => {
      if (music.volume > 0.05) {
        music.volume = Math.max(0, music.volume - 0.05);
      } else {
        music.pause();
        music.currentTime = 0;
        clearInterval(fo);
      }
    }, 60);
  }
}

// ESC key closes lightbox
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft')  carouselMove(-1);
  if (e.key === 'ArrowRight') carouselMove(1);
});

// Swipe to change photo on mobile
let _swipeX = 0;
document.addEventListener('touchstart', e => {
  if (document.getElementById('lightbox').classList.contains('open'))
    _swipeX = e.touches[0].clientX;
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!document.getElementById('lightbox').classList.contains('open')) return;
  const diff = _swipeX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) carouselMove(diff > 0 ? 1 : -1);
}, { passive: true });

/* ── CAROUSEL ────────────────────────────────────── */
function updateCarousel() {
  const track = document.getElementById('carouselTrack');
  const prev  = document.getElementById('carouselPrev');
  const next  = document.getElementById('carouselNext');
  const total = carouselImages.length;

  if (track) track.style.transform = `translateX(-${carouselIndex * 100}%)`;
  if (prev)  prev.style.display  = total > 1 ? 'flex' : 'none';
  if (next)  next.style.display  = total > 1 ? 'flex' : 'none';
  if (prev)  prev.disabled = carouselIndex === 0;
  if (next)  next.disabled = carouselIndex === total - 1;

  document.querySelectorAll('.carousel-dot').forEach((d, i) =>
    d.classList.toggle('active', i === carouselIndex)
  );
}

function carouselMove(dir) {
  carouselIndex = Math.max(0, Math.min(carouselImages.length - 1, carouselIndex + dir));
  updateCarousel();
}

function carouselGo(i) {
  carouselIndex = i;
  updateCarousel();
}

/* ── RIDDLE ──────────────────────────────────────── */
function checkRiddle(btn) {
  const box    = btn.closest('.riddle-box');
  const input  = box.querySelector('.riddle-input');
  const wrong  = box.querySelector('.riddle-wrong');
  const answer = (box.dataset.answer || '').toLowerCase().trim();
  const guess  = input.value.toLowerCase().trim();

  if (guess === answer && answer !== '') {
    box.classList.add('unlocked-state');
  } else {
    wrong.classList.add('show');
    input.value = '';
    input.focus();
    setTimeout(() => wrong.classList.remove('show'), 2000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const ri = document.getElementById('riddleInput');
  if (ri) ri.addEventListener('keydown', e => {
    if (e.key === 'Enter') checkRiddle(ri.nextElementSibling);
  });
});

/* ── LOCKED PHOTO ────────────────────────────────── */
function unlockPhoto(btn) {
  const cell   = btn.closest('.photo-cell');
  const input  = cell.querySelector('.lock-input');
  const wrong  = cell.querySelector('.lock-wrong');
  const answer = (cell.dataset.answer || '').toLowerCase().trim();
  const guess  = input.value.toLowerCase().trim();

  if (guess === answer && answer !== '') {
    cell.classList.add('unlocked');
    setTimeout(() => { cell.style.cursor = 'pointer'; }, 900);
  } else {
    wrong.classList.add('show');
    input.value = '';
    input.focus();
    cell.style.animation = 'shake 0.3s ease';
    setTimeout(() => {
      wrong.classList.remove('show');
      cell.style.animation = '';
    }, 2000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.lock-input').forEach(inp => {
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') unlockPhoto(inp.nextElementSibling);
    });
  });
});

/* ── TABS (Photos / Videos) ──────────────────────── */
function switchShitsTab(tab, btn) {
  document.querySelectorAll('.shits-tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.shits-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  const panel = document.getElementById('panel-' + tab);
  if (panel) panel.classList.add('active');
}

/* ── VIDEO SYSTEM ────────────────────────────────── */
const VIDEO_LIST = [
  { playerId:'yt-1', videoId:'gCXoltKq36s', wrapId:'wrap-1', skelId:'skel-1', barId:'bar-1' },
  { playerId:'yt-2', videoId:'mSW_NBeRB48', wrapId:'wrap-2', skelId:'skel-2', barId:'bar-2' },
  { playerId:'yt-3', videoId:'J4Plb1Zc1h0', wrapId:'wrap-3', skelId:'skel-3', barId:'bar-3' },
  { playerId:'yt-4', videoId:'LdWUKZFOgyc', wrapId:'wrap-4', skelId:'skel-4', barId:'bar-4' },
  { playerId:'yt-5', videoId:'9WRSGqH0nJk', wrapId:'wrap-5', skelId:'skel-5', barId:'bar-5' },
  { playerId:'yt-6', videoId:'c5d52wd1X50', wrapId:'wrap-6', skelId:'skel-6', barId:'bar-6' },
  // ADD MORE: { playerId:'yt-5', videoId:'YOUR_ID', wrapId:'wrap-5', skelId:'skel-5', barId:'bar-5' },
];

const players  = {};
const YT_STATE = { UNSTARTED:-1, ENDED:0, PLAYING:1, PAUSED:2, BUFFERING:3, CUED:5 };

function onYouTubeIframeAPIReady() {
  VIDEO_LIST.forEach(v => {
    const el = document.getElementById(v.playerId);
    if (!el) return;
    players[v.playerId] = new YT.Player(v.playerId, {
      videoId: v.videoId,
      playerVars: { autoplay:0, controls:1, modestbranding:1, rel:0, playsinline:1 },
      events: {
        onReady:       ()  => setBar(v.barId, 'idle'),
        onStateChange: (e) => onStateChange(e, v),
      }
    });
  });
}

function onStateChange(e, v) {
  const wrap = document.getElementById(v.wrapId);
  const skel = document.getElementById(v.skelId);
  const ytEl = document.getElementById(v.playerId);

  if (e.data === YT_STATE.BUFFERING) {
    setBar(v.barId, 'buffering');
  }
  if (e.data === YT_STATE.PLAYING) {
    if (ytEl) ytEl.style.opacity = '1';
    if (skel) { skel.classList.add('hidden'); skel.classList.remove('loading'); }
    if (wrap) wrap.classList.add('expanded');
    setBar(v.barId, 'playing');
  }
  if (e.data === YT_STATE.PAUSED) {
    setBar(v.barId, 'paused');
  }
  if (e.data === YT_STATE.ENDED) {
    if (wrap) wrap.classList.remove('expanded');
    setBar(v.barId, 'idle');
  }
}

function handleClick(playerId, wrapId, skelId, barId) {
  const wrap   = document.getElementById(wrapId);
  const skel   = document.getElementById(skelId);
  const player = players[playerId];

  // Expand the wrap immediately on click
  if (wrap) wrap.classList.add('expanded');

  if (!player || typeof player.getPlayerState !== 'function') {
    if (skel) skel.classList.add('loading');
    setBar(barId, 'buffering');
    return;
  }

  if (player.getPlayerState() === YT_STATE.PLAYING) {
    player.pauseVideo();
    if (wrap) wrap.classList.remove('expanded');
  } else {
    if (skel) skel.classList.add('loading');
    setBar(barId, 'buffering');
    player.unMute();
    player.setVolume(100);
    player.playVideo();
  }
}

function setBar(barId, state) {
  const bar = document.getElementById(barId);
  if (bar) bar.className = 'video-status-bar vsb-' + state;
}

/* ── VIDEO RIDDLE ────────────────────────────────── */
function checkVideoRiddle(btn) {
  const box    = btn.closest('.video-riddle-box');
  const input  = box.querySelector('.vriddle-input');
  const wrong  = box.querySelector('.vriddle-wrong');
  const answer = (box.dataset.answer || '').toLowerCase().replace(/\s/g,'');
  const guess  = input.value.toLowerCase().replace(/\s/g,'');

  if (guess === answer && answer !== '') {
    box.classList.add('vr-unlocked');
  } else {
    wrong.classList.add('show');
    input.value = '';
    input.focus();
    setTimeout(() => wrong.classList.remove('show'), 2000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.vriddle-input').forEach(inp => {
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') checkVideoRiddle(inp.nextElementSibling);
    });
  });
});

/* ── CHAT ────────────────────────────────────────── */
function toggleChat() {
  const box = document.getElementById('chatBox');
  const btn = document.getElementById('chatBtn');
  if (!box) return;
  box.classList.toggle('active');
  btn.textContent = box.classList.contains('active') ? 'CLOSE' : 'MSG';
}

/* ── SHAKE KEYFRAME ──────────────────────────────── */
const _shakeStyle = document.createElement('style');
_shakeStyle.textContent = `
  @keyframes shake {
    0%,100%{ transform:translateX(0); }
    20%    { transform:translateX(-6px); }
    40%    { transform:translateX(6px); }
    60%    { transform:translateX(-4px); }
    80%    { transform:translateX(4px); }
  }
`;
document.head.appendChild(_shakeStyle);
