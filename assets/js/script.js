'use strict';

/* ==========================================================
   UI SFX SYNTHESIZER (Web Audio API — Zero External Files)
   ========================================================== */
const uiSfx = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'triangle', volume = 0.045, slideTo = null) {
    if (!enabled) return;
    const audioCtx = ensureCtx();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    click() {
      playTone(680, 0.07, 'triangle', 0.045, 920);
    },
    confirm() {
      playTone(540, 0.08, 'sine', 0.05, 880);
    },
    swap() {
      playTone(440, 0.11, 'sawtooth', 0.03, 660);
    }
  };
})();

/* ==========================================================
   DOM READY INITIALIZATION
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initSfxToggle();
  initSidebarToggle();
  initPersonaToggle();
  initHighlightSlider();
  initNavigation();
  initSkillFilters();
  initPortfolioFilters();
  initHoverVideos();
  initGameModal();
  initMusicPlayer();
  initQuotesAndHero();
  initContactForm();
});

/* === SFX TOGGLE === */
function initSfxToggle() {
  const sfxBtn = document.getElementById('sfx-toggle');
  if (!sfxBtn) return;

  sfxBtn.addEventListener('click', () => {
    const next = !uiSfx.isEnabled();
    uiSfx.setEnabled(next);
    sfxBtn.classList.toggle('active', next);
    sfxBtn.setAttribute('aria-pressed', String(next));

    const icon = sfxBtn.querySelector('ion-icon');
    if (icon) {
      icon.setAttribute('name', next ? 'volume-high-outline' : 'volume-mute-outline');
    }
    if (next) uiSfx.confirm();
  });
}

/* === SIDEBAR MOBILE COLLAPSE === */
function initSidebarToggle() {
  const sidebar = document.querySelector('[data-sidebar]');
  const sidebarBtn = document.querySelector('[data-sidebar-btn]');
  if (!sidebar || !sidebarBtn) return;

  sidebarBtn.addEventListener('click', () => {
    uiSfx.click();
    sidebar.classList.toggle('active');
    const span = sidebarBtn.querySelector('span');
    if (span) {
      span.textContent = sidebar.classList.contains('active')
        ? 'Hide Character Intel'
        : 'Show Character Intel';
    }
  });
}

/* === PERSONA SWITCHER (Rayhan Shidqi <-> Riuto Takato) === */
function initPersonaToggle() {
  const card = document.getElementById('profileCard');
  const img = document.getElementById('profilePic');
  const nameEl = document.getElementById('profileName');
  const descEl = document.getElementById('profileDesc');
  const badgeEl = document.getElementById('personaBadge');
  const codeEl = document.getElementById('persona-code');

  if (!card || !img || !nameEl || !descEl) return;

  let isRiuto = false;
  let isAnimating = false;

  function togglePersona(playSound = false) {
    if (isAnimating) return;
    isAnimating = true;
    card.classList.add('is-switching');
    if (playSound) uiSfx.swap();

    setTimeout(() => {
      isRiuto = !isRiuto;
      if (isRiuto) {
        img.src = './assets/images/nepgear.jpg';
        img.alt = 'Riuto Takato Gamer Avatar';
        nameEl.textContent = 'Riuto Takato';
        descEl.textContent = 'Gamer';
        if (badgeEl) badgeEl.textContent = 'LV.99 JRPG';
        if (codeEl) codeEl.textContent = 'ID // RIUTO-02';
      } else {
        img.src = './assets/images/my-avatar.jpeg';
        img.alt = 'Rayhan Muammar Shidqi Profile Picture';
        nameEl.textContent = 'Rayhan Shidqi';
        descEl.textContent = 'Game Developer';
        if (badgeEl) badgeEl.textContent = 'LV.26 DEV';
        if (codeEl) codeEl.textContent = 'ID // DEV-01';
      }

      card.classList.remove('is-switching');
      isAnimating = false;
    }, 150);
  }

  card.addEventListener('mouseenter', () => togglePersona(false));
  card.addEventListener('click', () => togglePersona(true));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      togglePersona(true);
    }
  });
}

