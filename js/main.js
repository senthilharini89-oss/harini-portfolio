/**
 * Harini Sri S - Portfolio Interactive Engine
 * High-performance vanilla JS animations & recruiter interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initTypewriter();
  initScrollSpy();
  initSkillFilters();
  initStatsCounter();
  initModals();
  initClipboardHandlers();
  initContactForm();
  initMobileMenu();
  initBackToTop();
});

/* ==========================================================================
   1. Interactive Constellation Canvas in Hero
   ========================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  const particleCount = window.innerWidth < 768 ? 40 : 80;
  const maxDistance = 140;

  const mouse = {
    x: null,
    y: null,
    radius: 150
  };

  function resize() {
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.radius = Math.random() * 2 + 1;
      this.color = Math.random() > 0.4 ? '#6366f1' : '#06b6d4';
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Mouse repel effect
      if (mouse.x != null && mouse.y != null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius) {
          const angle = Math.atan2(dy, dx);
          const force = (mouse.radius - dist) / mouse.radius;
          this.x += Math.cos(angle) * force * 2;
          this.y += Math.sin(angle) * force * 2;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.hypot(dx, dy);

        if (distance < maxDistance) {
          const alpha = 1 - distance / maxDistance;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99, 102, 241, ${alpha * 0.25})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // Update & draw particles
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   2. Dynamic Typewriter Effect
   ========================================================================== */
function initTypewriter() {
  const el = document.getElementById('typewriterText');
  if (!el) return;

  const words = [
    'Full-Stack Developer & Software Engineer',
    'Team Leader | Emergency Resource Locator',
    'Java, Spring Boot & React Specialist',
    'Problem Solver with CGPA 8.0',
    'Kabaddi Tournament Champion'
  ];

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 80;

  function type() {
    const currentWord = words[wordIndex];

    if (isDeleting) {
      el.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 40;
    } else {
      el.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 80;
    }

    if (!isDeleting && charIndex === currentWord.length) {
      typeSpeed = 1800; // Pause at end of word
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typeSpeed = 400; // Pause before typing new word
    }

    setTimeout(type, typeSpeed);
  }

  type();
}

/* ==========================================================================
   3. Header Scroll Effect & ScrollSpy Navigation
   ========================================================================== */
function initScrollSpy() {
  const header = document.querySelector('.site-header');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    // Header shadow on scroll
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // ScrollSpy active link
    let current = '';
    const scrollPosition = window.scrollY + 180;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   4. Stats Counter Animation
   ========================================================================== */
function initStatsCounter() {
  const metrics = document.querySelectorAll('.metric-number');
  if (!metrics.length) return;

  let hasAnimated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        metrics.forEach(metric => {
          const target = parseFloat(metric.getAttribute('data-target'));
          const isDecimal = metric.getAttribute('data-decimal') === 'true';
          const suffix = metric.getAttribute('data-suffix') || '';
          let count = 0;
          const duration = 1500;
          const stepTime = 25;
          const steps = duration / stepTime;
          const increment = target / steps;

          const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
              count = target;
              clearInterval(timer);
            }
            if (isDecimal) {
              metric.textContent = count.toFixed(1) + suffix;
            } else {
              metric.textContent = Math.floor(count) + suffix;
            }
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.3 });

  const metricsSection = document.querySelector('.metrics-section');
  if (metricsSection) {
    observer.observe(metricsSection);
  }
}

/* ==========================================================================
   5. Interactive Skill Matrix Filter Tabs
   ========================================================================== */
function initSkillFilters() {
  const tabBtns = document.querySelectorAll('.skill-tab-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category.includes(filter)) {
          card.classList.remove('hidden');
          // Re-trigger progress bar animation
          const bar = card.querySelector('.skill-progress-fill');
          if (bar) {
            const width = bar.style.width;
            bar.style.width = '0%';
            setTimeout(() => { bar.style.width = width; }, 50);
          }
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ==========================================================================
   6. Modals (Project Live Demo Simulator & Resume Viewer)
   ========================================================================== */
function initModals() {
  // Generic Modal open/close handlers
  const openButtons = document.querySelectorAll('[data-open-modal]');
  const closeButtons = document.querySelectorAll('[data-close-modal]');
  const backdrops = document.querySelectorAll('.modal-backdrop');

  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const modalId = btn.getAttribute('data-open-modal');
      const targetModal = document.getElementById(modalId);
      if (targetModal) {
        targetModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-backdrop');
      if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  backdrops.forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      backdrops.forEach(backdrop => backdrop.classList.remove('active'));
      document.body.style.overflow = '';
    }
  });

  // Emergency Resource Locator Demo Simulator Logic
  initDemoSimulator();
}

