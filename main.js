import { PORTFOLIO_CONFIG } from './portfolioData.js';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCustomCursor();
  initHeroCanvas();
  renderHeroStats();
  renderPortfolioGrid();
  renderServices();
  renderThumbnailShowcase();
  renderTools();
  initVideoModal();
  initThumbnailPromptToast();
  initContactForm();
  initScrollAnimations();
});

/* ====================================================================
   1. NAVBAR & NAVIGATION
   ==================================================================== */
function initNavbar() {
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.mobile-nav-toggle');
  const navLinksContainer = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  });

  navToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    navLinksContainer?.classList.toggle('open');
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinksContainer?.classList.remove('open');
    });
  });

  // Close mobile drawer on outside click
  document.addEventListener('click', (e) => {
    if (navLinksContainer?.classList.contains('open') && !e.target.closest('.nav-links') && !e.target.closest('.mobile-nav-toggle')) {
      navLinksContainer.classList.remove('open');
    }
  });
}

/* ====================================================================
   2. CUSTOM INTERACTIVE CURSOR
   ==================================================================== */
function initCustomCursor() {
  const cursor = document.querySelector('.custom-cursor');
  const cursorDot = document.querySelector('.custom-cursor-dot');
  if (!cursor || !cursorDot) return;

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.2;
    cursorY += (mouseY - cursorY) * 0.2;
    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  const interactiveSelector = 'a, button, .video-card, .service-card, .thumbnail-card, .tab-btn, input, select, textarea';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.add('cursor-hover');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.remove('cursor-hover');
    }
  });
}

/* ====================================================================
   3. HERO CANVAS BACKGROUND
   ==================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    draw();
  }
  window.addEventListener('resize', resize);

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // Subtle dark monochrome studio grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    const gridSize = 70;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
  }

  resize();
}

/* ====================================================================
   4. RENDER HERO STATS
   ==================================================================== */
function renderHeroStats() {
  const container = document.getElementById('heroStatsGrid');
  if (!container) return;

  container.innerHTML = PORTFOLIO_CONFIG.heroStats.map(stat => `
    <div class="stat-item">
      <div class="stat-number">${stat.number}</div>
      <div class="stat-label">${stat.label}</div>
    </div>
  `).join('');
}

/* ====================================================================
   5. RENDER PORTFOLIO & FILTERING (18 CARDS)
   ==================================================================== */
let currentCategory = 'all';

