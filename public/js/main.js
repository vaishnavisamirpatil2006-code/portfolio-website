'use strict';

const API = ''; // Same origin — empty string works

/* ══════════════════════════════════════════
   LOADER
══════════════════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 600);
});

/* ══════════════════════════════════════════
   CUSTOM CURSOR
══════════════════════════════════════════ */
const cursor         = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

document.addEventListener('mousemove', (e) => {
  cursor.style.left         = e.clientX + 'px';
  cursor.style.top          = e.clientY + 'px';
  cursorFollower.style.left = e.clientX + 'px';
  cursorFollower.style.top  = e.clientY + 'px';
});

document.querySelectorAll('a, button, input, textarea').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.classList.add('hover');
    cursorFollower.classList.add('hover');
  });
  el.addEventListener('mouseleave', () => {
    cursor.classList.remove('hover');
    cursorFollower.classList.remove('hover');
  });
});

/* ══════════════════════════════════════════
   THEME TOGGLE
══════════════════════════════════════════ */
const themeToggle = document.getElementById('themeToggle');
const savedTheme  = localStorage.getItem('theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
themeToggle.querySelector('i').className =
  savedTheme === 'light' ? 'fas fa-sun' : 'fas fa-moon';

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  themeToggle.querySelector('i').className =
    next === 'light' ? 'fas fa-sun' : 'fas fa-moon';
  showToast(`Switched to ${next} mode`);
});

/* ══════════════════════════════════════════
   HAMBURGER
══════════════════════════════════════════ */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

/* ══════════════════════════════════════════
   ACTIVE NAV ON SCROLL
══════════════════════════════════════════ */
const sections = document.querySelectorAll('section[id]');

const observeNav = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => observeNav.observe(s));

/* ══════════════════════════════════════════
   BACK TO TOP
══════════════════════════════════════════ */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 400);
});
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ══════════════════════════════════════════
   TYPEWRITER
══════════════════════════════════════════ */
const phrases = [
  'Full Stack Developer',
  'UI/UX Enthusiast',
  'Open Source Contributor',
  'Problem Solver',
];
let phraseIndex = 0, charIndex = 0, deleting = false;
const tw = document.getElementById('typewriter');

function typeWrite() {
  const phrase = phrases[phraseIndex];
  tw.textContent = deleting
    ? phrase.substring(0, charIndex--)
    : phrase.substring(0, charIndex++);

  let delay = deleting ? 60 : 100;

  if (!deleting && charIndex === phrase.length + 1) {
    delay = 1800; deleting = true;
  } else if (deleting && charIndex === 0) {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    delay = 400;
  }
  setTimeout(typeWrite, delay);
}
typeWrite();

/* ══════════════════════════════════════════
   REVEAL ANIMATIONS
══════════════════════════════════════════ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

function addReveal(el) {
  el.classList.add('reveal');
  revealObserver.observe(el);
}

/* ══════════════════════════════════════════
   COUNTER ANIMATION
══════════════════════════════════════════ */
function animateCounter(el, target, duration = 1500) {
  const start = performance.now();
  const tick = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target);
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  };
  requestAnimationFrame(tick);
}

/* ══════════════════════════════════════════
   STATS
══════════════════════════════════════════ */
async function loadStats() {
  try {
    const res  = await fetch('/api/stats');
    const json = await res.json();
    if (!json.success) return;
    const { projects, messages } = json.data;
    document.getElementById('statProjects').dataset.target  = projects;
    document.getElementById('statMessages').dataset.target  = messages;
  } catch (_) { /* fail silently */ }

  const statsSection = document.getElementById('stats');
  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      document.querySelectorAll('.stat-number').forEach(el => {
        animateCounter(el, parseInt(el.dataset.target) || 0);
      });
      statsObserver.disconnect();
    }
  }, { threshold: 0.4 });
  statsObserver.observe(statsSection);
}

/* ══════════════════════════════════════════
   SKILLS
══════════════════════════════════════════ */
let allSkills = [];

async function loadSkills() {
  const grid = document.getElementById('skillsGrid');
  try {
    const res  = await fetch('/api/skills');
    const json = await res.json();
    if (!json.success) throw new Error();
    allSkills = json.data;
    renderSkills('all');
  } catch (_) {
    grid.innerHTML = '<p style="color:var(--text-muted);text-align:center">Could not load skills.</p>';
  }
}

