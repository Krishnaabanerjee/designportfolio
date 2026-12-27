/* ----------------------------------------------------
 * HERO IMAGE CARDS MANUALLY DRAGGABLE CONTROLLER
 * ---------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  // Select hero floating image cards
  const cards = [
    { el: document.querySelector('.card-scenic'), baseRot: -4, currentY: 0, currentRot: -4 },
    { el: document.querySelector('.card-bicycle'), baseRot: 3, currentY: 0, currentRot: 3 },
    { el: document.querySelector('.card-laptop'), baseRot: -3, currentY: 0, currentRot: -3 },
    { el: document.querySelector('.card-portrait'), baseRot: 4, currentY: 0, currentRot: 4 }
  ];

  const heroSection = document.getElementById('home');
  const easeFactor = 0.08;

  // Bind z-index sorting on card hover to pop it to front
  cards.forEach(card => {
    if (!card.el) return;
    
    // Resolve width and height
    card.cardWidth = card.el.offsetWidth || 130;
    card.cardHeight = card.el.offsetHeight || 152;
    card.isDragging = false;

    card.el.addEventListener('mouseenter', () => {
      if (!card.isDragging) {
        card.el.style.zIndex = '50';
      }
    });
    card.el.addEventListener('mouseleave', () => {
      if (!card.isDragging) {
        card.el.style.zIndex = '';
      }
    });
  });

  // Dragging Logic: Pure manual drag and drop (one card at a time)
  let activeDragCard = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartLeft = 0;
  let dragStartTop = 0;

  cards.forEach(card => {
    if (!card.el) return;
    
    card.el.style.cursor = 'grab';

    const onStart = (e) => {
      // Allow only one card to be dragged at a time
      if (activeDragCard) return;
      // Allow only left mouse clicks
      if (e.type === 'mousedown' && e.button !== 0) return;
      
      e.preventDefault();
      
      activeDragCard = card;
      card.isDragging = true;
      card.el.classList.add('dragging');
      card.el.style.cursor = 'grabbing';
      card.el.style.zIndex = '100'; // Bring to front
      
      const pageX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
      const pageY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;
      
      dragStartX = pageX;
      dragStartY = pageY;
      
      const computedStyle = window.getComputedStyle(card.el);
      dragStartLeft = parseFloat(computedStyle.left) || card.el.offsetLeft || 0;
      dragStartTop = parseFloat(computedStyle.top) || card.el.offsetTop || 0;
    };

    card.el.addEventListener('mousedown', onStart);
    card.el.addEventListener('touchstart', onStart, { passive: false });
  });

  const onMove = (e) => {
    if (!activeDragCard) return;
    
    e.preventDefault();
    
    const pageX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
    const pageY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;
    
    const dx = pageX - dragStartX;
    const dy = pageY - dragStartY;
    
    let newLeft = dragStartLeft + dx;
    let newTop = dragStartTop + dy;
    
    if (heroSection) {
      const heroRect = heroSection.getBoundingClientRect();
      const minX = 0;
      const maxX = heroRect.width - activeDragCard.cardWidth;
      // Shift boundary checks to account for translateY(-50%)
      const minTop = activeDragCard.cardHeight / 2;
      const maxTop = heroRect.height - (activeDragCard.cardHeight / 2);
      
      newLeft = Math.max(minX, Math.min(maxX, newLeft));
      newTop = Math.max(minTop, Math.min(maxTop, newTop));
    }
    
    activeDragCard.el.style.left = `${newLeft}px`;
    activeDragCard.el.style.top = `${newTop}px`;
    activeDragCard.el.style.transform = `translate3d(0, -50%, 0) rotate(${activeDragCard.baseRot}deg) scale(1.05)`;
  };

  const onEnd = () => {
    if (!activeDragCard) return;
    
    activeDragCard.el.classList.remove('dragging');
    activeDragCard.el.style.cursor = 'grab';
    activeDragCard.el.style.zIndex = '';
    
    // Position dropped card with base rotation and standard translateY(-50%)
    activeDragCard.el.style.transform = `translate3d(0, -50%, 0) rotate(${activeDragCard.baseRot}deg)`;
    
    activeDragCard.isDragging = false;
    activeDragCard = null;
  };

  window.addEventListener('mousemove', onMove, { passive: false });
  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('mouseup', onEnd);
  window.addEventListener('touchend', onEnd);

  // 1. Projects and Scroll Parallax Loop
  let currentCardYOffset = 0;
  
  // Store smoothed image Y values for each project card
  const projectCardNodes = document.querySelectorAll('.project-card');
  const projectCardsData = Array.from(projectCardNodes).map(card => ({
    el: card,
    currentImgY: 0
  }));

  function animateParallax() {
    // A. Hero Image Cards Auto-Floating Loop
    const time = Date.now() * 0.0015; // Time in seconds for floating effect
    cards.forEach((card, index) => {
      if (!card.el) return;
      if (card.isDragging) return; // Skip updating position in loop while dragging!

      // JS organic floating drift around its current position
      const autoFloatY = Math.sin(time + index) * 8;
      const autoFloatRot = Math.cos(time + index) * 1.2;

      // Smooth interpolation (Lerp) towards the float target
      card.currentY += (autoFloatY - card.currentY) * easeFactor;
      card.currentRot += ((card.baseRot + autoFloatRot) - card.currentRot) * easeFactor;

      // Apply transform with -50% Y shift
      card.el.style.transform = `translate3d(0, calc(-50% + ${card.currentY}px), 0) rotate(${card.currentRot}deg)`;
    });

    // B. Projects Section Scroll Parallax (Dual-track column slide + inner image window drift)
    const projectsSection = document.getElementById('projects');
    if (projectsSection) {
      const sectionRect = projectsSection.getBoundingClientRect();
      const inViewport = sectionRect.top < window.innerHeight && sectionRect.bottom > 0;

      if (inViewport) {
        // (Column slide parallax removed: cards now sit on an even grid)

        // Compute inner image scroll parallax for all project cards
        projectCardsData.forEach(cardData => {
          const cardRect = cardData.el.getBoundingClientRect();
          if (cardRect.top < window.innerHeight && cardRect.bottom > 0) {
            const cardCenter = cardRect.top + cardRect.height / 2;
            const viewportCenter = window.innerHeight / 2;
            const diff = cardCenter - viewportCenter;
            const ratio = diff / window.innerHeight; // range roughly -1 to 1

            // Translate range from -30px to +30px
            const targetImgY = ratio * 30;
            cardData.currentImgY += (targetImgY - cardData.currentImgY) * easeFactor;

            const img = cardData.el.querySelector('.project-visual img');
            if (img) {
              img.style.setProperty('--img-y-offset', `${cardData.currentImgY}px`);
            }
          }
        });
      }
    }

    requestAnimationFrame(animateParallax);
  }

  // Start parallax loop
  requestAnimationFrame(animateParallax);



  // 2. Individual 3D Perspective Card Tilt on Direct Hover
  cards.forEach((card) => {
    if (!card.el) return;
    
    const wrapper = card.el.querySelector('.img-wrapper');
    if (!wrapper) return;

    card.el.addEventListener('mousemove', (e) => {
      if (card.isDragging) return;
      const rect = card.el.getBoundingClientRect();
      
      // Local coordinates inside card [0 to width], [0 to height]
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      
      // Normalize local coords to range [-0.5, 0.5]
      const normLocalX = (localX / rect.width) - 0.5;
      const normLocalY = (localY / rect.height) - 0.5;

      // Apply extreme 3D rotation matrix onto the image wrapper inside
      const tiltAngleX = -normLocalY * 20; // rotation around X axis (looks up/down)
      const tiltAngleY = normLocalX * 20;  // rotation around Y axis (looks left/right)

      // Transform inner wrapper
      wrapper.style.transform = `perspective(800px) rotateX(${tiltAngleX}deg) rotateY(${tiltAngleY}deg) scale(1.04)`;
      wrapper.style.transition = 'transform 0.1s ease';
    });

    card.el.addEventListener('mouseleave', () => {
      // Return smooth back to base orientation
      wrapper.style.transform = `perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)`;
      wrapper.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
    });
  });

  // 3. ABOUT ME: STATS COUNT-UP TICKER & ID CARD DROP TRIGGER
  const aboutSection = document.getElementById('about');
  const idCardAssembly = document.getElementById('idCardAssembly');
  const statValues = document.querySelectorAll('.stat-value');
  const statsGrid = document.querySelector('.stats-grid');
  
  let aboutAnimationTriggered = false;
  let statsAnimationTriggered = false;

  // A. Observer for ID Card drop trigger (triggers immediately as About section enters viewport)
  const aboutObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !aboutAnimationTriggered) {
        aboutAnimationTriggered = true;
        
        if (idCardAssembly) {
          idCardAssembly.classList.add('animate-drop');
        }
        
        aboutObserver.unobserve(aboutSection);
      }
    });
  }, {
    threshold: 0.05
  });

  if (aboutSection) {
    aboutObserver.observe(aboutSection);
  }

  // B. Observer for Stats Grid (triggers only when stats cards are visible on screen)
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !statsAnimationTriggered) {
        statsAnimationTriggered = true;
        
        statValues.forEach(stat => {
          const targetValue = parseFloat(stat.getAttribute('data-target'));
          const suffix = stat.getAttribute('data-suffix') || '';
          const decimals = parseInt(stat.getAttribute('data-decimals') || '0', 10);
          
          let startValue = 0;
          const duration = 1800; // 1.8 seconds count up
          const frameTime = 1000 / 60; // 60 FPS
          const totalFrames = duration / frameTime;
          const increment = targetValue / totalFrames;
          let currentFrame = 0;
          
          function updateTicker() {
            currentFrame++;
            startValue += increment;
            
            if (currentFrame >= totalFrames) {
              stat.textContent = targetValue.toFixed(decimals) + suffix;
            } else {
              stat.textContent = startValue.toFixed(decimals) + suffix;
              requestAnimationFrame(updateTicker);
            }
          }
          
          // Small staggered delay for a clean counting sequence
          setTimeout(() => {
            requestAnimationFrame(updateTicker);
          }, 200);
        });
        
        if (statsGrid) {
          statsObserver.unobserve(statsGrid);
        }
      }
    });
  }, {
    threshold: 0.15 // Trigger when 15% of the stats grid itself is visible
  });

  if (statsGrid) {
    statsObserver.observe(statsGrid);
  }

  // 4. ID BADGE 3D TILT ON HOVER (Once Settled)
  const idBadge = document.querySelector('.badge-system-wrapper');
  if (idBadge) {
    idBadge.addEventListener('mousemove', (e) => {
      const rect = idBadge.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      
      const normLocalX = (localX / rect.width) - 0.5;
      const normLocalY = (localY / rect.height) - 0.5;

      const tiltAngleX = -normLocalY * 18; // tilt up/down (X axis)
      const tiltAngleY = normLocalX * 18;  // tilt left/right (Y axis)

      // Add a subtle 3D translation as well for extra realism
      idBadge.style.transform = `perspective(1000px) rotateX(${tiltAngleX}deg) rotateY(${tiltAngleY}deg) translateY(-2px) scale(1.03)`;
      idBadge.style.transition = 'transform 0.1s ease';
    });

    idBadge.addEventListener('mouseleave', () => {
      idBadge.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0) scale(1)';
      idBadge.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
    });
  }

  // 5. WHAT I BRING: reveal handled in projects.js

  // 6. HOW I WORK: scrolling draws the process line step by step
  function initProcessTimeline() {
    const section = document.getElementById('process');
    if (!section) return;
    const steps = section.querySelectorAll('.process-step');
    const pinned = window.matchMedia('(min-width: 993px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (v) => Math.min(1, Math.max(0, v));
    let ticking = false;

    function update() {
      ticking = false;
      const vh = window.innerHeight;
      const rect = section.getBoundingClientRect();
      // Start drawing slightly before the pin engages, finish with a short hold at the end
      const lead = vh * 0.25;
      const total = clamp((lead - rect.top) / ((rect.height - vh + lead) * 0.9));

      steps.forEach((step, i) => {
        let p = 1;
        if (pinned.matches) {
          p = clamp(total * steps.length - i);
        } else if (!reduced.matches) {
          // Stacked layout: each step follows its own position on screen
          p = clamp((vh * 0.92 - step.getBoundingClientRect().top) / (vh * 0.4));
        }
        step.style.setProperty('--p', p.toFixed(3));
      });
    }

    function request() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  initProcessTimeline();

  // 8. MOBILE HAMBURGER MENU DRAWER
  function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenuDrawer = document.getElementById('mobileMenuDrawer');
    const drawerClose = document.getElementById('drawerClose');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    if (menuToggle && mobileMenuDrawer) {
      menuToggle.addEventListener('click', () => {
        mobileMenuDrawer.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock background scrolling
      });
    }

    if (drawerClose && mobileMenuDrawer) {
      drawerClose.addEventListener('click', () => {
        mobileMenuDrawer.classList.remove('active');
        document.body.style.overflow = ''; // Unlock background scrolling
      });
    }

    drawerLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (mobileMenuDrawer) {
          mobileMenuDrawer.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    });
  }

  initMobileMenu();
});

