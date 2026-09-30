/* ================================================================
   CYBERDEV PORTFOLIO — script.js
   Features: Dark/Light theme, dynamic project loader,
   filter system, typed terminal, scroll reveal, active nav
   ================================================================ */

'use strict';

/* ─── Theme ──────────────────────────────────────────────────── */
const html       = document.documentElement;
const themeBtn   = document.getElementById('themeToggle');

(function initTheme() {
  const saved = localStorage.getItem('cyberdev-theme') || 'dark';
  html.setAttribute('data-theme', saved);
  updateThemeBtn(saved);
})();

themeBtn.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('cyberdev-theme', next);
  updateThemeBtn(next);
});

function updateThemeBtn(theme) {
  themeBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  themeBtn.innerHTML = theme === 'dark'
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
}

/* ─── Navbar scroll + active ─────────────────────────────────── */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-menu a');
const DETAIL_SECTION_IDS = ['about', 'experience', 'skills', 'projects', 'certifications', 'contact'];

let currentDetailId = null;

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
  updateActiveNav();
}, { passive: true });

function updateActiveNav() {
  if (document.body.classList.contains('mode-details') && currentDetailId) {
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + currentDetailId);
    });
    return;
  }

  const scrollY = window.scrollY + 120;
  document.querySelectorAll('section[id]').forEach(sec => {
    const top = sec.offsetTop;
    const bot = top + sec.offsetHeight;
    if (scrollY >= top && scrollY < bot) {
      navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + sec.id);
      });
    }
  });
}

/* ─── Sections Main/Detail Views ────────────────────────────── */
const detailNavWrap = document.getElementById('detailNavWrap');
const backToPreview = document.getElementById('backToPreview');
const detailSections = Array.from(document.querySelectorAll('.detail-section'));

function openDetailView(sectionId, updateHash = true) {
  if (!DETAIL_SECTION_IDS.includes(sectionId)) return;

  if (sectionId !== 'projects') hideProjectDetail();

  document.body.classList.remove('mode-home');
  document.body.classList.add('mode-details');
  currentDetailId = sectionId;

  detailSections.forEach(sec => {
    sec.classList.toggle('active-detail', sec.id === sectionId);
  });

  if (detailNavWrap) detailNavWrap.classList.add('visible');

  if (updateHash) {
    history.pushState({ view: 'detail', section: sectionId }, '', `#${sectionId}`);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
  updateActiveNav();
}

function showMainPreviews(updateHash = true) {
  document.body.classList.remove('mode-details');
  document.body.classList.add('mode-home');
  currentDetailId = null;

  detailSections.forEach(sec => sec.classList.remove('active-detail'));
  navLinks.forEach(a => a.classList.remove('active'));

  if (detailNavWrap) detailNavWrap.classList.remove('visible');

  if (updateHash) {
    history.pushState({ view: 'home' }, '', '#hero');
  }

  hideProjectDetail();
}

document.addEventListener('click', e => {
  const detailBtn = e.target.closest('.section-detail-btn');
  if (detailBtn) {
    openDetailView(detailBtn.dataset.sectionTarget);
    return;
  }

  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor) return;

  const target = anchor.getAttribute('href').slice(1);

  if (DETAIL_SECTION_IDS.includes(target)) {
    e.preventDefault();
    openDetailView(target);
  } else if (target === 'hero' || target === 'sectionsHome') {
    if (document.body.classList.contains('mode-details')) {
      showMainPreviews(false);
    }
  }
});