function renderSkills(filter) {
  const grid = document.getElementById('skillsGrid');
  const list = filter === 'all' ? allSkills : allSkills.filter(s => s.category === filter);

  grid.innerHTML = list.map(skill => `
    <div class="skill-card" data-category="${skill.category}">
      <div class="skill-header">
        <div class="skill-name">
          <i class="${skill.icon || 'fas fa-code'}"></i>
          <span>${skill.name}</span>
        </div>
        <span class="skill-level">${skill.level}%</span>
      </div>
      <div class="skill-bar">
        <div class="skill-progress" data-width="${skill.level}"></div>
      </div>
      <span class="skill-category-badge cat-${skill.category}">${skill.category}</span>
    </div>
  `).join('');

  // Animate bars
  setTimeout(() => {
    grid.querySelectorAll('.skill-progress').forEach(bar => {
      bar.style.width = bar.dataset.width + '%';
    });
  }, 100);

  grid.querySelectorAll('.skill-card').forEach(addReveal);
}

document.querySelectorAll('.skills-filter .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.skills-filter .filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderSkills(btn.dataset.filter);
  });
});

/* ══════════════════════════════════════════
   PROJECTS
══════════════════════════════════════════ */
let allProjects = [];

async function loadProjects() {
  const grid = document.getElementById('projectsGrid');
  try {
    const res  = await fetch('/api/projects');
    const json = await res.json();
    if (!json.success) throw new Error();
    allProjects = json.data;
    renderProjects('all');
  } catch (_) {
    grid.innerHTML = '<p style="color:var(--text-muted);text-align:center">Could not load projects.</p>';
  }
}

function renderProjects(filter) {
  const grid = document.getElementById('projectsGrid');
  const list = filter === 'featured'
    ? allProjects.filter(p => p.featured)
    : allProjects;

  if (list.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;grid-column:1/-1">No projects found.</p>';
    return;
  }

  grid.innerHTML = list.map(p => `
    <div class="project-card">
      <div class="project-img-wrap">
        <img src="${p.image || '[images.unsplash.com](https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600)'}"
             alt="${p.title}" loading="lazy" />
        <div class="project-overlay">
          <a href="${p.github || '#'}" target="_blank" title="GitHub">
            <i class="fab fa-github"></i>
          </a>
          <a href="${p.live || '#'}" target="_blank" title="Live Demo">
            <i class="fas fa-external-link-alt"></i>
          </a>
        </div>
      </div>
      <div class="project-body">
        ${p.featured ? '<span class="project-featured-badge">⭐ Featured</span>' : ''}
        <h3 class="project-title">${p.title}</h3>
        <p class="project-desc">${p.description}</p>
        <div class="project-tech">
          ${p.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.project-card').forEach(addReveal);
}

document.querySelectorAll('.projects-filter .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.projects-filter .filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProjects(btn.dataset.filter);
  });
});

/* ══════════════════════════════════════════
   CONTACT FORM
══════════════════════════════════════════ */
const contactForm = document.getElementById('contactForm');
const formStatus  = document.getElementById('formStatus');
const submitBtn   = document.getElementById('submitBtn');

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    name:    contactForm.name.value.trim(),
    email:   contactForm.email.value.trim(),
    subject: contactForm.subject.value.trim(),
    message: contactForm.message.value.trim(),
  };

  if (!data.name || !data.email || !data.subject || !data.message) {
    showStatus('Please fill in all fields.', 'error');
    return;
  }

  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  submitBtn.disabled = true;
  formStatus.className = 'form-status';

  try {
    const res  = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();

    if (json.success) {
      showStatus('✅ Message sent! I\'ll reply within 24 hours.', 'success');
      contactForm.reset();
      showToast('Message sent successfully!');
    } else {
      showStatus('❌ ' + (json.message || 'Something went wrong.'), 'error');
    }
  } catch (_) {
    showStatus('❌ Network error. Please try again.', 'error');
  } finally {
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> <span>Send Message</span>';
    submitBtn.disabled = false;
  }
});

function showStatus(msg, type) {
  formStatus.textContent = msg;
  formStatus.className   = `form-status ${type}`;
}

/* ══════════════════════════════════════════
   TOAST
══════════════════════════════════════════ */
function showToast(msg, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ══════════════════════════════════════════
   INIT
══════════════════════════════════════════ */
loadStats();
loadSkills();
loadProjects();

// Reveal static elements
document.querySelectorAll(
  '.about-content, .about-image-wrap, .contact-info, .contact-form, .stat-card'
).forEach(addReveal);