/* === SIDEBAR FEATURED BUILD CAROUSEL === */
function initHighlightSlider() {
  const track = document.querySelector('.slider-track');
  const slides = document.querySelectorAll('.slide-item');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  const counterEl = document.getElementById('slide-counter');
  const sliderContainer = document.querySelector('.sidebar-slider');

  if (!track || slides.length === 0 || !prevBtn || !nextBtn) return;

  let currentIndex = 0;

  function updateSlider() {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    if (counterEl) {
      counterEl.textContent = `0${currentIndex + 1} / 0${slides.length}`;
    }
  }

  function goPrev() {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlider();
  }

  function goNext() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlider();
  }

  prevBtn.addEventListener('click', () => {
    uiSfx.click();
    goPrev();
  });

  nextBtn.addEventListener('click', () => {
    uiSfx.click();
    goNext();
  });

  let autoplay = setInterval(goNext, 5000);

  if (sliderContainer) {
    sliderContainer.addEventListener('mouseenter', () => clearInterval(autoplay));
    sliderContainer.addEventListener('mouseleave', () => {
      clearInterval(autoplay);
      autoplay = setInterval(goNext, 5000);
    });
  }

  slides.forEach((slide) => {
    slide.addEventListener('click', () => {
      navigateToPage('portfolio');
    });
  });

  updateSlider();
}

/* === PAGE NAVIGATION & SKILL BAR TRIGGER === */
let navigateToPage = () => {};

function initNavigation() {
  const navLinks = document.querySelectorAll('[data-nav-link]');
  const pages = document.querySelectorAll('[data-page]');

  function animateSkillBars() {
    const fills = document.querySelectorAll('.skill-progress-fill');
    fills.forEach((fill) => {
      const target = fill.getAttribute('data-width') || '0';
      fill.style.width = '0%';
      requestAnimationFrame(() => {
        setTimeout(() => {
          fill.style.width = `${target}%`;
        }, 80);
      });
    });
  }

  navigateToPage = function (pageName) {
    const targetName = String(pageName).toLowerCase();

    pages.forEach((page) => {
      page.classList.toggle('active', page.dataset.page === targetName);
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.navLink === targetName);
    });

    if (targetName === 'skill') {
      animateSkillBars();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      uiSfx.click();
      navigateToPage(link.dataset.navLink);
    });
  });

  document.getElementById('go-to-contact')?.addEventListener('click', () => {
    uiSfx.confirm();
    navigateToPage('contact');
  });

  document.getElementById('go-to-portfolio')?.addEventListener('click', () => {
    uiSfx.confirm();
    navigateToPage('portfolio');
  });
}

/* === TECHNICAL SKILL CATEGORY FILTERING === */
function initSkillFilters() {
  const pills = document.querySelectorAll('[data-skill-filter]');
  const items = document.querySelectorAll('#technical-skills-list .skills-item');

  if (!pills.length || !items.length) return;

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      uiSfx.click();
      const cat = pill.dataset.skillFilter;

      pills.forEach((btn) => btn.classList.toggle('active', btn === pill));

      items.forEach((item) => {
        const match = cat === 'all' || item.dataset.skillCat === cat;
        item.classList.toggle('is-hidden', !match);
      });
    });
  });
}

/* === PORTFOLIO ENGINE FILTERING === */
function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('[data-filter-btn]');
  const filterItems = document.querySelectorAll('[data-filter-item]');
  const selectBox = document.querySelector('[data-select]');
  const selectValue = document.querySelector('[data-select-value]');
  const selectItems = document.querySelectorAll('[data-select-item]');

  function applyFilter(category) {
    filterItems.forEach((item) => {
      const match = category === 'all' || item.dataset.category === category;
      item.classList.toggle('active', match);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      uiSfx.click();
      const cat = btn.dataset.filterBtn;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      if (selectValue) selectValue.textContent = btn.textContent;
      applyFilter(cat);
    });
  });

  if (selectBox) {
    selectBox.addEventListener('click', () => {
      uiSfx.click();
      selectBox.classList.toggle('active');
    });
  }

  selectItems.forEach((item) => {
    item.addEventListener('click', () => {
      uiSfx.click();
      const cat = item.dataset.selectItem;
      if (selectValue) selectValue.textContent = item.textContent;
      selectBox?.classList.remove('active');
      filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.filterBtn === cat));
      applyFilter(cat);
    });
  });
}

/* === GAME CARD HOVER VIDEO PREVIEW === */
function initHoverVideos() {
  const projectItems = document.querySelectorAll('.project-item');

  projectItems.forEach((item) => {
    const video = item.querySelector('.hover-video');
    if (!video) return;

    item.addEventListener('mouseenter', () => {
      video.muted = true;
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => item.classList.add('is-playing'))
          .catch(() => {});
      }
    });

    item.addEventListener('mouseleave', () => {
      item.classList.remove('is-playing');
      video.pause();
      video.currentTime = 0;
    });
  });
}