function renderPortfolioGrid() {
  const grid = document.getElementById('portfolioGrid');
  if (!grid) return;

  const items = currentCategory === 'all' 
    ? PORTFOLIO_CONFIG.portfolioItems 
    : PORTFOLIO_CONFIG.portfolioItems.filter(item => item.category === currentCategory);

  grid.innerHTML = items.map(item => `
    <!-- PORTFOLIO ITEM: ${item.id} -->
    <div class="video-card fade-in-up" data-id="${item.id}" data-category="${item.category}">
      <div class="card-thumbnail-wrapper">
        <div class="card-thumbnail-bg" style="background: ${item.bgGradient};"></div>
        
        ${item.posterSrc ? `<img src="${item.posterSrc}" alt="${item.title}" class="card-media-element" />` : ''}

        <!-- Reserved Slot Overlay -->
        <div class="card-reserved-overlay">
          <div class="card-play-btn" data-video-trigger="${item.id}">
            <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </div>
          <div class="reserved-badge">
            ${item.badge}
          </div>
        </div>

        <div class="card-duration-badge">${item.duration}</div>
        <div class="card-category-badge">${item.categoryLabel}</div>
      </div>

      <div class="card-body">
        <h3 class="card-title">${item.title}</h3>
        <p class="card-description">${item.description}</p>
        <div class="card-footer">
          <span>CLIENT: ${item.client.toUpperCase()}</span>
          <span class="card-tag">#${item.tag}</span>
        </div>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('[data-video-trigger]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-video-trigger');
      openVideoModal(id);
    });
  });

  document.querySelectorAll('.video-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-id');
      openVideoModal(id);
    });
  });

  initScrollAnimations();
}

// Tab Filter Buttons
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.getAttribute('data-filter') || 'all';
    renderPortfolioGrid();
  });
});

/* ====================================================================
   6. RENDER SERVICES
   ==================================================================== */
function renderServices() {
  const container = document.getElementById('servicesGrid');
  if (!container) return;

  container.innerHTML = PORTFOLIO_CONFIG.services.map(svc => `
    <div class="service-card ${svc.isFlagship ? 'flagship' : ''} fade-in-up">
      <div class="service-header">
        <div class="service-number">${svc.number}</div>
        <span class="service-badge">${svc.badge}</span>
      </div>
      <h3 class="service-title">${svc.title}</h3>
      <div class="service-subtitle">${svc.subtitle}</div>
      <p class="service-desc">${svc.description}</p>
      
      <ul class="service-features-list">
        ${svc.features.map(f => `
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            ${f}
          </li>
        `).join('')}
      </ul>
    </div>
  `).join('');
}

/* ====================================================================
   7. RENDER THUMBNAIL SHOWCASE
   ==================================================================== */
function renderThumbnailShowcase() {
  const container = document.getElementById('thumbnailGrid');
  if (!container) return;

  container.innerHTML = PORTFOLIO_CONFIG.thumbnailItems.map(thumb => `
    <div class="thumbnail-card fade-in-up">
      <div class="thumb-image-holder" style="background: ${thumb.bgGradient};">
        ${thumb.imageSrc ? `<img src="${thumb.imageSrc}" alt="${thumb.title}" />` : `
          <div class="thumb-placeholder-overlay">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            <div style="font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700; color: var(--text-secondary); letter-spacing: 0.08em;">THUMBNAIL SAMPLE SLOT</div>
          </div>
        `}
      </div>
      <div class="thumb-card-body">
        <div class="thumb-title">${thumb.title}</div>
        <div class="thumb-style-tag">${thumb.styleTag}</div>
      </div>
    </div>
  `).join('');
}

/* ====================================================================
   8. RENDER TOOLS
   ==================================================================== */
function renderTools() {
  const container = document.getElementById('toolsGrid');
  if (!container) return;

  container.innerHTML = PORTFOLIO_CONFIG.about.tools.map(tool => `
    <div class="tool-badge-card">
      <div class="tool-icon-pill">${tool.icon}</div>
      <div class="tool-info">
        <div class="tool-name">${tool.name}</div>
        <div class="tool-desc">${tool.desc}</div>
      </div>
    </div>
  `).join('');
}

/* ====================================================================
   9. VIDEO LIGHTBOX MODAL
   ==================================================================== */
function initVideoModal() {
  const modal = document.getElementById('videoModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  if (!modal || !closeBtn) return;

  closeBtn.addEventListener('click', closeVideoModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeVideoModal();
  });

  // ESC Key Listener
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeVideoModal();
    }
  });
}

function openVideoModal(itemId) {
  const item = PORTFOLIO_CONFIG.portfolioItems.find(i => i.id === itemId);
  if (!item) return;

  const modal = document.getElementById('videoModal');
  const videoBox = document.getElementById('modalVideoBox');
  const title = document.getElementById('modalTitle');
  const desc = document.getElementById('modalDesc');
  const meta = document.getElementById('modalMeta');

  if (!modal || !videoBox || !title || !desc || !meta) return;

  title.textContent = item.title;
  desc.textContent = item.description;
  meta.innerHTML = `
    <span class="reserved-badge" style="background: rgba(200, 180, 138, 0.1); color: var(--accent); border-color: var(--border-accent);">${item.categoryLabel}</span>
    <span style="color: var(--text-muted); font-family: var(--font-mono); font-size: 0.8rem;">CLIENT: ${item.client.toUpperCase()} | DURATION: ${item.duration}</span>
  `;

  if (item.videoSrc) {
    videoBox.innerHTML = `<video src="${item.videoSrc}" controls autoplay style="width:100%; height:100%; object-fit:contain;"></video>`;
  } else if (item.embedIframe) {
    videoBox.innerHTML = item.embedIframe;
  } else {
    videoBox.innerHTML = `
      <div style="width:100%; height:100%; background: ${item.bgGradient}; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:2rem; text-align:center;">
        <div style="width:58px; height:58px; border-radius:50%; background:rgba(200, 180, 138, 0.15); border:1px solid var(--border-accent); display:flex; align-items:center; justify-content:center; color:var(--accent); margin-bottom:1rem;">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </div>
        <div style="font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.5rem;">Sample Edit Slot Preview</div>
        <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 440px; margin-bottom: 1.5rem;">
          Reserved slot for ${item.categoryLabel}. To feature your video, set <code>videoSrc</code> or <code>embedIframe</code> in <code>portfolioData.js</code>.
        </p>
        <a href="#contact" onclick="closeVideoModal()" class="btn-primary" style="font-size: 0.8rem; padding: 0.6rem 1.2rem;">Inquire About This Edit Style</a>
      </div>
    `;
  }

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

window.closeVideoModal = function() {
  const modal = document.getElementById('videoModal');
  const videoBox = document.getElementById('modalVideoBox');
  if (modal) modal.classList.remove('active');
  if (videoBox) videoBox.innerHTML = '';
  document.body.style.overflow = '';
};

/* ====================================================================
   10. THUMBNAIL PROMPT TOAST
   ==================================================================== */
function initThumbnailPromptToast() {
  const toast = document.getElementById('thumbnailPromptToast');
  const showBtn = document.getElementById('toastShowBtn');
  const dismissBtn = document.getElementById('toastDismissBtn');
  const showcaseSection = document.getElementById('thumbnailShowcaseSection');
  const navTrigger = document.getElementById('revealThumbnailsNavBtn');

  if (!toast || !showBtn || !dismissBtn) return;

  let isDismissed = false;
  try {
    isDismissed = sessionStorage.getItem('thumbnailPromptDismissed');
  } catch (e) {
    // SessionStorage restricted
  }

  if (!isDismissed) {
    setTimeout(() => {
      toast.classList.add('visible');
    }, 4000);
  }

  showBtn.addEventListener('click', () => {
    toast.classList.remove('visible');
    if (showcaseSection) {
      showcaseSection.classList.add('revealed');
      showcaseSection.scrollIntoView({ behavior: 'smooth' });
    }
  });

  dismissBtn.addEventListener('click', () => {
    toast.classList.remove('visible');
    try {
      sessionStorage.setItem('thumbnailPromptDismissed', 'true');
    } catch (e) {}
  });

  navTrigger?.addEventListener('click', (e) => {
    e.preventDefault();
    if (showcaseSection) {
      showcaseSection.classList.add('revealed');
      showcaseSection.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

/* ====================================================================
   11. CONTACT FORM & COPY TO CLIPBOARD
   ==================================================================== */
function initContactForm() {
  const copyBtn = document.getElementById('copyEmailBtn');

  copyBtn?.addEventListener('click', () => {
    const email = PORTFOLIO_CONFIG.profile.email;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(() => {
        showToastBanner('Email copied to clipboard');
      }).catch(() => {
        fallbackCopyTextToClipboard(email);
      });
    } else {
      fallbackCopyTextToClipboard(email);
    }
  });

  const form = document.getElementById('contactForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.innerHTML = 'SENDING...';

    setTimeout(() => {
      showToastBanner('Inquiry received! Chirag will respond shortly.');
      form.reset();
      if (btn) btn.innerHTML = '<span>SEND PROJECT INQUIRY</span> <span>➔</span>';
    }, 1000);
  });
}

function fallbackCopyTextToClipboard(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.top = "0";
  textArea.style.left = "0";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    showToastBanner('Email copied to clipboard');
  } catch (err) {
    showToastBanner('Email: ' + text);
  }
  document.body.removeChild(textArea);
}

function showToastBanner(msg) {
  const banner = document.getElementById('toastBanner');
  if (!banner) return;
  banner.textContent = msg;
  banner.classList.add('show');
  setTimeout(() => {
    banner.classList.remove('show');
  }, 3500);
}

/* ====================================================================
   12. SCROLL REVEAL ANIMATIONS
   ==================================================================== */
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));
}
