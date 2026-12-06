document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Current Year in Footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // =========================================
  // 1. THEME CONTROLS
  // =========================================
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const christmasToggle = document.getElementById('christmas-toggle');
  const snowfall = document.getElementById('snowfall');
  const profileImages = document.querySelectorAll('.nav-avatar img, .portrait-still');
  const christmasProfileVideos = document.querySelectorAll('.portrait-video, .nav-avatar-video');
  const profileImageSwitchTokens = new WeakMap();
  const savedTheme = localStorage.getItem('seth-portfolio-theme') || 'dark';
  let baseTheme = localStorage.getItem('seth-portfolio-base-theme');
  if (baseTheme !== 'dark' && baseTheme !== 'light') {
    baseTheme = savedTheme === 'light' ? 'light' : 'dark';
  }
  let christmasEnabled = localStorage.getItem('seth-portfolio-christmas') === 'true' || savedTheme === 'christmas';

  function switchProfileImage(image, animate) {
    const source = image.dataset.defaultSrc;
    const alt = image.dataset.defaultAlt;
    const token = (profileImageSwitchTokens.get(image) || 0) + 1;
    profileImageSwitchTokens.set(image, token);
    image.classList.remove('profile-image-fading');

    if (!source) return;
    if (alt) image.alt = alt;
    if (image.getAttribute('src') === source) return;

    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      image.src = source;
      return;
    }

    const nextImage = new Image();
    nextImage.onload = () => {
      if (profileImageSwitchTokens.get(image) !== token) return;
      image.classList.add('profile-image-fading');
      window.setTimeout(() => {
        if (profileImageSwitchTokens.get(image) !== token) return;
        image.src = source;
        window.requestAnimationFrame(() => {
          if (profileImageSwitchTokens.get(image) === token) {
            image.classList.remove('profile-image-fading');
          }
        });
      }, 360);
    };
    nextImage.onerror = () => {
      console.error(`Unable to load profile image: ${source}`);
    };
    nextImage.src = source;
  }

  function applyTheme(animateProfileImages = false) {
    htmlEl.setAttribute('data-base-theme', baseTheme);
    htmlEl.setAttribute('data-theme', christmasEnabled ? 'christmas' : baseTheme);
    localStorage.setItem('seth-portfolio-theme', baseTheme);
    localStorage.setItem('seth-portfolio-base-theme', baseTheme);
    localStorage.setItem('seth-portfolio-christmas', String(christmasEnabled));
    christmasToggle?.setAttribute('aria-pressed', String(christmasEnabled));
    if (!christmasEnabled) {
      profileImages.forEach((image) => {
        switchProfileImage(image, animateProfileImages);
      });
    }
    christmasProfileVideos.forEach((video) => {
      if (christmasEnabled) {
        const source = video.dataset.christmasSrc;
        if (source && video.getAttribute('src') !== source) {
          video.setAttribute('src', source);
        }
        video.play().catch((error) => {
          console.error('Unable to play Christmas profile video.', error);
        });
      } else {
        video.pause();
        video.classList.remove('is-ready');
        if (video.readyState > 0) {
          video.currentTime = 0;
        }
        video.removeAttribute('src');
        video.load();
      }
    });
  }

  christmasProfileVideos.forEach((video) => {
    video.addEventListener('loadeddata', () => {
      if (htmlEl.dataset.theme === 'christmas' && video.hasAttribute('src')) {
        video.classList.add('is-ready');
      }
    });
    video.addEventListener('ended', () => {
      video.pause();
    });
  });

  if (snowfall) {
    for (let i = 0; i < 36; i += 1) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      flake.textContent = '❄';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.fontSize = `${10 + Math.random() * 12}px`;
      flake.style.opacity = `${0.35 + Math.random() * 0.6}`;
      flake.style.animationDuration = `${9 + Math.random() * 12}s`;
      flake.style.animationDelay = `${Math.random() * -20}s`;
      snowfall.appendChild(flake);
    }
  }

  const christmasLights = document.querySelector('.christmas-lights');
  if (christmasLights) {
    const lightColors = [
      ['#D12F43', 'rgba(209, 47, 67, 0.65)'],
      ['#E4B83F', 'rgba(228, 184, 63, 0.65)'],
      ['#278B55', 'rgba(39, 139, 85, 0.65)'],
      ['#4D8EC2', 'rgba(77, 142, 194, 0.65)']
    ];
    for (let i = 0; i < 20; i += 1) {
      const bulb = document.createElement('span');
      const color = lightColors[i % lightColors.length];
      const position = i / 19;
      bulb.className = 'christmas-bulb';
      bulb.style.setProperty('--bulb-left', `${position * 100}%`);
      bulb.style.setProperty('--bulb-top', `${5 + position * (1 - position) * 119}px`);
      bulb.style.setProperty('--bulb-color', color[0]);
      bulb.style.setProperty('--bulb-glow', color[1]);
      bulb.style.setProperty('--bulb-delay', `${(i % 5) * -0.3}s`);
      christmasLights.appendChild(bulb);
    }
  }

  applyTheme();

  themeToggle?.addEventListener('click', () => {
    baseTheme = baseTheme === 'dark' ? 'light' : 'dark';
    christmasEnabled = false;
    applyTheme(true);
  });

  christmasToggle?.addEventListener('click', () => {
    christmasEnabled = !christmasEnabled;
    applyTheme(true);
  });

  // =========================================
  // 2. MOBILE NAVIGATION & ACTIVE LINK SPY
  // =========================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navLinksContainer = document.getElementById('nav-links');
  const navLinks = document.querySelectorAll('.nav-link');

  mobileMenuBtn?.addEventListener('click', () => {
    const isOpen = navLinksContainer.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinksContainer.classList.remove('open');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  const sections = document.querySelectorAll('section[id], div[id="education"], div[id="certifications"], div[id="contact"]');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 140;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { passive: true });

  // =========================================
  // 3. TYPING ANIMATION
  // =========================================
  const typingEl = document.getElementById('typing-text');
  const phrases = [
    'Through Code.',
    'For Real-World Impact.',
    'With Modern Web & App Tech.'
  ];
  let phraseIndex = 0;
  let charIndex = phrases[0].length;
  let isDeleting = false;

  function typeLoop() {
    if (!typingEl) return;
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      charIndex--;
      typingEl.textContent = currentPhrase.substring(0, charIndex);
    } else {
      charIndex++;
      typingEl.textContent = currentPhrase.substring(0, charIndex);
    }

    let delay = isDeleting ? 45 : 85;

    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = 2200;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }

    setTimeout(typeLoop, delay);
  }
  setTimeout(typeLoop, 2200);

  // =========================================
  // 4. SCROLL REVEAL ANIMATIONS
  // =========================================
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // =========================================
  // 5. INTERACTIVE SCREENSHOT GALLERY MODAL
  // =========================================
  const projectGalleries = {
    cct: {
      title: 'CCT Smart Library Kiosk',
      slides: [
        {
          src: 'assets/images/cct-1.png',
          caption: 'Main Kiosk Interface — Book Search & Library Information'
        },
        {
          src: 'assets/images/cct-2.png',
          caption: '2D Shelf Locator — Visual guide to book locations inside the library'
        },
        {
          src: 'assets/images/cct-3.png',
          caption: 'Book Availability Monitoring — Real-time status of campus library books'
        }
      ]
    },
    florascan: {
      title: 'FloraScan AI',
      slides: [
        {
          src: 'assets/images/florascan-dashboard.png',
          caption: 'Dashboard — AI-powered botanical specimen identification'
        },
        {
          src: 'assets/images/florascan-scanner.png',
          caption: 'Plant Scanner — Upload a photo or capture one with the device camera'
        },
        {
          src: 'assets/images/florascan-results.png',
          caption: 'Identification Results — Botanical description, taxonomy, ecology, and references'
        }
      ]
    },
    daruma: {
      title: 'Daruma Dare — Mini Escape Room Website',
      slides: [
        {
          src: 'assets/images/daruma-1.png',
          caption: 'Landing Page — Daruma Dare Hero Banner & Booking Navigation'
        },
        {
          src: 'assets/images/daruma-2.png',
          caption: 'Who We Are — Mission & Vision Section'
        },
        {
          src: 'assets/images/daruma-3.png',
          caption: 'Daruma Dare Pricing — Solo/Duo, Group Rates, Bundles, Add-ons & Rewards'
        }
      ]
    }
  };

  const modal = document.getElementById('project-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalCounter = document.getElementById('modal-counter');
  const galleryMainImg = document.getElementById('gallery-main-img');
  const galleryCaption = document.getElementById('gallery-caption');
  const galleryThumbs = document.getElementById('gallery-thumbs');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');

  let activeProject = null;
  let currentSlide = 0;

  function renderSlide() {
    if (!activeProject) return;
    const slides = activeProject.slides;
    const item = slides[currentSlide];

    modalTitle.textContent = activeProject.title;
    modalCounter.textContent = `${currentSlide + 1} / ${slides.length}`;
    galleryMainImg.src = item.src;
    galleryMainImg.alt = item.caption;
    galleryMainImg.onerror = () => {
      galleryMainImg.src = `https://placehold.co/900x500/1E1B2E/F5C75B?text=${encodeURIComponent(activeProject.title + ' - Slide ' + (currentSlide + 1))}`;
    };
    galleryCaption.textContent = item.caption;

    galleryThumbs.innerHTML = '';
    slides.forEach((slide, idx) => {
      const thumbBtn = document.createElement('button');
      thumbBtn.type = 'button';
      thumbBtn.className = `gallery-thumb ${idx === currentSlide ? 'active' : ''}`;
      thumbBtn.innerHTML = `<img src="${slide.src}" alt="Thumbnail ${idx + 1}" onerror="this.src='https://placehold.co/150x90/1E1B2E/F5C75B?text=${idx + 1}'">`;
      thumbBtn.addEventListener('click', () => {
        currentSlide = idx;
        renderSlide();
      });
      galleryThumbs.appendChild(thumbBtn);
    });
  }

  function openGallery(projectId) {
    activeProject = projectGalleries[projectId];
    if (!activeProject) return;
    currentSlide = 0;
    renderSlide();
    modal?.removeAttribute('hidden');
  }

  document.querySelectorAll('.open-gallery-btn, .project-image-wrap').forEach((el) => {
    el.addEventListener('click', () => {
      const card = el.closest('[data-project-id]');
      const projectId = el.getAttribute('data-project-id') || card?.getAttribute('data-project-id');
      if (projectId) openGallery(projectId);
    });
  });

  prevBtn?.addEventListener('click', () => {
    if (!activeProject) return;
    currentSlide = (currentSlide - 1 + activeProject.slides.length) % activeProject.slides.length;
    renderSlide();
  });

  nextBtn?.addEventListener('click', () => {
    if (!activeProject) return;
    currentSlide = (currentSlide + 1) % activeProject.slides.length;
    renderSlide();
  });

  const closeModal = () => modal?.setAttribute('hidden', '');
  modalBackdrop?.addEventListener('click', closeModal);
  modalClose?.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (!modal || modal.hasAttribute('hidden')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') prevBtn?.click();
    if (e.key === 'ArrowRight') nextBtn?.click();
  });

  // =========================================
  // 6. CONTACT FORM SUBMISSION (FORMSPREE AJAX)
  // =========================================
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-btn');

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const action = contactForm.getAttribute('action');

    if (action.includes('YOUR_FORMSPREE_ID')) {
      formStatus.textContent = 'Form ready! Replace YOUR_FORMSPREE_ID in index.html to receive emails directly.';
      return;
    }

    submitBtn.disabled = true;
    formStatus.textContent = 'Sending message...';

    try {
      const response = await fetch(action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        formStatus.textContent = 'Message sent! Thank you for reaching out.';
        contactForm.reset();
      } else {
        formStatus.textContent = 'Unable to send message. Please try again or email directly.';
      }
    } catch {
      formStatus.textContent = 'Network error. Please check your connection and try again.';
    } finally {
      submitBtn.disabled = false;
    }
  });

  // =========================================
  // 7. BACK TO TOP BUTTON
  // =========================================
  document.getElementById('back-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});