/* === GAME INSPECTOR MODAL === */
function initGameModal() {
  const modal = document.getElementById('game-modal');
  const closeBtn = document.getElementById('close-game-modal');
  const titleEl = document.getElementById('modal-game-title');
  const engineEl = document.getElementById('modal-game-engine');
  const platformEl = document.getElementById('modal-game-platform');
  const videoEl = document.getElementById('modal-game-video');
  const imgEl = document.getElementById('modal-game-img');
  const linkEl = document.getElementById('modal-game-link');

  if (!modal) return;

  function openModal(item) {
    uiSfx.confirm();
    const { title, engine, platform, img, video, url } = item.dataset;

    titleEl.textContent = title || 'Game Project';
    engineEl.textContent = engine || 'Game Engine';
    platformEl.textContent = platform || 'BUILD';

    if (video) {
      imgEl.hidden = true;
      videoEl.hidden = false;
      videoEl.src = video;
      videoEl.currentTime = 0;
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.hidden = true;
      imgEl.src = img || '';
      imgEl.alt = title || 'Game Preview';
      imgEl.hidden = false;
    }

    if (url && url !== '#') {
      linkEl.href = url;
      linkEl.style.display = 'inline-flex';
    } else {
      linkEl.style.display = 'none';
    }

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    videoEl.pause();
    videoEl.removeAttribute('src');
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.project-item').forEach((item) => {
    const thumb = item.querySelector('.project-img');
    const inspectBtn = item.querySelector('.inspect-btn');

    thumb?.addEventListener('click', () => openModal(item));
    inspectBtn?.addEventListener('click', () => openModal(item));
  });

  closeBtn?.addEventListener('click', () => {
    uiSfx.click();
    closeModal();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

/* === ORIGINAL OST SOUND TEST PLAYER === */
function initMusicPlayer() {
  const playlist = [
    { src: './assets/music/lagu1.mp3', title: 'Track 01 — Original BGM' },
    { src: './assets/music/lagu2.mp3', title: 'Track 02 — Original BGM' },
    { src: './assets/music/lagu3.mp3', title: 'Track 03 — Original BGM' }
  ];

  const bgMusic = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-btn');
  const musicHint = document.getElementById('music-hint');
  const trackTitleEl = document.getElementById('track-title');
  const visualizer = document.getElementById('audio-visualizer');
  const prevTrackBtn = document.getElementById('prev-track-btn');
  const nextTrackBtn = document.getElementById('next-track-btn');
  const trackPills = document.querySelectorAll('.track-pill');

  // Topbar mini controls
  const hudBgmMini = document.getElementById('hud-bgm-mini');
  const hudToggleBtn = document.getElementById('hud-music-toggle');
  const hudNextBtn = document.getElementById('hud-music-next');
  const hudBgmLabel = document.getElementById('hud-bgm-label');

  if (!bgMusic || !musicBtn) return;

  let currentTrack = 0;
  let isPlaying = false;

  bgMusic.src = playlist[currentTrack].src;
  bgMusic.volume = 0.7;

  function syncUI() {
    if (trackTitleEl) trackTitleEl.textContent = playlist[currentTrack].title;
    trackPills.forEach((pill, i) => pill.classList.toggle('active', i === currentTrack));

    if (isPlaying) {
      musicBtn.innerHTML = '<ion-icon name="pause-circle-outline"></ion-icon>';
      musicBtn.classList.add('music-playing');
      visualizer?.classList.add('playing');
      if (musicHint) musicHint.textContent = 'Enjoy the music!, I made it myself!';
      if (hudToggleBtn) hudToggleBtn.innerHTML = '<ion-icon name="pause-outline"></ion-icon>';
      if (hudBgmLabel) hudBgmLabel.textContent = `OST: 0${currentTrack + 1}`;
      hudBgmMini?.classList.add('is-playing');
    } else {
      musicBtn.innerHTML = '<ion-icon name="musical-notes-outline"></ion-icon>';
      musicBtn.classList.remove('music-playing');
      visualizer?.classList.remove('playing');
      if (musicHint) musicHint.textContent = 'click the music button to play music!';
      if (hudToggleBtn) hudToggleBtn.innerHTML = '<ion-icon name="musical-notes-outline"></ion-icon>';
      if (hudBgmLabel) hudBgmLabel.textContent = 'OST: OFF';
      hudBgmMini?.classList.remove('is-playing');
    }
  }

  function playCurrent() {
    bgMusic.play().then(() => {
      isPlaying = true;
      syncUI();
    }).catch(() => {});
  }

  function togglePlay() {
    if (!isPlaying) {
      playCurrent();
    } else {
      bgMusic.pause();
      isPlaying = false;
      syncUI();
    }
  }

  function loadTrack(index, autoPlay = true) {
    currentTrack = (index + playlist.length) % playlist.length;
    bgMusic.src = playlist[currentTrack].src;
    if (autoPlay) {
      playCurrent();
    } else {
      syncUI();
    }
  }

  musicBtn.addEventListener('click', togglePlay);
  hudToggleBtn?.addEventListener('click', togglePlay);

  prevTrackBtn?.addEventListener('click', () => {
    uiSfx.click();
    loadTrack(currentTrack - 1, isPlaying);
  });

  nextTrackBtn?.addEventListener('click', () => {
    uiSfx.click();
    loadTrack(currentTrack + 1, isPlaying);
  });

  hudNextBtn?.addEventListener('click', () => {
    uiSfx.click();
    loadTrack(currentTrack + 1, true);
  });

  trackPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      uiSfx.click();
      const idx = Number(pill.dataset.track || 0);
      loadTrack(idx, true);
    });
  });

  bgMusic.addEventListener('ended', () => {
    loadTrack(currentTrack + 1, true);
  });

  syncUI();
}