const emergencyDemoData = {
  hospitals: [
    { name: 'City Care Multispeciality Hospital', dist: '0.6 km away', status: '24/7 Trauma Care Active', phone: '0424-222333', beds: '18 ICU Available' },
    { name: 'Lotus Medical Center & Research', dist: '1.2 km away', status: 'Emergency Ward Open', phone: '0424-444555', beds: '9 ICU Available' },
    { name: 'Govt. District Headquarters Hospital', dist: '2.4 km away', status: 'Active Emergency Wing', phone: '108', beds: '32 Beds Available' },
    { name: 'Apex Heart & Vascular Institute', dist: '3.1 km away', status: 'Cardiac Response Ready', phone: '0424-777888', beds: '6 ICU Available' }
  ],
  ambulances: [
    { name: 'ALS Life Support Unit (AMB-041)', dist: '0.4 km away (ETA 4 min)', status: 'En Route to Sector', phone: '108', beds: 'Ventilator Equipped' },
    { name: 'BLS Rapid Response (AMB-112)', dist: '1.1 km away (ETA 7 min)', status: 'Stationed / Available', phone: '108', beds: 'Oxygen Ready' },
    { name: 'Pediatric Emergency Transit (AMB-08)', dist: '2.0 km away (ETA 11 min)', status: 'Available', phone: '108', beds: 'Specialized Care' }
  ],
  fire: [
    { name: 'Central Fire & Rescue Station #1', dist: '1.4 km away', status: '4 Tenders Ready', phone: '101', beds: 'Water Foam / HAZMAT' },
    { name: 'North Zone Fire Sub-Station', dist: '3.6 km away', status: '2 Tenders Ready', phone: '101', beds: 'Rapid Rescue Squad' }
  ],
  blood: [
    { name: 'Rotary Central Blood Bank', dist: '1.0 km away', status: 'O+ve, A+ve, B+ve, AB+ve in Stock', phone: '0424-333444', beds: 'Platelets Ready' },
    { name: 'Red Cross Life Blood Center', dist: '2.5 km away', status: 'All Groups Available', phone: '0424-666777', beds: 'Plasma Storage Active' }
  ],
  police: [
    { name: 'Town Control Room Police Station', dist: '0.8 km away', status: '24/7 Patrol Dispatched', phone: '100 / 112', beds: 'PCR Unit 05' },
    { name: 'Traffic & Highway Patrol Unit', dist: '1.9 km away', status: 'Quick Response Force', phone: '103', beds: 'Highway Aid Unit' }
  ]
};

function initDemoSimulator() {
  const tabs = document.querySelectorAll('.demo-tab');
  const resultsContainer = document.getElementById('demoResultsContainer');
  if (!resultsContainer) return;

  function renderDemoCategory(category) {
    const items = emergencyDemoData[category] || [];
    resultsContainer.innerHTML = items.map(item => `
      <div class="demo-resource-card">
        <div>
          <div class="demo-resource-title">${item.name}</div>
          <div class="demo-distance"><i class="fa-solid fa-location-dot"></i> ${item.dist}</div>
          <div style="font-size: 0.8rem; color: #94a3b8; margin-bottom: 8px;">
            <i class="fa-solid fa-circle-info"></i> ${item.beds}
          </div>
        </div>
        <div>
          <div class="demo-status">
            <span class="pulse-dot" style="width: 6px; height: 6px;"></span> ${item.status}
          </div>
          <a href="tel:${item.phone}" class="btn btn-secondary btn-sm" style="width: 100%; margin-top: 10px; padding: 6px 12px; font-size: 0.8rem;">
            <i class="fa-solid fa-phone"></i> Emergency Call (${item.phone})
          </a>
        </div>
      </div>
    `).join('');
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const category = tab.getAttribute('data-demo-type');
      renderDemoCategory(category);
    });
  });

  // Initial render
  renderDemoCategory('hospitals');
}

/* ==========================================================================
   7. Clipboard Copy Handlers & Toast Notifications
   ========================================================================== */
function showToast(message, icon = 'fa-check') {
  const container = document.getElementById('toastContainer') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fa-solid ${icon}" style="color: #10b981;"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-hide');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function createToastContainer() {
  const div = document.createElement('div');
  div.id = 'toastContainer';
  div.className = 'toast-container';
  document.body.appendChild(div);
  return div;
}

function copyToClipboard(text, successMsg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMsg);
    }).catch(() => fallbackCopy(text, successMsg));
  } else {
    fallbackCopy(text, successMsg);
  }
}

function fallbackCopy(text, successMsg) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    showToast(successMsg);
  } catch (err) {
    showToast('Failed to copy to clipboard', 'fa-triangle-exclamation');
  }
  document.body.removeChild(textArea);
}

function initClipboardHandlers() {
  const copyButtons = document.querySelectorAll('[data-copy]');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || textToCopy;
      copyToClipboard(textToCopy, `Copied "${label}" to clipboard!`);
    });
  });
}

/* ==========================================================================
   8. Contact Form Handler (Validation & Direct Mailto Generator)
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName').value.trim();
    const email = document.getElementById('senderEmail').value.trim();
    const subject = document.getElementById('emailSubject').value.trim() || 'Interview / Opportunity Inquiry for Harini Sri S';
    const message = document.getElementById('senderMessage').value.trim();

    if (!name || !email || !message) {
      showToast('Please fill in all required fields.', 'fa-circle-exclamation');
      return;
    }

    const mailtoBody = `Hi Harini,%0D%0A%0D%0A${encodeURIComponent(message)}%0D%0A%0D%0ABest regards,%0D%0A${encodeURIComponent(name)}%0D%0AEmail: ${encodeURIComponent(email)}`;
    const mailtoLink = `mailto:senthilharini89@gmail.com?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`;

    // Open default mail client
    window.location.href = mailtoLink;

    showToast(`Thank you ${name}! Opening your email client to send message...`, 'fa-paper-plane');
    form.reset();
  });
}

/* ==========================================================================
   9. Mobile Menu Toggle
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobileNavToggle');
  const navLinks = document.getElementById('navLinks');
  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const icon = toggleBtn.querySelector('i');
    if (icon) {
      icon.classList.toggle('fa-bars');
      icon.classList.toggle('fa-xmark');
    }
  });

  // Close mobile menu when clicking a link
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-xmark');
      }
    });
  });
}

/* ==========================================================================
   10. Back to Top Button
   ========================================================================== */
function initBackToTop() {
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (!backToTopBtn) return;

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}