if (backToPreview) {
  backToPreview.addEventListener('click', () => {
    showMainPreviews();
    document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* ─── Mobile hamburger ───────────────────────────────────────── */
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navMenu');

hamburger.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
});

navMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

/* ─── Scroll Reveal ──────────────────────────────────────────── */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ─── Terminal Typing Effect ─────────────────────────────────── */
function runTerminal() {
  const lines  = document.querySelectorAll('[data-typed]');
  let totalDelay = 300;

  lines.forEach(el => {
    const text  = el.dataset.typed;
    const speed = parseInt(el.dataset.speed || '55', 10);
    const pause = parseInt(el.dataset.pause || '300', 10);

    el.textContent = '';

    setTimeout(() => {
      let i = 0;
      const tick = setInterval(() => {
        el.textContent += text[i++];
        if (i >= text.length) clearInterval(tick);
      }, speed);
    }, totalDelay);

    totalDelay += text.length * speed + pause;
  });
}

/* ─── Projects: Load + Render + Filter ──────────────────────── */
const ICONS = {
  Cybersecurity: '🔐',
  Tool: '🛠️',
  Web: '🌐',
  Data: '📊',
  Game: '🎮',
  Other: '⚙️'
};

let allProjects = [];
let activeFilter = 'All';
let activeProject = null;

const filterBar = document.getElementById('filterBar');
const projectsGrid = document.getElementById('projectsGrid');
const projectDetailView = document.getElementById('projectDetailView');
const projectDetailCard = document.getElementById('projectDetailCard');
const projectDetailBackBtn = document.getElementById('projectDetailBackBtn');

async function loadProjects() {
  const grid = projectsGrid;

  try {
    const res = await fetch('projects.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    allProjects = normalizeProjects(raw);

    if (!allProjects.length) {
      throw new Error('projects.json is empty or invalid');
    }

    buildFilters();
    renderProjects(allProjects);
  } catch (err) {
    const isLocalFileMode = window.location.protocol === 'file:';
    const helper = isLocalFileMode
      ? 'Tip: open the project with a local server (for example VS Code Live Server) so projects.json can be loaded.'
      : 'Check projects.json structure and file path.';

    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px 0;">
        <p style="font-family:var(--font-mono);color:var(--accent-red);font-size:0.85rem;">
          // ERROR: Could not load projects.json<br>
          <span style="color:var(--text-muted);font-size:0.78rem;">${escapeHTML(err.message)}</span><br>
          <span style="color:var(--text-muted);font-size:0.76rem;">${escapeHTML(helper)}</span>
        </p>
      </div>`;
    console.error('[Portfolio] Failed to load projects:', err);
  }
}

function normalizeProjects(data) {
  if (!Array.isArray(data)) return [];

  return data
    .filter(item => item && typeof item === 'object')
    .map(item => ({
      title: String(item.title || 'Untitled Project'),
      description: String(item.description || 'No description provided.'),
      technologies: Array.isArray(item.technologies)
        ? item.technologies.map(t => String(t)).filter(Boolean)
        : [],
      link: String(item.link || '#'),
      image: String(item.image || ''),
      type: String(item.type || 'Other')
    }));
}

function buildFilters() {
  const bar   = filterBar;
  const types = ['All', ...new Set(allProjects.map(p => p.type))];

  bar.innerHTML = '';
  types.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (t === 'All' ? ' active' : '');
    btn.textContent = t;
    btn.setAttribute('aria-pressed', t === 'All' ? 'true' : 'false');

    btn.addEventListener('click', () => {
      activeFilter = t;
      bar.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filtered = t === 'All' ? allProjects : allProjects.filter(p => p.type === t);
      hideProjectDetail();
      renderProjects(filtered);
    });

    bar.appendChild(btn);
  });
}

function renderProjects(projects) {
  const grid = projectsGrid;
  grid.innerHTML = '';

  if (!projects.length) {
    grid.innerHTML = `<p style="grid-column:1/-1;font-family:var(--font-mono);color:var(--text-muted);padding:40px 0;">// No projects found for this category.</p>`;
    return;
  }

  projects.forEach((p, i) => {
    const card = createCard(p, i);
    grid.appendChild(card);
    // Re-observe for scroll reveal
    requestAnimationFrame(() => revealObs.observe(card));
  });
}

function createCard(proj, index) {
  const card = document.createElement('article');
  card.className = 'project-card reveal';
  card.style.transitionDelay = `${Math.min(index, 5) * 70}ms`;
  card.setAttribute('role', 'article');
  card.setAttribute('aria-label', proj.title);
  card.tabIndex = 0;

  const icon = ICONS[proj.type] || ICONS['Other'];

  const previewHTML = proj.image
    ? `<img src="${escapeHTML(proj.image)}" alt="${escapeHTML(proj.title)}" loading="lazy">`
    : `<div class="card-icon-fallback" aria-hidden="true">${icon}</div>`;

  const techHTML = (proj.technologies || [])
    .map(t => `<span class="tech-pill">${escapeHTML(t)}</span>`)
    .join('');

  card.innerHTML = `
    <div class="card-preview">
      ${previewHTML}
      <span class="card-type-badge">${escapeHTML(proj.type)}</span>
    </div>
    <div class="card-body">
      <h3 class="card-title">${escapeHTML(proj.title)}</h3>
      <p class="card-desc">${escapeHTML(proj.description)}</p>
      <div class="card-tech">${techHTML}</div>
      <a href="#"
         class="card-link"
         aria-label="View details for ${escapeHTML(proj.title)}"
         onclick="event.stopPropagation()">
        View Project <span class="arrow">→</span>
      </a>
    </div>`;

  const viewDetailsLink = card.querySelector('.card-link');
  viewDetailsLink?.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    showProjectDetail(proj);
  });

  card.addEventListener('click', () => showProjectDetail(proj));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      showProjectDetail(proj);
    }
  });

  return card;
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function showProjectDetail(project) {
  if (!project || !projectDetailView || !projectDetailCard || !projectsGrid || !filterBar) return;

  const icon = ICONS[project.type] || ICONS.Other;
  const mediaHTML = project.image
    ? `<img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.title)}" loading="lazy">`
    : `<div class="project-detail-icon" aria-hidden="true">${icon}</div>`;

  const techHTML = (project.technologies || [])
    .map(t => `<span class="tech-pill">${escapeHTML(t)}</span>`)
    .join('');

  const safeTitle = escapeHTML(project.title || 'Untitled Project');
  const safeType = escapeHTML(project.type || 'Other');
  const safeDescription = escapeHTML(project.description || 'No description provided.');
  const safeLink = escapeHTML(project.link || '#');

  projectDetailCard.innerHTML = `
    <div class="project-detail-media">
      ${mediaHTML}
      <span class="project-detail-type">${safeType}</span>
    </div>
    <div class="project-detail-content">
      <h3 class="project-detail-title">${safeTitle}</h3>
      <p class="project-detail-description">${safeDescription}</p>

      <div class="project-detail-meta">
        <div class="project-detail-meta-item">
          <span class="k">Category</span>
          <span class="v">${safeType}</span>
        </div>
        <div class="project-detail-meta-item">
          <span class="k">Technologies</span>
          <span class="v">${project.technologies?.length || 0} tools</span>
        </div>
      </div>

      <div class="project-detail-tech">${techHTML}</div>
      <a href="${safeLink}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">Open Project ↗</a>
    </div>`;

  activeProject = project;
  document.body.classList.add('project-detail-open');
  projectsGrid.style.display = 'none';
  filterBar.style.display = 'none';
  projectDetailView.hidden = false;
  projectDetailBackBtn?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function hideProjectDetail() {
  activeProject = null;
  document.body.classList.remove('project-detail-open');
  if (!projectDetailView || !projectsGrid || !filterBar) return;
  projectDetailView.hidden = true;
  projectsGrid.style.display = '';
  filterBar.style.display = '';
}

if (projectDetailBackBtn) {
  projectDetailBackBtn.addEventListener('click', () => {
    hideProjectDetail();
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* ─── Copy Email to Clipboard ───────────────────────────────── */
function setupCopyEmail(button) {
  if (!button) return;
  
  button.addEventListener('click', async () => {
    const email = button.dataset.email;
    const originalText = button.textContent;
    
    try {
      await navigator.clipboard.writeText(email);
      button.textContent = '✓ Copied!';
      button.style.borderColor = 'var(--green)';
      button.style.color = 'var(--green)';
      
      setTimeout(() => {
        button.textContent = originalText;
        button.style.borderColor = '';
        button.style.color = '';
      }, 2000);
    } catch (err) {
      button.textContent = '✗ Failed';
      setTimeout(() => {
        button.textContent = originalText;
      }, 2000);
    }
  });
}

// Setup all copy email buttons
const copyEmailBtn = document.getElementById('copyEmailBtn');
if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', async () => {
    const email = copyEmailBtn.dataset.email;
    const valueSpan = copyEmailBtn.querySelector('.ci-value');
    const originalText = valueSpan.textContent;
    
    try {
      await navigator.clipboard.writeText(email);
      valueSpan.textContent = '✓ Copied to clipboard!';
      copyEmailBtn.style.borderColor = 'var(--green)';
      
      setTimeout(() => {
        valueSpan.textContent = originalText;
        copyEmailBtn.style.borderColor = '';
      }, 2000);
    } catch (err) {
      valueSpan.textContent = '✗ Failed to copy';
      setTimeout(() => {
        valueSpan.textContent = originalText;
      }, 2000);
    }
  });
}

// Setup hero email button
document.querySelectorAll('.copy-email-btn').forEach(btn => setupCopyEmail(btn));

/* ─── Browser Back/Forward Navigation ───────────────────────── */
window.addEventListener('popstate', (e) => {
  const hashTarget = window.location.hash.replace('#', '');
  
  if (DETAIL_SECTION_IDS.includes(hashTarget)) {
    openDetailView(hashTarget, false);
  } else {
    showMainPreviews(false);
  }
});

/* ─── Init ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('mode-home');

  const hashTarget = window.location.hash.replace('#', '');
  if (DETAIL_SECTION_IDS.includes(hashTarget)) {
    openDetailView(hashTarget, false);
  } else {
    showMainPreviews(false);
  }

  runTerminal();
  loadProjects();
  updateActiveNav();
});