/* === HERO TYPEWRITER & DEV QUOTES === */
function initQuotesAndHero() {
  // Hero Typewriter
  const heroTarget = document.getElementById('hero-typewriter');
  if (heroTarget) {
    const heroText = 'Hi, I’m Rayhan Muammar Shidqi!';
    let i = 0;
    function typeHero() {
      if (i < heroText.length) {
        heroTarget.textContent += heroText.charAt(i++);
        setTimeout(typeHero, 60);
      }
    }
    typeHero();
  }

  // Hideo Kojima Typewriter
  const kojimaQuotes = [
    '"Games are not just a pastime. They are a way of telling stories."',
    '"I don\'t want to just create games. I want to create experiences."'
  ];
  const typewriterEl = document.getElementById('typewriter');
  let kojimaIndex = 0;

  function typeKojimaQuote() {
    if (!typewriterEl) return;
    typewriterEl.textContent = '';
    let charIndex = 0;
    const currentText = kojimaQuotes[kojimaIndex];

    function typeChar() {
      if (charIndex < currentText.length) {
        typewriterEl.textContent += currentText.charAt(charIndex++);
        setTimeout(typeChar, 42);
      } else {
        setTimeout(() => {
          kojimaIndex = (kojimaIndex + 1) % kojimaQuotes.length;
          typeKojimaQuote();
        }, 2600);
      }
    }
    typeChar();
  }
  typeKojimaQuote();

  // Josef Fares Fade Quotes
  const faresQuotes = [
    '"Game is made by someone that its life was spent to create and make."',
    '"If you want something unique, you have to take risks."'
  ];
  const fadeQuoteEl = document.getElementById('fade-quote');
  let faresIndex = 0;

  function showFaresQuote() {
    if (!fadeQuoteEl) return;
    fadeQuoteEl.textContent = faresQuotes[faresIndex];
    fadeQuoteEl.style.opacity = '1';

    setTimeout(() => {
      fadeQuoteEl.style.opacity = '0';
      setTimeout(() => {
        faresIndex = (faresIndex + 1) % faresQuotes.length;
        showFaresQuote();
      }, 650);
    }, 3400);
  }
  showFaresQuote();
}

/* === CONTACT FORM & COPY EMAIL === */
function initContactForm() {
  const form = document.querySelector('[data-form]');
  const formInputs = document.querySelectorAll('[data-form-input]');
  const formBtn = document.querySelector('[data-form-btn]');

  if (form && formBtn) {
    formInputs.forEach((input) => {
      input.addEventListener('input', () => {
        formBtn.disabled = !form.checkValidity();
      });
    });
  }

  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      uiSfx.confirm();
      navigator.clipboard?.writeText('rayhanshidqi07@gmail.com').then(() => {
        const span = copyBtn.querySelector('span');
        if (span) {
          span.textContent = 'Copied!';
          setTimeout(() => {
            span.textContent = 'Copy Email';
          }, 1800);
        }
      }).catch(() => {});
    });
  }
}
