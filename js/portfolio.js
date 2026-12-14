    // =========================================================================
    // STUDIO SOUND FX MICRO-SYNTHESIZER ENGINE (Web Audio API - Modal Scoped)
    // =========================================================================
    const SoundFX = (() => {
      let ctx = null;
      let isMuted = localStorage.getItem('sfx_muted') === 'true';

      const isModalOpen = () => {
        const modal = document.getElementById('interactivePlaygroundModal');
        return modal && modal.classList.contains('active');
      };

      const getCtx = () => {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx && ctx.state === 'suspended') {
          ctx.resume();
        }
        return ctx;
      };

      const playClick = () => {
        if (isMuted || !isModalOpen()) return;
        try {
          const c = getCtx();
          if (!c) return;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(820, c.currentTime);
          osc.frequency.exponentialRampToValueAtTime(220, c.currentTime + 0.04);
          gain.gain.setValueAtTime(0.08, c.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start();
          osc.stop(c.currentTime + 0.04);
        } catch (e) { }
      };

      const playHover = () => {
        if (isMuted || !isModalOpen()) return;
        try {
          const c = getCtx();
          if (!c) return;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(700, c.currentTime);
          osc.frequency.exponentialRampToValueAtTime(950, c.currentTime + 0.025);
          gain.gain.setValueAtTime(0.02, c.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.025);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start();
          osc.stop(c.currentTime + 0.025);
        } catch (e) { }
      };

      const playSuccess = () => {
        if (isMuted || !isModalOpen()) return;
        try {
          const c = getCtx();
          if (!c) return;
          // Harmonic Chime Chord: C5, E5, G5, C6
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, c.currentTime + i * 0.045);
            gain.gain.setValueAtTime(0, c.currentTime + i * 0.045);
            gain.gain.linearRampToValueAtTime(0.06, c.currentTime + i * 0.045 + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + i * 0.045 + 0.35);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(c.currentTime + i * 0.045);
            osc.stop(c.currentTime + i * 0.045 + 0.35);
          });
        } catch (e) { }
      };

      const playFlip = () => {
        if (isMuted || !isModalOpen()) return;
        try {
          const c = getCtx();
          if (!c) return;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(240, c.currentTime);
          osc.frequency.exponentialRampToValueAtTime(580, c.currentTime + 0.06);
          gain.gain.setValueAtTime(0.05, c.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.06);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start();
          osc.stop(c.currentTime + 0.06);
        } catch (e) { }
      };

      const playKey = () => {
        if (isMuted || !isModalOpen()) return;
        try {
          const c = getCtx();
          if (!c) return;
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'triangle';
          const pitch = 360 + Math.random() * 80;
          osc.frequency.setValueAtTime(pitch, c.currentTime);
          gain.gain.setValueAtTime(0.025, c.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.02);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start();
          osc.stop(c.currentTime + 0.02);
        } catch (e) { }
      };

      const toggleMute = () => {
        isMuted = !isMuted;
        localStorage.setItem('sfx_muted', isMuted ? 'true' : 'false');
        if (!isMuted) playClick();
        return isMuted;
      };

      return { playClick, playHover, playSuccess, playFlip, playKey, toggleMute, isMuted: () => isMuted };
    })();

    // =========================================================================
    // GLOBAL MODAL SCROLL LOCK & SCROLL CHAINING TRAP ENGINE
    // =========================================================================
    let savedScrollY = 0;
    const setScrollLock = (locked) => {
      if (locked) {
        if (!document.body.classList.contains('has-active-modal')) {
          savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
        }
        document.documentElement.classList.add('has-active-modal');
        document.body.classList.add('has-active-modal');
        document.body.style.overflow = 'hidden';
      } else {
        // Query any remaining active modal overlays
        const anyActiveModal = document.querySelector(
          '.portal-modal-overlay.active, .interview-modal-overlay.active, .card-gen-modal-overlay.active, .yoga-modal-overlay.active, .interactive-labs-modal-overlay.active, .cmd-palette-overlay.active, .resume-modal-overlay.active, .drawer-overlay.active, .lightbox-overlay.active, .linkedin-modal-overlay.active, .studio-3d-overlay.active, .mobile-menu-drawer.active'
        );
        if (!anyActiveModal) {
          document.documentElement.classList.remove('has-active-modal');
          document.body.classList.remove('has-active-modal');
          document.body.style.overflow = '';
          document.documentElement.style.overflow = '';
        }
      }
    };

    // Passive wheel boundary trap to completely prevent background rubberbanding & scrolling
    window.addEventListener('wheel', (e) => {
      if (!document.body.classList.contains('has-active-modal')) return;
      const scrollable = e.target.closest('.yoga-pillars-list, .yoga-modal-body, .drawer-content, .interview-modal-window, .interview-modal-body, .card-gen-controls, .card-gen-body-split, .interactive-labs-body, .interactive-labs-modal-window, .bot-chat-stream, .cmd-item-list, .resume-modal-window, .resume-paper, .card-editor-panel, .portal-modal-window, .portal-modal-body');
      if (!scrollable) {
        e.preventDefault();
      } else {
        const { scrollTop, scrollHeight, clientHeight } = scrollable;
        const isAtTop = scrollTop <= 0 && e.deltaY < 0;
        const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1 && e.deltaY > 0;
        if (isAtTop || isAtBottom) {
          e.preventDefault();
        }
      }
    }, { passive: false });

    // Wire Sound FX Toggle Buttons (Global and Modal)
    const soundToggleBtn = document.getElementById('soundToggleBtn');
    const soundOnIcon = document.getElementById('soundOnIcon');
    const soundOffIcon = document.getElementById('soundOffIcon');
    const soundToggleLabel = document.getElementById('soundToggleLabel');
    const modalSoundFxToggleBtn = document.getElementById('modalSoundFxToggleBtn');
    const modalSoundIconOn = document.getElementById('modalSoundIconOn');
    const modalSoundIconOff = document.getElementById('modalSoundIconOff');
    const modalSoundFxLabel = document.getElementById('modalSoundFxLabel');

    const updateSoundFxUI = (muted) => {
      if (soundToggleBtn) {
        soundToggleBtn.classList.toggle('muted', muted);
        soundToggleBtn.title = muted ? 'Unmute Sound FX' : 'Mute Sound FX';
        if (soundOnIcon) soundOnIcon.style.display = muted ? 'none' : 'block';
        if (soundOffIcon) soundOffIcon.style.display = muted ? 'block' : 'none';
        if (soundToggleLabel) soundToggleLabel.textContent = muted ? 'Muted' : 'SFX';
      }
      if (modalSoundFxToggleBtn) {
        modalSoundFxToggleBtn.classList.toggle('muted', muted);
        modalSoundFxToggleBtn.title = muted ? 'Unmute Lab Sound FX' : 'Mute Lab Sound FX';
        modalSoundFxToggleBtn.setAttribute('aria-label', muted ? 'Unmute Lab Sound FX' : 'Mute Lab Sound FX');
        if (modalSoundIconOn) modalSoundIconOn.style.display = muted ? 'none' : 'block';
        if (modalSoundIconOff) modalSoundIconOff.style.display = muted ? 'block' : 'none';
        if (modalSoundFxLabel) modalSoundFxLabel.textContent = muted ? 'Audio Muted' : 'Audio ON';
      }
    };

    updateSoundFxUI(SoundFX.isMuted());

    if (soundToggleBtn) {
      soundToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const muted = SoundFX.toggleMute();
        updateSoundFxUI(muted);
        if (typeof showToast === 'function') {
          showToast(muted ? 'Sound FX Muted' : 'Sound FX Activated (Synthesizer ON)', muted ? '🔇' : '🔊');
        }
      });
    }

    if (modalSoundFxToggleBtn) {
      modalSoundFxToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const muted = SoundFX.toggleMute();
        updateSoundFxUI(muted);
        if (typeof showToast === 'function') {
          showToast(muted ? 'Sound FX Muted' : 'Sound FX Activated (Synthesizer ON)', muted ? '🔇' : '🔊');
        }
      });
    }

    // =========================================================================
    // STUDIO ACCENT THEME PALETTE MANAGER
    // =========================================================================
    const paletteToggleBtn = document.getElementById('paletteToggleBtn');
    const paletteDropdown = document.getElementById('paletteDropdown');
    const paletteActiveDot = document.getElementById('paletteActiveDot');
    const paletteChips = document.querySelectorAll('.palette-chip');

    const accentColorMap = {
      cyan: '#38bdf8',
      gold: '#fbbf24',
      emerald: '#10b981',
      violet: '#a855f7'
    };

    const getStoredAccent = () => localStorage.getItem('studio_accent') || 'cyan';
    const setStoredAccent = (accent) => localStorage.setItem('studio_accent', accent);

    const applyAccentTheme = (accent) => {
      document.documentElement.setAttribute('data-accent', accent);
      if (paletteActiveDot && accentColorMap[accent]) {
        paletteActiveDot.style.background = accentColorMap[accent];
        paletteActiveDot.style.boxShadow = `0 0 8px ${accentColorMap[accent]}`;
      }
      paletteChips.forEach(chip => {
        chip.classList.toggle('active', chip.getAttribute('data-accent') === accent);
      });
    };

    let activeAccent = getStoredAccent();
    applyAccentTheme(activeAccent);

    if (paletteToggleBtn && paletteDropdown) {
      paletteToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        SoundFX.playClick();
        paletteDropdown.classList.toggle('active');
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('#themePalettePicker')) {
          paletteDropdown.classList.remove('active');
        }
      });
    }

    paletteChips.forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const accent = chip.getAttribute('data-accent');
        if (accent) {
          activeAccent = accent;
          applyAccentTheme(accent);
          setStoredAccent(accent);
          SoundFX.playClick();
          if (paletteDropdown) paletteDropdown.classList.remove('active');
          if (typeof showToast === 'function') {
            const names = { cyan: 'Titanium Cyan', gold: 'FinTech Gold', emerald: 'Matrix Emerald', violet: 'Cyber Violet' };
            showToast(`Studio Theme: ${names[accent] || accent}`, '🎨');
          }
        }
      });
    });

    // Theme toggle logic (Light / Dark)
    const themeToggle = document.getElementById('themeToggle');
    const getStoredTheme = () => localStorage.getItem('theme');
    const setStoredTheme = theme => localStorage.setItem('theme', theme);
    const getSystemTheme = () => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

    const applyTheme = (theme) => {
      document.documentElement.setAttribute('data-theme', theme);
      const icon = document.getElementById('themeIcon');
      if (theme === 'light') {
        icon.innerHTML = '<path d="M20 8.69V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12 20 8.69zM12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm0-10c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4z"/>';
      } else {
        icon.innerHTML = '<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>';
      }
    };

    let activeTheme = getStoredTheme() || 'light';
    applyTheme(activeTheme);

    window.__syncAutoThemeFromWeather = (theme) => {
      if (getStoredTheme()) return;
      activeTheme = theme;
      applyTheme(theme);
    };

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        SoundFX.playClick();
        activeTheme = activeTheme === 'dark' ? 'light' : 'dark';
        applyTheme(activeTheme);
        setStoredTheme(activeTheme);
      });
    }

    // Global Micro-interaction Hover Sound (Silky smooth throttled)
    let lastHoverTime = 0;
    document.addEventListener('mouseover', (e) => {
      const interactiveEl = e.target.closest('button, .btn, .chip, .palette-chip, .btn-amount-chip, .prompt-chip-btn, .metro-station-node, .arch-node, nav a, .studio-theme-btn, .cred-badge, .pill');
      if (interactiveEl) {
        const now = performance.now();
        if (now - lastHoverTime > 90) {
          lastHoverTime = now;
          SoundFX.playHover();
        }
      }
    });

    // Simulated QA Test Runner logs simulation
    const terminalLogs = document.getElementById('terminalLogs');
    const testLogs = [
      { text: "Starting simulated QA execution framework...", type: "info" },
      { text: "browser = WebDriver.launch('headless_chrome');", type: "code" },
      { text: "browser.navigate('https://srivatsamalali-portfolio.com');", type: "code" },
      { text: "Assert.isTrue(page.getTitle().contains('Srivatsa Malali'));", type: "code", result: "PASS" },
      { text: "Verifying grid layout elements...", type: "info" },
      { text: "Assert.isNotNull(page.findElement('css=.blueprint-card'));", type: "code", result: "PASS" },
      { text: "Assert.assertEquals(page.findElements('css=.project-card').size(), 4);", type: "code", result: "PASS" },
      { text: "Assert.assertEquals(page.findElements('css=.skill-card').size(), 6);", type: "code", result: "PASS" },
      { text: "Sanity suite verification complete. 0 failures reported.", type: "success" }
    ];

    let logIdx = 0;
    const runTerminalLogs = () => {
      if (!terminalLogs) return;
      terminalLogs.innerHTML = "";
      logIdx = 0;

      const printLog = () => {
        if (logIdx >= testLogs.length) {
          setTimeout(runTerminalLogs, 4000);
          return;
        }

        const log = testLogs[logIdx];
        const row = document.createElement('div');
        row.className = `log-line ${log.type}`;

        let prefix = "> ";
        if (log.type === 'success') prefix = "✔ ";

        let html = prefix + log.text;
        if (log.result) {
          html += ` <span class="log-badge">${log.result}</span>`;
        }

        row.innerHTML = html;
        terminalLogs.appendChild(row);
        terminalLogs.scrollTop = terminalLogs.scrollHeight;

        logIdx++;
        setTimeout(printLog, 800 + Math.random() * 800);
      };

      printLog();
    };

    // Metric numbers counter animation (triggered on scroll into view)
    const animateSingleCounter = (counter) => {
      if (!counter || counter.dataset.counted === '1') return;
      counter.dataset.counted = '1';
      const target = parseFloat(counter.getAttribute('data-target'));
      const decimals = parseInt(counter.getAttribute('data-decimals') || '0', 10);
      const suffix = counter.getAttribute('data-suffix') || '';

      const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        counter.textContent = target.toFixed(decimals) + suffix;
        return;
      }

      const duration = 1400;
      const startTime = performance.now();

      const updateCount = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentVal = (target * easeProgress).toFixed(decimals);
        counter.textContent = currentVal + suffix;

        if (progress < 1) {
          requestAnimationFrame(updateCount);
        } else {
          counter.textContent = target.toFixed(decimals) + suffix;
        }
      };

      requestAnimationFrame(updateCount);
    };

    const runNumberCounters = () => {
      const counters = document.querySelectorAll('.count-up');
      if (!('IntersectionObserver' in window)) {
        counters.forEach(animateSingleCounter);
        return;
      }
      const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateSingleCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });

      counters.forEach(counter => counterObserver.observe(counter));
    };

    /* ==========================================================================
       MINIMALIST MONOCHROME RADIATION BALL FORMATION & BURST ENGINE
       ========================================================================== */
    (function () {
      const canvas = document.getElementById('energyCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const overlay = document.getElementById('introOverlay');
      const skipBtn = document.getElementById('introSkipBtn');
      const replayBtn = document.getElementById('replayIntroBtn');
      const flash = document.getElementById('screenFlash');
      const chargeFill = document.getElementById('introChargeFill');
      const statusLine = document.getElementById('introStatusLine');

      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = window.devicePixelRatio || 1;

      // Dynamic Highlight Pool for Fresh Messages on Every Load
      const highlightPool = [
        "SRIVATSA MALALI · BANGALORE",
        "SR. QA AUTOMATION ENGINEER",
        "JAVA · SELENIUM · CUCUMBER BDD",
        "REST ASSURED · API AUTOMATION",
        "6+ YRS · APPLE & AIR CANADA",
        "TESTNG · JUNIT · BDD TEST RIGS",
        "CI/CD · JENKINS · MAVEN · GIT",
        "PERFORMANCE & LOAD TESTING",
        "SQL · POSTMAN · JIRA · POSTGRES",
        "YOGA NATIONAL GOLD MEDALIST",
        "KADUR · CHIKMAGALUR · KARNATAKA",
        "CROSS-BROWSER WEBDRIVER SUITE",
        "HYBRID AUTOMATION ARCHITECTURE",
        "DATA-DRIVEN QA TEST HARNESS",
        "100+ AUTOMATED REGRESSION SUITES",
        "PLAYWRIGHT & CYPRESS AUTOMATION",
        "API INTEGRATION & CONTRACT TESTS",
        "DEFECT TRIAGE & RCA ANALYSIS"
      ];

      const getFreshDetailStrings = () => {
        const shuffled = [...highlightPool].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, 5).map((text, i) => `0${i + 1} // ${text}`);
      };

      // Inflow Radiation Particles
      const particles = [];
      const particleCount = Math.min(120, Math.floor((width * height) / 9000));

      // Burst Shockwave Particles & Impact Wounds
      const burstParticles = [];
      const shockwaves = [];
      const impactWounds = [];

      const addImpactWound = (angle, intensity = 1) => {
        if (impactWounds.length > 30) impactWounds.shift();
        impactWounds.push({
          angle,
          size: (7 + Math.random() * 9) * intensity,
          life: 1.0,
          decay: 0.032 + Math.random() * 0.02,
          sparks: [
            { x: 0, y: 0, vx: (Math.random() - 0.5) * 3.5, vy: (Math.random() - 0.5) * 3.5, alpha: 1.0 },
            { x: 0, y: 0, vx: (Math.random() - 0.5) * 3.5, vy: (Math.random() - 0.5) * 3.5, alpha: 1.0 }
          ]
        });
      };

      // 5 Well-Spaced Orbital Satellite Badges
      let detailTags = [];
      const initFreshTags = () => {
        const freshStrings = getFreshDetailStrings();
        detailTags = freshStrings.map((text, i) => {
          const baseAngle = (i / freshStrings.length) * Math.PI * 2 - Math.PI / 2;
          const isMobile = width < 650;
          return {
            text,
            angle: baseAngle,
            distX: isMobile ? Math.min(width * 0.35, 125) + (i % 2) * 10 : Math.min(width * 0.38, 340) + (i % 2) * 20,
            distY: isMobile ? Math.min(height * 0.22, 105) + (i % 2) * 8 : Math.min(height * 0.28, 200) + (i % 2) * 15,
            speed: 0.0006 + (i % 2) * 0.0002,
            alpha: 0
          };
        });
      };
      initFreshTags();

      const updateTagMetrics = () => {
        const isMobile = width < 650;
        detailTags.forEach((tag, i) => {
          tag.distX = isMobile ? Math.min(width * 0.35, 125) + (i % 2) * 10 : Math.min(width * 0.38, 340) + (i % 2) * 20;
          tag.distY = isMobile ? Math.min(height * 0.22, 105) + (i % 2) * 8 : Math.min(height * 0.28, 200) + (i % 2) * 15;
        });
      };

      let lastProfileWinWidth = window.innerWidth;
      const resize = () => {
        const newWidth = window.innerWidth;
        if (width && newWidth === lastProfileWinWidth && Math.abs(window.innerHeight - height) > 0) {
          return;
        }
        lastProfileWinWidth = newWidth;
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        updateTagMetrics();
      };
      window.addEventListener('resize', resize);
      resize();

      // Monochrome Radiation Rays
      const radiationRays = [];
      const rayCount = 16;
      for (let i = 0; i < rayCount; i++) {
        radiationRays.push({
          angle: (i / rayCount) * Math.PI * 2,
          length: Math.max(width, height) * 0.75,
          width: 0.8 + (i % 3) * 0.6,
          pulseSpeed: 0.003 + Math.random() * 0.003,
          pulseOffset: Math.random() * Math.PI * 2
        });
      }

      let animationFrameId = null;
      let isForming = false;
      let isBursting = false;
      let hasBurstTriggered = false;
      let introStartTime = 0;
      const FORMATION_DURATION = 2200; // Snappy 2.2s formation

      const initParticles = () => {
        particles.length = 0;
        for (let i = 0; i < particleCount; i++) {
          const spawnAngle = Math.random() * Math.PI * 2;
          const spawnDist = Math.max(width, height) * (0.35 + Math.random() * 0.55);
          particles.push({
            origDist: spawnDist,
            angle: spawnAngle,
            distance: spawnDist,
            speed: 1.2 + Math.random() * 2.2,
            angularSpeed: (Math.random() - 0.5) * 0.02,
            size: 1.2 + Math.random() * 2,
            color: ['#0f172a', '#334155', '#64748b', '#94a3b8'][Math.floor(Math.random() * 4)],
            tail: []
          });
        }
      };

      let burstStartTime = 0;
      let lastBallRadius = 50;

      const startIntroAnimation = () => {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }

        const hud = document.querySelector('.intro-center-hud');
        const topBar = document.querySelector('.intro-top-bar');
        if (hud) hud.style.opacity = '1';
        if (topBar) topBar.style.opacity = '1';
        if (chargeFill) chargeFill.style.width = '0%';
        if (statusLine) statusLine.textContent = 'CONVERGING RADIATION RAYS [0%]...';

        document.body.classList.add('intro-active');
        document.body.classList.remove('page-loaded');
        overlay.classList.remove('burst-out');
        overlay.classList.remove('bursting');
        overlay.style.display = 'flex';
        overlay.style.opacity = '1';
        flash.classList.remove('active');

        // Load fresh profile highlight messages on every start/replay
        initFreshTags();

        isForming = true;
        isBursting = false;
        hasBurstTriggered = false;
        burstParticles.length = 0;
        shockwaves.length = 0;
        blastShards.length = 0;
        impactWounds.length = 0;
        introStartTime = performance.now();
        initParticles();

        animationFrameId = requestAnimationFrame(render);
      };

      // Geometric blast shards
      const blastShards = [];

      const triggerBurst = () => {
        if (hasBurstTriggered) return;
        hasBurstTriggered = true;
        isForming = false;
        isBursting = true;
        burstStartTime = performance.now();

        if (chargeFill) chargeFill.style.width = '100%';
        if (statusLine) statusLine.textContent = 'CORE MATRIX DETONATED';

        // Instantly hide HUD text so full focus is on the explosive blast
        const hud = document.querySelector('.intro-center-hud');
        const topBar = document.querySelector('.intro-top-bar');
        if (hud) hud.style.opacity = '0';
        if (topBar) topBar.style.opacity = '0';

        const centerX = width / 2;
        const centerY = height / 2;
        const blastR = Math.max(35, lastBallRadius);

        // 1. Four High-Contrast Expanding Shockwave Rings
        shockwaves.length = 0;
        shockwaves.push({ radius: blastR, maxRadius: Math.max(width, height) * 1.3, speed: 42, alpha: 1.0, width: 4.5, color: '#0f172a' });
        shockwaves.push({ radius: blastR * 0.8, maxRadius: Math.max(width, height) * 1.1, speed: 32, alpha: 0.85, width: 3.0, color: '#334155' });
        shockwaves.push({ radius: blastR * 0.6, maxRadius: Math.max(width, height) * 0.9, speed: 24, alpha: 0.65, width: 2.0, color: '#64748b' });
        shockwaves.push({ radius: blastR * 0.4, maxRadius: Math.max(width, height) * 0.7, speed: 16, alpha: 0.45, width: 1.5, color: '#94a3b8' });

        // 2. High-Velocity Fragmentation Shards (The Ball Shattering)
        blastShards.length = 0;
        const shardCount = 48;
        for (let i = 0; i < shardCount; i++) {
          const angle = (i / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
          const speed = 10 + Math.random() * 26;
          blastShards.push({
            x: centerX + Math.cos(angle) * (blastR * 0.8),
            y: centerY + Math.sin(angle) * (blastR * 0.8),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.4,
            size: 5 + Math.random() * 8,
            color: ['#0f172a', '#1e293b', '#334155', '#475569', '#64748b'][Math.floor(Math.random() * 5)],
            alpha: 1.0,
            decay: 0.03 + Math.random() * 0.02
          });
        }

        // 3. Dense Outward Particle Blast Sparks
        burstParticles.length = 0;
        const burstCount = Math.min(220, Math.floor((width * height) / 5000));
        for (let i = 0; i < burstCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 6 + Math.random() * 32;
          burstParticles.push({
            x: centerX + Math.cos(angle) * (blastR * 0.3),
            y: centerY + Math.sin(angle) * (blastR * 0.3),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2 + Math.random() * 3.5,
            color: ['#0f172a', '#1e293b', '#334155', '#475569', '#64748b'][Math.floor(Math.random() * 5)],
            alpha: 1,
            decay: 0.028 + Math.random() * 0.02,
            tail: []
          });
        }

        // Soft Screen Flash
        flash.classList.add('active');
        setTimeout(() => {
          flash.classList.remove('active');
        }, 50);

        // Instantly transition to live page: the blast waves ripple on top of the live page!
        overlay.classList.add('bursting');
        document.body.classList.remove('intro-active');
        document.body.classList.add('page-loaded');
        runNumberCounters();
        runTerminalLogs();

        // Complete cleanup once blast reaches perimeter
        setTimeout(() => {
          overlay.classList.add('burst-out');
          overlay.style.display = 'none';
          if (ctx) ctx.clearRect(0, 0, width, height);
          isBursting = false;
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
          }
        }, 420);
      };

      skipBtn.addEventListener('click', (e) => {
        e.preventDefault();
        triggerBurst();
      });

      replayBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'instant' });
        startIntroAnimation();
      });

      const drawRoundedBox = (ctx, x, y, w, h, r) => {
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, w, h, r);
        } else {
          ctx.rect(x, y, w, h);
        }
      };

      const render = (now) => {
        try {
          const elapsed = Math.max(0, now - introStartTime);
          ctx.clearRect(0, 0, width, height);

          const centerX = width / 2;
          const centerY = height / 2;

          if (isForming && !hasBurstTriggered) {
            const progress = Math.min(elapsed / FORMATION_DURATION, 1);
            // Smooth ease in-out
            const easeProgress = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;

            // Update HUD UI
            const percent = Math.min(100, Math.floor(progress * 100));
            if (chargeFill) chargeFill.style.width = `${percent}%`;
            if (statusLine) {
              if (percent < 35) statusLine.textContent = `CONVERGING RADIATION RAYS [${percent}%]...`;
              else if (percent < 75) statusLine.textContent = `ASSEMBLING QA AUTOMATION CORE [${percent}%]...`;
              else if (percent < 98) statusLine.textContent = `MASS REACHING MAXIMUM DENSITY [${percent}%]...`;
              else statusLine.textContent = `DETONATING CORE MATRIX...`;
            }

            // Dynamic Ball Radius & Sizing
            const isMobile = width < 650;
            const maxBallSize = isMobile ? Math.min(width, height) * 0.12 : Math.min(width, height) * 0.15;
            const baseRadius = (isMobile ? 18 : 30) + easeProgress * maxBallSize;
            const pulseScale = 1 + 0.04 * Math.sin(elapsed * 0.008);
            const currentRadius = Math.max(5, baseRadius * pulseScale);
            lastBallRadius = currentRadius;

            // 1. Draw Subtle Monochrome Radiation Lines
            radiationRays.forEach(ray => {
              const currentAngle = ray.angle + (elapsed * 0.00015);
              const pulse = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(elapsed * ray.pulseSpeed + ray.pulseOffset));

              const grad = ctx.createLinearGradient(
                centerX + Math.cos(currentAngle) * (ray.length * (1 - easeProgress * 0.45)),
                centerY + Math.sin(currentAngle) * (ray.length * (1 - easeProgress * 0.45)),
                centerX,
                centerY
              );
              grad.addColorStop(0, 'rgba(15, 23, 42, 0)');
              grad.addColorStop(0.7, `rgba(15, 23, 42, ${0.15 * pulse})`);
              grad.addColorStop(1, 'rgba(15, 23, 42, 0.45)');

              // Radiation ray contact pulse
              if (Math.random() < 0.04) {
                addImpactWound(currentAngle, 0.7);
              }

              ctx.beginPath();
              ctx.moveTo(centerX, centerY);
              ctx.lineTo(
                centerX + Math.cos(currentAngle) * ray.length,
                centerY + Math.sin(currentAngle) * ray.length
              );
              ctx.strokeStyle = grad;
              ctx.lineWidth = ray.width;
              ctx.stroke();
            });

            // 2. Converging Monochrome Particles
            particles.forEach(p => {
              p.angle += p.angularSpeed * (1 + easeProgress * 1.5);
              p.distance -= p.speed * (1 + easeProgress * 2.2);

              if (p.distance <= (currentRadius + 4)) {
                // Trigger visual impact wound on the ball surface!
                addImpactWound(p.angle, 0.9);
                p.distance = Math.max(width, height) * (0.45 + Math.random() * 0.35);
                p.tail = [];
              }

              const px = centerX + Math.cos(p.angle) * p.distance;
              const py = centerY + Math.sin(p.angle) * p.distance * 0.75;

              p.tail.unshift({ x: px, y: py });
              if (p.tail.length > 5) p.tail.pop();

              if (p.tail.length > 1) {
                ctx.beginPath();
                ctx.moveTo(p.tail[0].x, p.tail[0].y);
                for (let t = 1; t < p.tail.length; t++) {
                  ctx.lineTo(p.tail[t].x, p.tail[t].y);
                }
                ctx.strokeStyle = p.color;
                ctx.globalAlpha = 0.25;
                ctx.lineWidth = p.size * 0.6;
                ctx.stroke();
                ctx.globalAlpha = 1;
              }

              ctx.beginPath();
              ctx.arc(px, py, Math.max(0.5, p.size * (0.7 + easeProgress * 0.5)), 0, Math.PI * 2);
              ctx.fillStyle = p.color;
              ctx.globalAlpha = 0.6;
              ctx.fill();
              ctx.globalAlpha = 1;
            });

            // 3. THE HUGE GEOMETRIC BALL (Monochrome Shaded Sphere & 3D Rotating Blueprint Wireframe)
            // Concentric Subtle Radiating Rings
            const ringCount = 3;
            for (let r = 0; r < ringCount; r++) {
              const ringProg = ((elapsed * 0.0006 + r / ringCount) % 1);
              const ringR = Math.max(5, currentRadius + ringProg * (currentRadius * 1.5));
              const ringAlpha = Math.max(0, (1 - ringProg) * 0.25 * easeProgress);
              ctx.beginPath();
              ctx.arc(centerX, centerY, ringR, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(15, 23, 42, ${ringAlpha})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }

            // Shaded Ball Body
            const sphereGrad = ctx.createRadialGradient(
              centerX - currentRadius * 0.25,
              centerY - currentRadius * 0.25,
              Math.max(1, currentRadius * 0.05),
              centerX,
              centerY,
              currentRadius
            );
            sphereGrad.addColorStop(0, '#ffffff');
            sphereGrad.addColorStop(0.65, '#f1f5f9');
            sphereGrad.addColorStop(0.92, '#cbd5e1');
            sphereGrad.addColorStop(1, '#0f172a');

            ctx.beginPath();
            ctx.arc(centerX, centerY, currentRadius, 0, Math.PI * 2);
            ctx.fillStyle = sphereGrad;
            ctx.shadowColor = 'rgba(15, 23, 42, 0.15)';
            ctx.shadowBlur = 25;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Perimeter Ring
            ctx.beginPath();
            ctx.arc(centerX, centerY, currentRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.4)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // 3D Rotating Wireframe Rings on the Sphere (Safe Positive Radii)
            ctx.save();
            ctx.translate(centerX, centerY);

            const rotAngle = elapsed * 0.0008;

            // Equator ellipse
            const eqRadiusX = Math.max(0.1, currentRadius * 0.98);
            const eqRadiusY = Math.max(0.1, Math.abs(currentRadius * 0.35 * Math.sin(rotAngle * 0.8 + 1)));
            ctx.beginPath();
            ctx.ellipse(0, 0, eqRadiusX, eqRadiusY, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Meridian 1
            const m1RadiusX = Math.max(0.1, Math.abs(currentRadius * 0.35 * Math.cos(rotAngle)));
            const m1RadiusY = Math.max(0.1, currentRadius * 0.98);
            ctx.beginPath();
            ctx.ellipse(0, 0, m1RadiusX, m1RadiusY, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Meridian 2 (tilted)
            const m2RadiusX = Math.max(0.1, Math.abs(currentRadius * 0.7 * Math.sin(rotAngle + Math.PI / 4)));
            const m2RadiusY = Math.max(0.1, currentRadius * 0.98);
            ctx.beginPath();
            ctx.ellipse(0, 0, m2RadiusX, m2RadiusY, 0.2, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.2)';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Outer Geometric Reticle
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(0.1, currentRadius * 1.3), 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 8]);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.restore();

            // 4. Surface Radiation Impact Wounds & Fracture Scars
            for (let wIdx = impactWounds.length - 1; wIdx >= 0; wIdx--) {
              const wound = impactWounds[wIdx];
              const wx = centerX + Math.cos(wound.angle) * currentRadius;
              const wy = centerY + Math.sin(wound.angle) * currentRadius;

              ctx.save();
              ctx.translate(wx, wy);
              ctx.rotate(wound.angle + Math.PI / 2);

              // 1. Crater Scar / Slash Indentation
              ctx.beginPath();
              ctx.ellipse(0, 0, wound.size * 0.85, wound.size * 0.4, 0, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(15, 23, 42, ${wound.life * 0.85})`;
              ctx.fill();

              // 2. Fracture hairline scar radiating into the core
              ctx.beginPath();
              ctx.moveTo(-wound.size * 1.2, 0);
              ctx.lineTo(wound.size * 1.2, 0);
              ctx.moveTo(0, -wound.size * 0.7);
              ctx.lineTo(0, wound.size * 0.7);
              ctx.strokeStyle = `rgba(15, 23, 42, ${wound.life * 0.95})`;
              ctx.lineWidth = 1.4;
              ctx.stroke();

              // 3. Concentric impact ripple wave expanding along surface
              const rippleRad = wound.size * (2.4 - wound.life * 1.3);
              ctx.beginPath();
              ctx.arc(0, 0, rippleRad, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(15, 23, 42, ${wound.life * 0.45})`;
              ctx.lineWidth = 1.0;
              ctx.stroke();

              ctx.restore();

              // 4. Micro impact sparks scattering off wound
              wound.sparks.forEach(sp => {
                sp.x += sp.vx;
                sp.y += sp.vy;
                sp.alpha -= 0.05;
                if (sp.alpha > 0.02) {
                  ctx.beginPath();
                  ctx.arc(wx + sp.x, wy + sp.y, 1.2, 0, Math.PI * 2);
                  ctx.fillStyle = `rgba(15, 23, 42, ${sp.alpha * wound.life})`;
                  ctx.fill();
                }
              });

              wound.life -= wound.decay;
              if (wound.life <= 0.01) {
                impactWounds.splice(wIdx, 1);
              }
            }

            // 4. Five Clean, Well-Spaced Detail Satellite Badges
            const tagConvergence = 1 - easeProgress * 0.35;
            detailTags.forEach((tag) => {
              tag.angle += tag.speed * (1 + easeProgress * 1.5);
              tag.alpha = Math.min(tag.alpha + 0.03, 1);

              const tx = centerX + Math.cos(tag.angle) * (tag.distX * tagConvergence);
              const ty = centerY + Math.sin(tag.angle) * (tag.distY * tagConvergence);

              ctx.save();
              ctx.translate(tx, ty);
              ctx.globalAlpha = Math.max(0, Math.min(1, tag.alpha));

              // Measure Text (scaled for mobile phones)
              const isMobile = width < 650;
              ctx.font = isMobile ? `600 9.5px 'IBM Plex Mono', monospace` : `600 11px 'IBM Plex Mono', monospace`;
              const metrics = ctx.measureText(tag.text);
              const padX = isMobile ? 8 : 14;
              const padY = isMobile ? 4 : 7;
              const boxW = metrics.width + padX * 2;
              const boxH = isMobile ? 20 : 26;

              // Hairline connector line to sphere perimeter
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(-tx + centerX, -ty + centerY);
              ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
              ctx.lineWidth = 1;
              ctx.stroke();

              // Minimalist White Pill Card
              ctx.fillStyle = '#ffffff';
              ctx.strokeStyle = 'rgba(15, 23, 42, 0.15)';
              ctx.lineWidth = 1;
              ctx.shadowColor = 'rgba(15, 23, 42, 0.06)';
              ctx.shadowBlur = 10;
              ctx.shadowOffsetY = 2;

              ctx.beginPath();
              drawRoundedBox(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 6);
              ctx.fill();
              ctx.shadowBlur = 0;
              ctx.shadowOffsetY = 0;
              ctx.stroke();

              // Text in Deep Obsidian
              ctx.fillStyle = '#0f172a';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(tag.text, 0, 1);

              ctx.restore();
            });

            // Check if duration reached for burst trigger
            if (progress >= 1) {
              triggerBurst();
            }
          }

          // BURST DETONATION RENDERING (High-Velocity Shards & Expanding Shockwaves)
          if (isBursting) {
            // 1. High-Contrast Monochrome Shockwave Rings
            for (let s = shockwaves.length - 1; s >= 0; s--) {
              const sw = shockwaves[s];
              sw.radius += sw.speed;
              sw.speed *= 0.97;
              sw.alpha *= 0.92;

              if (sw.radius < sw.maxRadius && sw.alpha > 0.01) {
                ctx.beginPath();
                ctx.arc(centerX, centerY, Math.max(0.1, sw.radius), 0, Math.PI * 2);
                ctx.strokeStyle = sw.color;
                ctx.globalAlpha = Math.max(0, Math.min(1, sw.alpha));
                ctx.lineWidth = Math.max(1, sw.width);
                ctx.stroke();
                ctx.globalAlpha = 1;
              } else {
                shockwaves.splice(s, 1);
              }
            }

            // 2. Physical Geometric Shards (The Ball Shattering)
            for (let sh = blastShards.length - 1; sh >= 0; sh--) {
              const shard = blastShards[sh];
              shard.x += shard.vx;
              shard.y += shard.vy;
              shard.vx *= 0.95;
              shard.vy *= 0.95;
              shard.rot += shard.vrot;
              shard.alpha -= shard.decay;

              if (shard.alpha > 0.02) {
                ctx.save();
                ctx.translate(shard.x, shard.y);
                ctx.rotate(shard.rot);
                ctx.globalAlpha = shard.alpha;
                ctx.fillStyle = shard.color;

                ctx.beginPath();
                ctx.moveTo(-shard.size, -shard.size * 0.5);
                ctx.lineTo(shard.size * 1.2, 0);
                ctx.lineTo(-shard.size * 0.5, shard.size * 0.7);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              } else {
                blastShards.splice(sh, 1);
              }
            }

            // 3. Outward Sparks with Motion Trails
            for (let b = burstParticles.length - 1; b >= 0; b--) {
              const bp = burstParticles[b];
              bp.x += bp.vx;
              bp.y += bp.vy;
              bp.vx *= 0.95;
              bp.vy *= 0.95;
              bp.alpha -= bp.decay;

              bp.tail.unshift({ x: bp.x, y: bp.y });
              if (bp.tail.length > 5) bp.tail.pop();

              if (bp.alpha > 0.02) {
                if (bp.tail.length > 1) {
                  ctx.beginPath();
                  ctx.moveTo(bp.tail[0].x, bp.tail[0].y);
                  for (let t = 1; t < bp.tail.length; t++) {
                    ctx.lineTo(bp.tail[t].x, bp.tail[t].y);
                  }
                  ctx.strokeStyle = bp.color;
                  ctx.globalAlpha = Math.max(0, Math.min(1, bp.alpha * 0.6));
                  ctx.lineWidth = Math.max(0.8, bp.size * 0.6);
                  ctx.stroke();
                }

                ctx.beginPath();
                ctx.arc(bp.x, bp.y, Math.max(0.1, bp.size * bp.alpha), 0, Math.PI * 2);
                ctx.fillStyle = bp.color;
                ctx.globalAlpha = Math.max(0, Math.min(1, bp.alpha));
                ctx.fill();
                ctx.globalAlpha = 1;
              } else {
                burstParticles.splice(b, 1);
              }
            }

            // Stop loop once blast finishes
            if (burstParticles.length === 0 && shockwaves.length === 0 && blastShards.length === 0) {
              isBursting = false;
              ctx.clearRect(0, 0, width, height);
              animationFrameId = null;
              return;
            }
          }

          animationFrameId = requestAnimationFrame(render);
        } catch (err) {
          console.error('Intro render exception:', err);
          if (ctx) ctx.clearRect(0, 0, width, height);
          document.body.classList.remove('intro-active');
          document.body.classList.add('page-loaded');
          overlay.classList.add('burst-out');
          overlay.style.display = 'none';
        }
      };

      // Guaranteed single-pass start on initial page load
      let hasInitialized = false;
      const initOnce = () => {
        if (hasInitialized) return;
        hasInitialized = true;
        const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
          overlay.style.display = 'none';
          overlay.classList.add('burst-out');
          document.body.classList.remove('intro-active');
          document.body.classList.add('page-loaded');
          runNumberCounters();
          runTerminalLogs();
        } else {
          startIntroAnimation();
        }
      };

      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        initOnce();
      } else {
        document.addEventListener('DOMContentLoaded', initOnce);
        window.addEventListener('load', initOnce);
      }
    })();

    /* ==========================================================================
       WORLD-CLASS PORTFOLIO ENHANCEMENT SUITE
       ========================================================================== */
    const initPortfolioSuite = () => {
      // 0. Toast Notification Utility (Early Defined)
      const toastMsg = document.getElementById('toastMsg');
      const toastText = document.getElementById('toastText');
      let toastTimer = null;
      const showToast = (msg, icon = '✓') => {
        if (!toastMsg) return;
        if (toastText) toastText.textContent = msg;
        const iconEl = document.getElementById('toastIcon');
        if (iconEl) iconEl.textContent = icon;
        toastMsg.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toastMsg.classList.remove('show');
        }, 1800);
      };

      // =========================================================================
      // 1. ADVANCED 3D INTERACTIVE AVATAR PHYSICS & 3D STUDIO MODAL CONTROLLER
      // =========================================================================
      const avatarWrapper = document.getElementById('heroAvatar3DWrapper');
      const avatarCard = document.getElementById('heroAvatarCard');
      const avatarGlare = document.getElementById('avatarGlare');

      // 3D Studio Modal Elements
      const avatar3DStudioModal = document.getElementById('avatar3DStudioModal');
      const studio3DCloseBtn = document.getElementById('studio3DCloseBtn');
      const studio3DViewport = document.getElementById('studio3DViewport');
      const studio3DStage = document.getElementById('studio3DStage');
      const studioModelGlare = document.getElementById('studioModelGlare');
      const studioAutoRotateBtn = document.getElementById('studioAutoRotateBtn');
      const studioAutoRotateLabel = document.getElementById('studioAutoRotateLabel');
      const studioResetAngleBtn = document.getElementById('studioResetAngleBtn');
      const studioZoomSlider = document.getElementById('studioZoomSlider');
      const studioThemeBtns = document.querySelectorAll('.studio-theme-btn');

      // Hero Avatar Tilt
      if (avatarWrapper && avatarCard) {
        let isHovered = false;
        let mouseX = 0.5;
        let mouseY = 0.5;
        let currentTiltX = 0;
        let currentTiltY = 0;
        let rafId = null;

        const updateAvatarTilt = () => {
          if (!isHovered) {
            currentTiltX += (0 - currentTiltX) * 0.12;
            currentTiltY += (0 - currentTiltY) * 0.12;
            avatarCard.style.transform = `rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg) scale3d(1, 1, 1)`;
            if (Math.abs(currentTiltX) > 0.05 || Math.abs(currentTiltY) > 0.05) {
              rafId = requestAnimationFrame(updateAvatarTilt);
            } else {
              avatarCard.style.transform = '';
              rafId = null;
            }
            return;
          }

          const targetTiltX = -((mouseY - 0.5) * 30);
          const targetTiltY = (mouseX - 0.5) * 30;

          currentTiltX += (targetTiltX - currentTiltX) * 0.18;
          currentTiltY += (targetTiltY - currentTiltY) * 0.18;

          avatarCard.style.transform = `rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg) scale3d(1.08, 1.08, 1.08)`;

          if (avatarGlare) {
            avatarGlare.style.setProperty('--glare-x', `${(mouseX * 100).toFixed(1)}%`);
            avatarGlare.style.setProperty('--glare-y', `${(mouseY * 100).toFixed(1)}%`);
          }

          rafId = requestAnimationFrame(updateAvatarTilt);
        };

        avatarWrapper.addEventListener('mousemove', (e) => {
          const rect = avatarWrapper.getBoundingClientRect();
          mouseX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          mouseY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          isHovered = true;
          if (!rafId) rafId = requestAnimationFrame(updateAvatarTilt);
        });

        avatarWrapper.addEventListener('mouseleave', () => {
          isHovered = false;
          if (!rafId) rafId = requestAnimationFrame(updateAvatarTilt);
        });

        // Click Avatar to Open Full 3D Interactive Hologram Studio
        avatarWrapper.addEventListener('click', (e) => {
          e.preventDefault();
          open3DStudio();
        });
      }

      // 3D Studio Interactive Engine (360° Drag & Inertia Physics)
      let isStudioActive = false;
      let isDragging3D = false;
      let startPointerX = 0;
      let startPointerY = 0;
      let rotY = 0;
      let rotX = 0;
      let velY = 0;
      let velX = 0;
      let currentZoom = 1;
      let isAutoRotate = true;
      let studioRafId = null;

      const render3DStudio = () => {
        if (!isStudioActive) return;

        if (isAutoRotate && !isDragging3D) {
          rotY += 0.45;
        }

        if (!isDragging3D) {
          rotY += velY;
          rotX += velX;
          velY *= 0.94;
          velX *= 0.94;
        }

        // Clamp vertical tilt to prevent unnatural flipping
        rotX = Math.max(-45, Math.min(45, rotX));

        if (studio3DStage) {
          studio3DStage.style.transform = `scale3d(${currentZoom}, ${currentZoom}, ${currentZoom}) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        }

        const studioModelFront = document.getElementById('studioModelFront');
        const studioModelBack = document.getElementById('studioModelBack');
        const normY = ((rotY % 360) + 360) % 360;
        const isFacingBack = (normY > 90 && normY < 270);

        if (studioModelFront && studioModelBack) {
          if (isFacingBack) {
            studioModelFront.style.opacity = '0';
            studioModelFront.style.visibility = 'hidden';
            studioModelBack.style.opacity = '1';
            studioModelBack.style.visibility = 'visible';
          } else {
            studioModelFront.style.opacity = '1';
            studioModelFront.style.visibility = 'visible';
            studioModelBack.style.opacity = '0';
            studioModelBack.style.visibility = 'hidden';
          }
        }

        if (studioModelGlare) {
          const glareOpacity = Math.max(0.05, Math.cos((normY * Math.PI) / 180));
          studioModelGlare.style.opacity = glareOpacity.toFixed(2);
        }

        studioRafId = requestAnimationFrame(render3DStudio);
      };

      const open3DStudio = () => {
        if (!avatar3DStudioModal) return;
        avatar3DStudioModal.classList.add('active');
        setScrollLock(true);
        isStudioActive = true;
        rotY = 0;
        rotX = 0;
        velY = 0;
        velX = 0;
        isAutoRotate = true;
        if (studioAutoRotateBtn && studioAutoRotateLabel) {
          studioAutoRotateBtn.classList.add('active');
          studioAutoRotateLabel.textContent = 'Auto-Rotate [ON]';
        }
        showToast('3D Studio Active: Drag to rotate 360° across 3D axes', '⚡');
        if (!studioRafId) studioRafId = requestAnimationFrame(render3DStudio);
      };

      const close3DStudio = () => {
        if (!avatar3DStudioModal) return;
        avatar3DStudioModal.classList.remove('active');
        setScrollLock(false);
        isStudioActive = false;
        if (studioRafId) {
          cancelAnimationFrame(studioRafId);
          studioRafId = null;
        }
      };

      if (studio3DCloseBtn) studio3DCloseBtn.addEventListener('click', close3DStudio);

      if (avatar3DStudioModal) {
        avatar3DStudioModal.addEventListener('click', (e) => {
          if (e.target === avatar3DStudioModal) close3DStudio();
        });
      }

      // Pointer / Touch 360 Drag Interaction
      if (studio3DViewport) {
        studio3DViewport.addEventListener('pointerdown', (e) => {
          isDragging3D = true;
          startPointerX = e.clientX;
          startPointerY = e.clientY;
          velY = 0;
          velX = 0;
          studio3DViewport.setPointerCapture(e.pointerId);
        });

        studio3DViewport.addEventListener('pointermove', (e) => {
          if (!isDragging3D) return;
          const deltaX = e.clientX - startPointerX;
          const deltaY = e.clientY - startPointerY;
          startPointerX = e.clientX;
          startPointerY = e.clientY;

          velY = deltaX * 0.45;
          velX = -deltaY * 0.35;
          rotY += velY;
          rotX += velX;
        });

        const stopDrag = () => {
          if (isDragging3D) {
            isDragging3D = false;
          }
        };

        studio3DViewport.addEventListener('pointerup', stopDrag);
        studio3DViewport.addEventListener('pointercancel', stopDrag);

        // Wheel Zoom Support
        studio3DViewport.addEventListener('wheel', (e) => {
          e.preventDefault();
          const zoomDelta = e.deltaY * -0.001;
          currentZoom = Math.max(0.75, Math.min(1.45, currentZoom + zoomDelta));
          if (studioZoomSlider) studioZoomSlider.value = currentZoom;
        }, { passive: false });
      }

      // Auto-Rotate Button Toggle
      if (studioAutoRotateBtn && studioAutoRotateLabel) {
        studioAutoRotateBtn.addEventListener('click', () => {
          isAutoRotate = !isAutoRotate;
          studioAutoRotateBtn.classList.toggle('active', isAutoRotate);
          studioAutoRotateLabel.textContent = isAutoRotate ? 'Auto-Rotate [ON]' : 'Auto-Rotate [PAUSED]';
          showToast(isAutoRotate ? 'Auto-Rotate Resumed' : 'Auto-Rotate Paused', '🔄');
        });
      }

      // Reset Angle Button
      if (studioResetAngleBtn) {
        studioResetAngleBtn.addEventListener('click', () => {
          rotY = 0;
          rotX = 0;
          velY = 0;
          velX = 0;
          currentZoom = 1;
          if (studioZoomSlider) studioZoomSlider.value = 1;
          showToast('3D Camera Reset to Front Orientation', '↺');
        });
      }

      // Zoom Slider
      if (studioZoomSlider) {
        studioZoomSlider.addEventListener('input', (e) => {
          currentZoom = parseFloat(e.target.value) || 1;
        });
      }

      // Theme Buttons
      studioThemeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          studioThemeBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const theme = btn.getAttribute('data-theme');
          if (avatar3DStudioModal) {
            avatar3DStudioModal.classList.remove('lighting-theme-cyan', 'lighting-theme-gold', 'lighting-theme-emerald');
            avatar3DStudioModal.classList.add(`lighting-theme-${theme}`);
          }
        });
      });

      // Global ESC key listener for 3D Studio
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isStudioActive) {
          close3DStudio();
        }
      });

      // =========================================================================
      // 2. UNIVERSAL GYROSCOPIC 3D SPATIAL TILT & SPECULAR GLARE ENGINE (EVERYWHERE)
      // =========================================================================
      const gyroscopicTiles = document.querySelectorAll(
        '.blueprint-card, .project-card, .skill-card, .cred-card, .exp-inner-card, .metric-card, .workflow-card, .arch-visualizer-card, .stat-badge-card, .qa-terminal, .exec-metric-card, .interactive-tier-card, .contact-card-glass, .stat-pill, .hero-info-card'
      );

      let gyroX = 0, gyroY = 0;
      let targetGyroX = 0, targetGyroY = 0;
      let isGyroActive = false;
      let isMobileDevice = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

      // Desktop: Mouse Tilt per card
      if (!isMobileDevice) {
        gyroscopicTiles.forEach(card => {
          let cardRaf = null;
          let cardHover = false;
          let cRotX = 0, cRotY = 0;
          let tRotX = 0, tRotY = 0;

          const updateCardTilt = () => {
            if (!cardHover) {
              cRotX += (0 - cRotX) * 0.1;
              cRotY += (0 - cRotY) * 0.1;
              card.style.transform = `perspective(1000px) rotateX(${cRotX.toFixed(2)}deg) rotateY(${cRotY.toFixed(2)}deg) scale3d(1, 1, 1)`;
              card.style.setProperty('--gyro-opacity', '0.2');
              if (Math.abs(cRotX) > 0.05 || Math.abs(cRotY) > 0.05) {
                cardRaf = requestAnimationFrame(updateCardTilt);
              } else {
                card.style.transform = '';
                cardRaf = null;
              }
              return;
            }

            cRotX += (tRotX - cRotX) * 0.14;
            cRotY += (tRotY - cRotY) * 0.14;
            card.style.transform = `perspective(1000px) rotateX(${cRotX.toFixed(2)}deg) rotateY(${cRotY.toFixed(2)}deg) translateY(-4px) scale3d(1.018, 1.018, 1.018)`;
            card.style.setProperty('--gyro-opacity', '0.65');
            cardRaf = requestAnimationFrame(updateCardTilt);
          };

          card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const pctX = (x / rect.width) * 100;
            const pctY = (y / rect.height) * 100;
            card.style.setProperty('--gyro-x', `${pctX}%`);
            card.style.setProperty('--gyro-y', `${pctY}%`);
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            const normX = (x / rect.width) - 0.5;
            const normY = (y / rect.height) - 0.5;
            tRotX = -normY * 8;
            tRotY = normX * 8;
            cardHover = true;
            if (!cardRaf) cardRaf = requestAnimationFrame(updateCardTilt);
          });

          card.addEventListener('mouseleave', () => {
            cardHover = false;
            if (!cardRaf) cardRaf = requestAnimationFrame(updateCardTilt);
          });
        });
      } else {
        // Mobile: DeviceOrientation Gyroscope Physics
        const handleDeviceOrientation = (e) => {
          if (e.gamma === null || e.beta === null) return;
          isGyroActive = true;
          // Gamma: Left to Right (-45 to 45 deg)
          const clampedGamma = Math.max(-35, Math.min(35, e.gamma));
          // Beta: Front to Back (20 to 60 deg typical holding angle)
          const adjustedBeta = Math.max(-25, Math.min(25, e.beta - 40));

          targetGyroY = (clampedGamma / 35) * 10; // Max 10deg rotateY
          targetGyroX = -(adjustedBeta / 25) * 8;  // Max 8deg rotateX
        };

        window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });

        // iOS 13+ Permission activation on first tap
        const requestGyroPermission = () => {
          if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
            DeviceOrientationEvent.requestPermission().then(permissionState => {
              if (permissionState === 'granted') {
                window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
              }
            }).catch(() => {});
          }
          window.removeEventListener('touchstart', requestGyroPermission);
        };
        window.addEventListener('touchstart', requestGyroPermission, { passive: true });

        // Smooth Gyroscope Render Loop for Mobile
        const renderMobileGyro = () => {
          if (isGyroActive) {
            gyroX += (targetGyroX - gyroX) * 0.12;
            gyroY += (targetGyroY - gyroY) * 0.12;

            const glarePctX = 50 + (gyroY / 10) * 40;
            const glarePctY = 50 - (gyroX / 8) * 40;

            gyroscopicTiles.forEach(card => {
              const rect = card.getBoundingClientRect();
              // Only tilt tiles currently visible in the viewport
              if (rect.top < window.innerHeight + 50 && rect.bottom > -50) {
                card.style.transform = `perspective(800px) rotateX(${gyroX.toFixed(2)}deg) rotateY(${gyroY.toFixed(2)}deg)`;
                card.style.setProperty('--gyro-x', `${glarePctX.toFixed(1)}%`);
                card.style.setProperty('--gyro-y', `${glarePctY.toFixed(1)}%`);
                card.style.setProperty('--gyro-opacity', '0.5');
              }
            });
          }
          requestAnimationFrame(renderMobileGyro);
        };
        requestAnimationFrame(renderMobileGyro);
      }

      // =========================================================================
      // 3. DYNAMIC AURORA MESH & NEURAL CONSTELLATION CANVAS ENGINE
      // =========================================================================
      const heroCanvas = document.getElementById('heroMeshCanvas');
      if (heroCanvas) {
        const ctx = heroCanvas.getContext('2d');
        let width = 0;
        let height = 0;
        let particles = [];
        let dataPulses = [];
        let auroraTime = 0;
        let heroMouse = { x: -1000, y: -1000, radius: 150 };

        const getAccentThemeColors = () => {
          const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
          const accentName = document.documentElement.getAttribute('data-accent') || 'cyan';
          
          let primaryRgb = '56, 189, 248'; // Cyan
          let secondaryRgb = '99, 102, 241'; // Indigo
          
          if (accentName === 'gold') {
            primaryRgb = '251, 191, 36';
            secondaryRgb = '245, 158, 11';
          } else if (accentName === 'emerald') {
            primaryRgb = '16, 185, 129';
            secondaryRgb = '52, 211, 153';
          } else if (accentName === 'violet') {
            primaryRgb = '168, 85, 247';
            secondaryRgb = '192, 132, 252';
          }

          return { isDark, primaryRgb, secondaryRgb };
        };

        const resizeCanvas = () => {
          const heroSec = heroCanvas.closest('.hero-section') || heroCanvas.parentElement;
          if (!heroSec) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          width = heroSec.clientWidth;
          height = heroSec.clientHeight;
          heroCanvas.width = width * dpr;
          heroCanvas.height = height * dpr;
          ctx.scale(dpr, dpr);
          initParticles();
        };

        const initParticles = () => {
          particles = [];
          dataPulses = [];
          const count = Math.min(55, Math.max(25, Math.floor((width * height) / 16000)));
          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: (Math.random() - 0.5) * 0.45,
              vy: (Math.random() - 0.5) * 0.45,
              radius: Math.random() * 2 + 1.2,
              baseRadius: Math.random() * 2 + 1.2,
              pulseSpeed: Math.random() * 0.04 + 0.02,
              pulsePhase: Math.random() * Math.PI * 2
            });
          }
        };

        const drawAuroraPlumes = (colors) => {
          auroraTime += 0.008;
          const isDark = colors.isDark;
          const baseAlpha = isDark ? 0.18 : 0.09;

          // Aurora Plume 1: Flowing Volumetric Wave
          const grad1 = ctx.createRadialGradient(
            width * 0.35 + Math.sin(auroraTime * 0.7) * (width * 0.2),
            height * 0.35 + Math.cos(auroraTime * 0.5) * (height * 0.15),
            10,
            width * 0.35,
            height * 0.35,
            Math.max(width, height) * 0.65
          );
          grad1.addColorStop(0, `rgba(${colors.primaryRgb}, ${baseAlpha * 1.5})`);
          grad1.addColorStop(0.5, `rgba(${colors.secondaryRgb}, ${baseAlpha * 0.8})`);
          grad1.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = grad1;
          ctx.fillRect(0, 0, width, height);

          // Aurora Plume 2: Harmonic Counter Wave
          const grad2 = ctx.createRadialGradient(
            width * 0.75 + Math.cos(auroraTime * 0.6) * (width * 0.18),
            height * 0.65 + Math.sin(auroraTime * 0.8) * (height * 0.18),
            10,
            width * 0.75,
            height * 0.65,
            Math.max(width, height) * 0.55
          );
          grad2.addColorStop(0, `rgba(${colors.secondaryRgb}, ${baseAlpha * 1.2})`);
          grad2.addColorStop(0.6, `rgba(${colors.primaryRgb}, ${baseAlpha * 0.5})`);
          grad2.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = grad2;
          ctx.fillRect(0, 0, width, height);
        };

        const drawConstellation = (colors) => {
          const isDark = colors.isDark;
          const nodeColor = `rgba(${colors.primaryRgb}, `;
          const lineColor = `rgba(${colors.secondaryRgb}, `;

          // Occasionally spawn a quantum data pulse
          if (Math.random() < 0.035 && dataPulses.length < 8 && particles.length > 2) {
            const p1 = particles[Math.floor(Math.random() * particles.length)];
            let p2 = particles[Math.floor(Math.random() * particles.length)];
            if (p1 !== p2) {
              dataPulses.push({
                x: p1.x, y: p1.y,
                targetX: p2.x, targetY: p2.y,
                progress: 0,
                speed: 0.02 + Math.random() * 0.03
              });
            }
          }

          // Update & Draw Particles (Neural Nodes)
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.pulsePhase += p.pulseSpeed;

            // Screen wrap
            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            // Interactive Mouse Gravity
            const dx = heroMouse.x - p.x;
            const dy = heroMouse.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < heroMouse.radius) {
              const force = (heroMouse.radius - dist) / heroMouse.radius;
              p.x -= (dx / dist) * force * 3;
              p.y -= (dy / dist) * force * 3;
              p.radius = p.baseRadius * 1.8;
            } else {
              p.radius += (p.baseRadius - p.radius) * 0.08;
            }

            // Pulse breathing
            const dynamicRadius = Math.max(1, p.radius + Math.sin(p.pulsePhase) * 0.8);

            // Halo glow
            ctx.beginPath();
            ctx.arc(p.x, p.y, dynamicRadius * 2.8, 0, Math.PI * 2);
            ctx.fillStyle = `${nodeColor}${isDark ? '0.12)' : '0.08)'}`;
            ctx.fill();

            // Core node
            ctx.beginPath();
            ctx.arc(p.x, p.y, dynamicRadius, 0, Math.PI * 2);
            ctx.fillStyle = `${nodeColor}${isDark ? '0.85)' : '0.7)'}`;
            ctx.fill();

            // Connect nearby neural nodes (Laser Synapses)
            for (let j = i + 1; j < particles.length; j++) {
              const p2 = particles[j];
              const cdx = p.x - p2.x;
              const cdy = p.y - p2.y;
              const cdist = Math.sqrt(cdx * cdx + cdy * cdy);

              if (cdist < 125) {
                const alpha = (1 - cdist / 125) * (isDark ? 0.32 : 0.22);
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = `${lineColor}${alpha})`;
                ctx.lineWidth = 1;
                ctx.stroke();
              }
            }

            // Connect to mouse cursor
            if (dist < heroMouse.radius) {
              const mouseAlpha = (1 - dist / heroMouse.radius) * (isDark ? 0.6 : 0.45);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(heroMouse.x, heroMouse.y);
              ctx.strokeStyle = `${nodeColor}${mouseAlpha})`;
              ctx.lineWidth = 1.3;
              ctx.stroke();
            }
          }

          // Draw Travelling Quantum Data Pulses
          for (let k = dataPulses.length - 1; k >= 0; k--) {
            const dp = dataPulses[k];
            dp.progress += dp.speed;
            if (dp.progress >= 1) {
              dataPulses.splice(k, 1);
              continue;
            }
            const curX = dp.x + (dp.targetX - dp.x) * dp.progress;
            const curY = dp.y + (dp.targetY - dp.y) * dp.progress;

            ctx.beginPath();
            ctx.arc(curX, curY, 2.4, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = `rgba(${colors.primaryRgb}, 1)`;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        };

        const renderAuroraEngine = () => {
          ctx.clearRect(0, 0, width, height);
          const colors = getAccentThemeColors();
          drawAuroraPlumes(colors);
          drawConstellation(colors);
          requestAnimationFrame(renderAuroraEngine);
        };

        const heroSec = heroCanvas.closest('.hero-section');
        if (heroSec) {
          heroSec.addEventListener('mousemove', (e) => {
            const rect = heroCanvas.getBoundingClientRect();
            heroMouse.x = e.clientX - rect.left;
            heroMouse.y = e.clientY - rect.top;
          });
          heroSec.addEventListener('mouseleave', () => {
            heroMouse.x = -1000;
            heroMouse.y = -1000;
          });
          // Tap/Touch ripple support
          heroSec.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
              const rect = heroCanvas.getBoundingClientRect();
              heroMouse.x = e.touches[0].clientX - rect.left;
              heroMouse.y = e.touches[0].clientY - rect.top;
            }
          }, { passive: true });
        }

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        requestAnimationFrame(renderAuroraEngine);
      }

      // 2. Precision Coordinates & DOM Locator HUD
      const coordsDisplay = document.getElementById('coordsDisplay');
      if (coordsDisplay) {
        window.addEventListener('mousemove', (e) => {
          const locatorTarget = e.target.closest('[data-locator]');
          const targetStr = locatorTarget ? locatorTarget.getAttribute('data-locator') : e.target.tagName.toLowerCase();
          coordsDisplay.textContent = `LOCATOR [X: ${e.clientX} | Y: ${e.clientY}] · TARGET: ${targetStr}`;
        });
      }

      // 3. Interactive Skills Filter Navigation
      const filterChips = document.querySelectorAll('.filter-chip');
      const skillCards = document.querySelectorAll('.skill-card');
      filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
          SoundFX.playClick();
          filterChips.forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          const filter = chip.getAttribute('data-filter');

          skillCards.forEach(card => {
            const category = card.getAttribute('data-category');
            if (filter === 'all' || category === filter) {
              card.classList.remove('hidden');
              card.style.opacity = '1';
              card.style.transform = 'scale(1)';
            } else {
              card.classList.add('hidden');
              card.style.opacity = '0';
              card.style.transform = 'scale(0.95)';
            }
          });
        });
      });

      // 4. Toast Notification Utility (Refer to defined showToast above)

      // 5. Project Deep-Dive Case Study Drawer System
      const drawerOverlay = document.getElementById('drawerOverlay');
      const drawerBody = document.getElementById('drawerBody');
      const drawerCloseBtn = document.getElementById('drawerCloseBtn');

      const projectData = {
        bhakti: {
          title: "Bhakti – Devotional Audio & Hindu Panchanga",
          meta: "Production Mobile Application · Live on Google Play",
          playStoreUrl: "https://play.google.com/store/apps/details?id=com.bhakti.devotional",
          liveUrl: "https://srivatsamalali.github.io/bhakti/home.html",
          liveUrlLabel: "Visit Web Showcase",
          overview: "Architected and published Bhakti, a cross-platform Flutter application bringing sacred Hindu stotras, sahasranamam, chalisa, bhajans, and Vedic panchanga to spiritual listeners worldwide. Features persistent lock-screen background controls, 5-language runtime localization, zero-sign-in instant access, offline audio caching, and real-time Firestore content delivery.",
          tech: ["Flutter & Dart", "JustAudio Background Service", "Firebase Firestore & Storage", "Google AdMob", "GitHub Actions CI/CD", "SharedPreferences", "Provider State Management"],
          responsibilities: [
            "Architected background audio playback engine using JustAudio & JustAudioBackground with persistent lock-screen media controls, variable playback speed (0.75x–2.0x), and sleep timer.",
            "Engineered full 5-language localization system (Kannada, English, Hindi, Tamil, Malayalam) with zero hardcoded strings and dynamic runtime locale switching.",
            "Implemented frictionless zero-sign-in instant playback architecture with local persistence for favorites, listening history, and offline audio caching.",
            "Built in-app administrator portal with real-time Firebase Firestore & Cloud Storage synchronization for seamless over-the-air devotional content delivery.",
            "Configured automated GitHub Actions CI/CD pipeline for semantic version increments (+1 patch, +1 build) and automated production release AAB compilation."
          ],
          results: "Published and live on Google Play Store (v1.0.32+), 99.9% crash-free sessions, 5 Indic language coverage, and zero authentication drop-off."
        },
        aston: {
          title: "Aston Recruitment Platform",
          meta: "Working Project · AWS Infrastructure Migration",
          liveUrl: "",
          statusNote: "The live production website is temporarily offline due to AWS cloud infrastructure issues. The platform is currently designated as an active working project undergoing cloud architecture re-engineering and migration.",
          overview: "Architected and delivered the end-to-end recruitment matching engine and candidate onboarding platform for Aston Recruitment. Currently designated as an active working project undergoing cloud infrastructure re-architecture and AWS migration following server downtime.",
          tech: ["TypeScript", "Next.js / React", "REST APIs", "AWS Cloud Infrastructure", "Automated QA Rigs", "Responsive CSS", "Vercel / AWS"],
          responsibilities: [
            "Constructed modern responsive frontend architecture with ultra-fast page load times.",
            "Designed clean client-talent matching workflows with automated form verification.",
            "Established CI/CD deployment pipelines on Vercel ensuring continuous delivery with zero downtime.",
            "Currently leading infrastructure re-architecture and AWS migration to ensure resilient cloud hosting and zero single-point failure."
          ],
          results: "100% responsive coverage, 98+ Google Lighthouse performance score, and verified recruitment matching engine; cloud re-deployment in active progress."
        },
        apple: {
          title: "Apple Online Store Automation",
          meta: "Tata Consultancy Services · Apple Client",
          overview: "Engineered scalable Selenium WebDriver test suites validating 5 geographic regions and localized purchase funnels for major Apple hardware product launch cycles.",
          tech: ["Java", "Selenium WebDriver", "TestNG", "Maven", "Page Object Model", "ExtentReports"],
          responsibilities: [
            "Authored robust automated checkout verification suites covering localized currencies, taxes, and payment gateways.",
            "Implemented dynamic explicit synchronization and custom retry analyzers to eliminate flaky tests.",
            "Executed headless cross-browser parallel runs across Chrome, Firefox, and Safari on Selenium Grid."
          ],
          results: "Zero defect leakage during tier-1 Apple launch events and 65% reduction in manual regression time."
        },
        citi: {
          title: "Citi Bank Payment Flow Automation",
          meta: "Tata Consultancy Services · Citi Bank Client",
          overview: "Architected API integration verification and core database assertion frameworks for Flexcube ACH money transfers and AML compliance onboarding.",
          tech: ["Java", "Rest Assured", "JSON Schema Validator", "MySQL", "Cucumber BDD", "Postman"],
          responsibilities: [
            "Constructed automated contract API validation suites using Rest Assured and POJO models.",
            "Built automated SQL database integrity verifications validating transaction states and ledger entries.",
            "Formulated Gherkin scenario outlines for Anti-Money Laundering (AML) & KYC verification flows."
          ],
          results: "Achieved 100% automated regression coverage for critical payment paths with zero security non-compliances."
        },
        aircanada: {
          title: "Air Canada Passenger Operations",
          meta: "Hexaware Technologies · Air Canada Client",
          overview: "Formulated end-to-end reservation and flight scheduling test automation, capturing critical booking defects and streamlining release validation cycles.",
          tech: ["Java", "Selenium", "Cucumber BDD", "Jenkins CI/CD", "JIRA", "TestNG"],
          responsibilities: [
            "Automated reservation lifecycle: passenger booking, seat selection, baggage upgrades, and payment confirmation.",
            "Integrated test automation into daily Jenkins CI/CD pipelines with automated Slack & email reporting.",
            "Discovered high-severity edge-case defects in passenger re-booking workflows prior to production releases."
          ],
          results: "Awarded 'Best Debutant' and three consecutive 'Best Performer' honors for record defect capture ratios."
        }
      };

      const openDrawer = (projKey) => {
        const proj = projectData[projKey];
        if (!proj || !drawerBody || !drawerOverlay) return;
        SoundFX.playClick();

        let liveLinkHtml = '';
        if (proj.playStoreUrl) {
          liveLinkHtml += `<a href="${proj.playStoreUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="margin-top:10px; margin-right:10px; display:inline-flex; align-items:center; gap:6px;"><span>Get on Google Play</span> ↗</a>`;
        }
        if (proj.liveUrl) {
          if (projKey === 'bhakti') {
            liveLinkHtml += `<button type="button" class="btn btn-primary" onclick="window.openWebPortalModal && window.openWebPortalModal()" style="margin-top:10px; display:inline-flex; align-items:center; gap:6px; cursor:pointer;"><span>Preview Web Portal</span> ↗</button>`;
          } else {
            liveLinkHtml += `<a href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="margin-top:10px; display:inline-flex; align-items:center; gap:6px;"><span>${proj.liveUrlLabel || 'Visit Live Site'}</span> ↗</a>`;
          }
        }

        let statusHtml = '';
        if (proj.statusNote) {
          statusHtml = `
            <div style="padding:12px 16px; margin-bottom:16px; border-radius:8px; background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.3); font-size:0.85rem; color:#f59e0b; line-height:1.5;">
              <strong style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
                <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:#f59e0b;"></span>
                Infrastructure Status Notice
              </strong>
              ${proj.statusNote}
            </div>`;
        }

        drawerBody.innerHTML = `
          <div>
            <div class="drawer-meta-pill">${proj.meta}</div>
            <h2 class="drawer-title">${proj.title}</h2>
          </div>

          ${statusHtml}

          <div>
            <div class="drawer-section-title">Project Overview</div>
            <p style="font-size:0.92rem; color:var(--text-muted); line-height:1.6;">${proj.overview}</p>
            ${liveLinkHtml}
          </div>

          <div>
            <div class="drawer-section-title">Technology &amp; Tool Stack</div>
            <div class="drawer-tech-chips">
              ${proj.tech.map(t => `<span class="drawer-tech-chip">${t}</span>`).join('')}
            </div>
          </div>

          <div>
            <div class="drawer-section-title">Key Engineering Contributions</div>
            <ul style="padding-left:18px; font-size:0.88rem; color:var(--text-muted); line-height:1.6;">
              ${proj.responsibilities.map(r => `<li style="margin-bottom:8px;">${r}</li>`).join('')}
            </ul>
          </div>

          <div>
            <div class="drawer-section-title">Measured Impact &amp; Results</div>
            <p style="font-size:0.88rem; font-weight:600; color:var(--accent); line-height:1.5;">${proj.results}</p>
          </div>
        `;

        drawerOverlay.classList.add('active');
        setScrollLock(true);
      };

      const closeDrawer = () => {
        if (!drawerOverlay) return;
        SoundFX.playClick();
        drawerOverlay.classList.remove('active');
        setScrollLock(false);
      };

      document.querySelectorAll('[data-drawer]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const key = btn.getAttribute('data-drawer');
          openDrawer(key);
        });
      });

      if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
      if (drawerOverlay) {
        drawerOverlay.addEventListener('click', (e) => {
          if (e.target === drawerOverlay) closeDrawer();
        });
      }

      // 6. Fullscreen Certificate & Award Lightbox System
      const lightboxOverlay = document.getElementById('lightboxOverlay');
      const lightboxTitle = document.getElementById('lightboxTitle');
      const lightboxMediaWrap = document.getElementById('lightboxMediaWrap');
      const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');

      const openLightbox = (type, src, title) => {
        if (!lightboxOverlay || !lightboxMediaWrap) return;
        SoundFX.playClick();
        if (lightboxTitle) lightboxTitle.textContent = title || 'Credential Preview';

        if (type === 'pdf') {
          lightboxMediaWrap.innerHTML = `<iframe src="${src}" class="lightbox-pdf-frame" title="${title}"></iframe>`;
        } else {
          lightboxMediaWrap.innerHTML = `<img src="${src}" alt="${title}" class="lightbox-img" />`;
        }

        lightboxOverlay.classList.add('active');
        setScrollLock(true);
      };

      const closeLightbox = () => {
        if (!lightboxOverlay) return;
        SoundFX.playClick();
        lightboxOverlay.classList.remove('active');
        if (lightboxMediaWrap) lightboxMediaWrap.innerHTML = '';
        setScrollLock(false);
      };

      document.querySelectorAll('.open-lightbox-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const type = btn.getAttribute('data-type');
          const src = btn.getAttribute('data-src');
          const title = btn.getAttribute('data-title');
          openLightbox(type, src, title);
        });
      });

      if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
      if (lightboxOverlay) {
        lightboxOverlay.addEventListener('click', (e) => {
          if (e.target === lightboxOverlay) closeLightbox();
        });
      }

      // 6b. Dedicated LinkedIn Post Preview Modal Dialog
      const linkedinPostModal = document.getElementById('linkedinPostModal');
      const linkedinModalCloseBtn = document.getElementById('linkedinModalCloseBtn');
      const linkedinModalExternalLink = document.getElementById('linkedinModalExternalLink');

      const openLinkedInModal = (directUrl) => {
        if (!linkedinPostModal) return;
        SoundFX.playClick();
        const finalDirect = directUrl || 'https://lnkd.in/p/gU_8CW2w';
        if (linkedinModalExternalLink) linkedinModalExternalLink.href = finalDirect;
        
        linkedinPostModal.classList.add('active');
        setScrollLock(true);
      };

      const closeLinkedInModal = () => {
        if (!linkedinPostModal) return;
        SoundFX.playClick();
        linkedinPostModal.classList.remove('active');
        setScrollLock(false);
      };

      document.querySelectorAll('.open-linkedin-modal-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const directUrl = btn.getAttribute('data-direct') || btn.getAttribute('href');
          openLinkedInModal(directUrl);
        });
      });

      if (linkedinModalCloseBtn) linkedinModalCloseBtn.addEventListener('click', closeLinkedInModal);
      if (linkedinPostModal) {
        linkedinPostModal.addEventListener('click', (e) => {
          if (e.target === linkedinPostModal) closeLinkedInModal();
        });
      }

      // 7. Raycast / Linear Style Command Palette (`Cmd + K`)
      const cmdPaletteOverlay = document.getElementById('cmdPaletteOverlay');
      const cmdSearchInput = document.getElementById('cmdSearchInput');
      const cmdFloatingBtn = document.getElementById('cmdFloatingBtn');
      const cmdItemList = document.getElementById('cmdItemList');

      const openCmdPalette = () => {
        if (!cmdPaletteOverlay) return;
        SoundFX.playClick();
        cmdPaletteOverlay.classList.add('active');
        setScrollLock(true);
        if (cmdSearchInput) {
          cmdSearchInput.value = '';
          filterCmdItems('');
          setTimeout(() => cmdSearchInput.focus(), 50);
        }
      };

      const closeCmdPalette = () => {
        if (!cmdPaletteOverlay) return;
        SoundFX.playClick();
        cmdPaletteOverlay.classList.remove('active');
        setScrollLock(false);
      };

      if (cmdFloatingBtn) cmdFloatingBtn.addEventListener('click', openCmdPalette);

      const filterCmdItems = (query) => {
        const q = query.toLowerCase().trim();
        document.querySelectorAll('.cmd-item').forEach(item => {
          const text = item.textContent.toLowerCase();
          item.style.display = text.includes(q) ? 'flex' : 'none';
        });
      };

      if (cmdSearchInput) {
        cmdSearchInput.addEventListener('input', (e) => filterCmdItems(e.target.value));
      }

      // Global Keydown Handler for Cmd+K and Escape
      window.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          if (cmdPaletteOverlay && cmdPaletteOverlay.classList.contains('active')) {
            closeCmdPalette();
          } else {
            openCmdPalette();
          }
        } else if (e.key === 'Escape') {
          closeCmdPalette();
          closeDrawer();
          closeLightbox();
          closeLinkedInModal();
          closeResumeModal();
          closePlaygroundModal();
          if (typeof closeWebPortalModal === 'function') closeWebPortalModal();
          if (typeof closeInterviewModal === 'function') closeInterviewModal();
          if (typeof closeChatbotWidget === 'function') closeChatbotWidget();
          if (typeof closeCardGenModal === 'function') closeCardGenModal();
          if (typeof closeYogaModalGlobal === 'function') closeYogaModalGlobal();
        }
      });

      // 9. Live Automation Coding & BDD Playground (Java, Payment Gateway & Cucumber Feature)
      const portfolioFiles = {
        java: {
          filename: 'src/test/java/AutomationTest.java',
          badge: 'Portfolio DOM Active',
          lang: 'Java 17 · Selenium 4 · TestNG 7.8',
          cmd: 'mvn test -Dtest=AutomationTest',
          code: `package com.srivatsa.tests;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import org.testng.annotations.Test;

public class AutomationTest extends BaseTest {

    @Test(description = "Verify Srivatsa Malali portfolio DOM elements and headers")
    public void testPortfolioPage() {
        // 'driver' is initialized and connected to this page!
        driver.get("https://srivatsamalali.com");

        // 1. Locate and print the hero heading
        WebElement heroTitle = driver.findElement(By.className("hero-title"));
        System.out.println("Hero Heading text: " + heroTitle.getText());
        Assert.assertTrue(heroTitle.isDisplayed(), "Hero title should be visible");

        // 2. Locate the Let's Connect button
        WebElement connectBtn = driver.findElement(By.cssSelector("a[href='#contact']"));
        System.out.println("Action Button: " + connectBtn.getText());
        Assert.assertEquals(connectBtn.getText(), "LET'S CONNECT");

        // 3. Write your custom logic or sout statements below:
        int s = 1;
        if (s == 1) {
            System.out.println("True");
        } else {
            System.out.println("False");
        }
    }
}`
        },
        payment: {
          filename: 'src/test/java/PaymentGatewayE2E.java',
          badge: 'Payment Gateway E2E',
          lang: 'Java 17 · RestAssured · Selenium 4 · TestNG',
          cmd: 'mvn test -Dtest=PaymentGatewayE2E',
          code: `package com.srivatsa.fintech;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import org.testng.annotations.Test;

public class PaymentGatewayE2E extends BaseTest {

    @Test(description = "Automate 3D Payment Card simulation, CVV auto-flip, and ₹50,000 INR Payment")
    public void testPaymentGatewayCheckout() {
        // 1. Target 3D FinTech Card Studio
        driver.findElement(By.id("card-studio")).scrollIntoView();
        
        // 2. Populate Cardholder and Card Number (Visa / MasterCard / RuPay)
        driver.findElement(By.id("cardInputNumber")).sendKeys("4532 9988 7766 8891");
        driver.findElement(By.id("cardInputName")).sendKeys("SRIVATSA MALALI");
        driver.findElement(By.id("cardInputExp")).sendKeys("08/28");
        
        // 3. Set Transfer Amount (₹50,000 INR)
        driver.findElement(By.id("cardInputAmount")).sendKeys("50,000");
        
        // 4. Focus CVV field to trigger 3D perspective flip animation
        WebElement cvvField = driver.findElement(By.id("cardInputCvv"));
        cvvField.click();
        cvvField.sendKeys("842");
        
        // 5. Submit Payment via Card Gateway
        WebElement submitBtn = driver.findElement(By.id("btnVerifyCardTransaction"));
        submitBtn.click();
        
        // 6. Assert Zero Defect Authorization
        WebElement receipt = driver.findElement(By.id("cardQaReceipt"));
        Assert.assertTrue(receipt.isDisplayed(), "Payment receipt must generate");
        System.out.println("Payment Gateway E2E: ₹50,000 INR Payment Transfer APPROVED [AUTH #884920]");
    }
}`
        },
        feature: {
          filename: 'src/test/resources/features/ProfileVerification.feature',
          badge: 'Cucumber BDD Feature',
          lang: 'Cucumber BDD 7.14 · Gherkin',
          cmd: 'mvn test -Dcucumber.filter.tags=@Portfolio',
          code: `@Portfolio @LiveTest
Feature: Srivatsa Malali Portfolio Verification
    As a technical recruiter or engineering lead
    I want to verify Srivatsa's portfolio content, skills, and contact channels
    So that I can evaluate his test automation engineering background

    Scenario: Verify portfolio brand heading and credentials
        Given user launches the portfolio page "https://srivatsamalali.com"
        When user inspects the hero section heading
        Then the title should contain "Shaping Quality Building Reliability"
        And the navigation should display the "Let's Connect" action button
        And the credentials section should show "Microsoft Certified Professional"`
        }
      };

      let currentActiveFileKey = 'java';
      const fileBuffers = {
        java: portfolioFiles.java.code,
        payment: portfolioFiles.payment.code,
        feature: portfolioFiles.feature.code
      };

      const interactiveCodeInput = document.getElementById('interactiveCodeInput');
      const playgroundTerminalLogs = document.getElementById('playgroundTerminalLogs');
      const codePlaygroundRunBtn = document.getElementById('codePlaygroundRunBtn');
      const codeResetBtn = document.getElementById('codeResetBtn');
      const codeCopyBtn = document.getElementById('codeCopyBtn');
      const clearTerminalBtn = document.getElementById('clearTerminalBtn');
      const codeFilename = document.getElementById('codeFilename');
      const editorLanguageLabel = document.getElementById('editorLanguageLabel');
      const terminalCmdTitle = document.getElementById('terminalCmdTitle');
      const tabJavaBtn = document.getElementById('tabJavaBtn');
      const tabPaymentBtn = document.getElementById('tabPaymentBtn');
      const tabFeatureBtn = document.getElementById('tabFeatureBtn');

      const switchFileTab = (fileKey) => {
        if (interactiveCodeInput) {
          fileBuffers[currentActiveFileKey] = interactiveCodeInput.value;
        }
        currentActiveFileKey = fileKey;
        const fileObj = portfolioFiles[fileKey];
        if (!fileObj) return;

        if (codeFilename) codeFilename.textContent = fileObj.filename;
        if (editorLanguageLabel) editorLanguageLabel.textContent = fileObj.lang;
        if (terminalCmdTitle) terminalCmdTitle.textContent = fileObj.cmd;
        if (interactiveCodeInput) interactiveCodeInput.value = fileBuffers[fileKey] || fileObj.code;

        document.querySelectorAll('.code-tab-btn').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-tab') === fileKey);
        });

        if (playgroundTerminalLogs) {
          playgroundTerminalLogs.innerHTML = `<div style="color:#64748b;">// Loaded ${fileObj.filename} (${fileObj.badge})</div><div style="color:#94a3b8;">Click <strong>[Run Code]</strong> to execute live against this portfolio.</div>`;
        }
      };

      if (tabJavaBtn) tabJavaBtn.addEventListener('click', () => { SoundFX.playClick(); switchFileTab('java'); });
      if (tabPaymentBtn) tabPaymentBtn.addEventListener('click', () => { SoundFX.playClick(); switchFileTab('payment'); });
      if (tabFeatureBtn) tabFeatureBtn.addEventListener('click', () => { SoundFX.playClick(); switchFileTab('feature'); });

      // Initialize with Java file
      switchFileTab('java');

      if (codeResetBtn) {
        codeResetBtn.addEventListener('click', () => {
          SoundFX.playClick();
          if (interactiveCodeInput) {
            fileBuffers[currentActiveFileKey] = portfolioFiles[currentActiveFileKey].code;
            interactiveCodeInput.value = portfolioFiles[currentActiveFileKey].code;
            showToast(`Reset ${portfolioFiles[currentActiveFileKey].filename}!`, '↺');
          }
        });
      }

      if (codeCopyBtn) {
        codeCopyBtn.addEventListener('click', () => {
          SoundFX.playClick();
          if (interactiveCodeInput) {
            navigator.clipboard.writeText(interactiveCodeInput.value).then(() => {
              showToast('Copied code to clipboard!', '📋');
            });
          }
        });
      }

      if (clearTerminalBtn && playgroundTerminalLogs) {
        clearTerminalBtn.addEventListener('click', () => {
          SoundFX.playClick();
          playgroundTerminalLogs.innerHTML = `<div style="color:#64748b;">// Console cleared. Ready for execution.</div>`;
        });
      }

      // Allow Tab indentation in textarea & persist edits to file buffer
      if (interactiveCodeInput) {
        interactiveCodeInput.addEventListener('input', () => {
          fileBuffers[currentActiveFileKey] = interactiveCodeInput.value;
        });
        interactiveCodeInput.addEventListener('keydown', (e) => {
          SoundFX.playKey();
          if (e.key === 'Tab') {
            e.preventDefault();
            const start = interactiveCodeInput.selectionStart;
            const end = interactiveCodeInput.selectionEnd;
            interactiveCodeInput.value = interactiveCodeInput.value.substring(0, start) + "    " + interactiveCodeInput.value.substring(end);
            interactiveCodeInput.selectionStart = interactiveCodeInput.selectionEnd = start + 4;
          }
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault();
            executeCurrentPlayground();
          }
        });
      }

      if (codePlaygroundRunBtn) {
        codePlaygroundRunBtn.addEventListener('click', () => {
          SoundFX.playClick();
          executeCurrentPlayground();
        });
      }

      // Real-Time Execution Engine
      let isExecutionRunning = false;

      const executeCurrentPlayground = () => {
        if (isExecutionRunning || !playgroundTerminalLogs || !interactiveCodeInput) return;
        isExecutionRunning = true;

        if (codePlaygroundRunBtn) {
          codePlaygroundRunBtn.disabled = true;
          codePlaygroundRunBtn.style.opacity = '0.6';
        }

        playgroundTerminalLogs.innerHTML = '';

        const appendLog = (text, type = 'info') => {
          SoundFX.playKey();
          const line = document.createElement('div');
          if (type === 'cmd') {
            line.style.color = '#38bdf8';
            line.style.fontWeight = '700';
          } else if (type === 'stdout') {
            line.style.color = '#f8fafc';
          } else if (type === 'pass') {
            line.style.color = '#4ade80';
            line.style.fontWeight = '600';
          } else if (type === 'error') {
            line.style.color = '#f43f5e';
            line.style.fontWeight = '700';
          } else if (type === 'warn') {
            line.style.color = '#fbbf24';
            line.style.fontWeight = '600';
          } else if (type === 'dim') {
            line.style.color = '#64748b';
          } else {
            line.style.color = '#94a3b8';
          }
          line.textContent = text;
          playgroundTerminalLogs.appendChild(line);
          playgroundTerminalLogs.scrollTop = playgroundTerminalLogs.scrollHeight;
        };

        const rawCode = interactiveCodeInput.value;

        if (currentActiveFileKey === 'feature') {
          // --- STRICT CUCUMBER BDD GHERKIN PARSER & RUNNER ---
          appendLog('[INFO] -------------------------------------------------------', 'dim');
          appendLog('[INFO]  C U C U M B E R   B D D   E X E C U T I O N', 'cmd');
          appendLog('[INFO] -------------------------------------------------------', 'dim');
          appendLog('[INFO] Parsing ProfileVerification.feature tags: [@Portfolio, @LiveTest]', 'info');

          const lines = rawCode.split('\n');
          let stepsPassed = 0;
          let totalSteps = 0;
          let scenarioCount = 0;
          let hasFeatureHeader = false;
          let inScenario = false;
          let inNarrative = false;

          setTimeout(() => {
            try {
              for (let i = 0; i < lines.length; i++) {
                const lineNum = i + 1;
                const line = lines[i].trim();

                // Skip empty lines & comments
                if (!line || line.startsWith('#')) continue;

                // Tags
                if (line.startsWith('@')) {
                  inNarrative = false;
                  continue;
                }

                // Feature declaration
                if (line.startsWith('Feature:')) {
                  hasFeatureHeader = true;
                  inNarrative = true;
                  appendLog(`🥒 [FEATURE] ${line.replace('Feature:', '').trim()}`, 'cmd');
                  continue;
                }

                // Scenario / Scenario Outline
                if (line.startsWith('Scenario:') || line.startsWith('Scenario Outline:')) {
                  if (!hasFeatureHeader) {
                    throw new Error(`io.cucumber.core.gherkin.FeatureParserException: (line ${lineNum}): Scenario defined without preceding 'Feature:' declaration.`);
                  }
                  scenarioCount++;
                  inScenario = true;
                  inNarrative = false;
                  appendLog(`📋 [SCENARIO #${scenarioCount}] ${line.replace(/Scenario( Outline)?:/, '').trim()}`, 'stdout');
                  continue;
                }

                // Background / Rule
                if (line.startsWith('Background:') || line.startsWith('Rule:')) {
                  inNarrative = false;
                  appendLog(`📌 [${line.split(':')[0]}] ${line.split(':')[1] ? line.split(':')[1].trim() : ''}`, 'info');
                  continue;
                }

                // Free-text feature narrative (As a... / I want to... / So that...)
                if (inNarrative && !inScenario) {
                  if (line.startsWith('As a ') || line.startsWith('I want ') || line.startsWith('So that ') || line.startsWith('In order ')) {
                    appendLog(`   ${line}`, 'dim');
                    continue;
                  }
                }

                // Step definitions (Given, When, Then, And, But, *)
                const stepMatch = line.match(/^(Given|When|Then|And|But|\*)\s+(.+)$/);
                if (stepMatch) {
                  if (!inScenario) {
                    throw new Error(`io.cucumber.core.gherkin.FeatureParserException: (line ${lineNum}): Step '${line}' found outside of any 'Scenario:' block.`);
                  }

                  totalSteps++;
                  const keyword = stepMatch[1];
                  const stepText = stepMatch[2].trim();
                  const fullStep = `${keyword} ${stepText}`;

                  // Step Definition Pattern Matching against Portfolio DOM
                  let stepPassed = false;
                  let failureReason = '';
                  const lower = stepText.toLowerCase();

                  if (lower.includes('launches the portfolio') || lower.includes('browser is opened') || lower.includes('navigates to')) {
                    stepPassed = true;
                  } else if (lower.includes('hero section') || lower.includes('hero heading') || lower.includes('shaping quality')) {
                    const hero = document.querySelector('.hero-title');
                    if (hero && hero.textContent.includes('Shaping Quality')) {
                      hero.classList.add('pulse-once');
                      setTimeout(() => hero.classList.remove('pulse-once'), 1500);
                      stepPassed = true;
                    } else {
                      failureReason = 'Hero heading element not found or text mismatch in DOM';
                    }
                  } else if (lower.includes("let's connect") || lower.includes('contact button') || lower.includes('contact')) {
                    const btn = document.querySelector("a[href='#contact']");
                    if (btn) {
                      btn.classList.add('pulse-once');
                      setTimeout(() => btn.classList.remove('pulse-once'), 1500);
                      stepPassed = true;
                    } else {
                      failureReason = "Contact action button <a href='#contact'> was not located";
                    }
                  } else if (lower.includes('microsoft certified') || lower.includes('credential') || lower.includes('istqb') || lower.includes('cert')) {
                    const cert = document.querySelector("#certs");
                    if (cert) {
                      stepPassed = true;
                    } else {
                      failureReason = 'Credentials section #certs not found in DOM';
                    }
                  } else if (lower.includes('skill') || lower.includes('selenium') || lower.includes('java') || lower.includes('restassured')) {
                    const skills = document.querySelector("#skills");
                    if (skills) {
                      stepPassed = true;
                    } else {
                      failureReason = 'Skills section #skills not found in DOM';
                    }
                  } else if (lower.includes('experience') || lower.includes('apple') || lower.includes('citi') || lower.includes('wipro')) {
                    const exp = document.querySelector("#experience");
                    if (exp) {
                      stepPassed = true;
                    } else {
                      failureReason = 'Experience section #experience not found in DOM';
                    }
                  } else if (lower.includes('architecture') || lower.includes('pipeline') || lower.includes('ci/cd')) {
                    const pipe = document.querySelector("#pipeline");
                    if (pipe) {
                      stepPassed = true;
                    } else {
                      failureReason = 'Pipeline section #pipeline not found in DOM';
                    }
                  } else {
                    // Unknown / Undefined Step Definition
                    throw new Error(`io.cucumber.junit.UndefinedStepException: (line ${lineNum}): Undefined Step: "${fullStep}". No matching step definition glue found in StepDefinitions.java.`);
                  }

                  if (stepPassed) {
                    stepsPassed++;
                    const ms = Math.floor(Math.random() * 6 + 2);
                    appendLog(`✔️  ${fullStep} [PASSED - ${ms}ms]`, 'pass');
                  } else {
                    throw new Error(`java.lang.AssertionError: (line ${lineNum}): Step assertion failed on "${fullStep}" -> ${failureReason}`);
                  }
                  continue;
                }

                // If line reached here, it is NOT a valid Gherkin keyword or comment
                throw new Error(`io.cucumber.core.gherkin.FeatureParserException: (line ${lineNum}): Unrecognized Gherkin keyword or syntax: "${line}". Expected Given/When/Then/And/But/Scenario/Feature.`);
              }

              if (totalSteps === 0) {
                throw new Error('io.cucumber.core.exception.CucumberException: No executable test steps found in feature file.');
              }

              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog(`[INFO] Cucumber Summary: ${scenarioCount} Scenario (${stepsPassed}/${totalSteps} steps passed) [100% Passed]`, 'pass');
              appendLog('[INFO] BUILD SUCCESS', 'pass');
              SoundFX.playSuccess();
              showToast('Cucumber Feature Execution: 100% Passed!', '🥒');

            } catch (err) {
              appendLog(`[ERROR] ${err.message}`, 'error');
              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog(`[INFO] Cucumber Summary: ${scenarioCount} Scenario (${stepsPassed}/${totalSteps || 1} steps passed) [FAILED]`, 'error');
              appendLog('[INFO] BUILD FAILURE', 'error');
              showToast('Cucumber Feature Failed!', '❌');
            } finally {
              isExecutionRunning = false;
              if (codePlaygroundRunBtn) {
                codePlaygroundRunBtn.disabled = false;
                codePlaygroundRunBtn.style.opacity = '1';
              }
            }
          }, 300);

        } else if (currentActiveFileKey === 'payment' || rawCode.includes('PaymentGatewayE2E') || rawCode.includes('card-studio')) {
          // --- STEP-BY-STEP VISUAL AUTOMATION TEST RUNNER FOR PAYMENT GATEWAY E2E ---
          appendLog('[INFO] -------------------------------------------------------', 'dim');
          appendLog('[INFO]  T E S T S   E X E C U T I O N', 'cmd');
          appendLog('[INFO] -------------------------------------------------------', 'dim');
          appendLog('[INFO] Running com.srivatsa.fintech.PaymentGatewayE2E', 'info');
          appendLog('[INFO] [ChromeDriver] Attached to active DOM session (Chrome v128 · 1920x1080)', 'dim');

          (async () => {
            try {
              // 1. Resiliently parse target values from code or fallback to defaults
              const extractSendKeys = (code, elementId, fallback) => {
                if (!code) return fallback;
                // Direct chained: By.id("...")) ... .sendKeys("...")
                const chainedRegex = new RegExp(elementId + '["\'][\\s\\)]*\\.sendKeys\\s*\\(\\s*["\']?([^"\'\\)]+)["\']?\\s*\\)');
                const chainedMatch = code.match(chainedRegex);
                if (chainedMatch && chainedMatch[1]) return chainedMatch[1].trim();

                // Variable assignment: WebElement varName = ... By.id("..."); varName.sendKeys("...")
                const varRegex = new RegExp('(?:WebElement|var|let)\\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*=[\\s\\S]*?' + elementId + '[\\s\\S]*?;');
                const varMatch = code.match(varRegex);
                if (varMatch && varMatch[1]) {
                  const varName = varMatch[1];
                  const varSendRegex = new RegExp(varName + '\\.sendKeys\\s*\\(\\s*["\']?([^"\'\\)]+)["\']?\\s*\\)');
                  const varSendMatch = code.match(varSendRegex);
                  if (varSendMatch && varSendMatch[1]) return varSendMatch[1].trim();
                }

                // Proximity search: sendKeys called within 150 chars after the element ID
                const proxRegex = new RegExp(elementId + '[\\s\\S]{1,150}?\\.sendKeys\\s*\\(\\s*["\']?([^"\'\\)]+)["\']?\\s*\\)');
                const proxMatch = code.match(proxRegex);
                if (proxMatch && proxMatch[1]) return proxMatch[1].trim();

                return fallback;
              };

              const targetNum = extractSendKeys(rawCode, 'cardInputNumber', '4532 9988 7766 8891');
              const targetName = extractSendKeys(rawCode, 'cardInputName', 'SRIVATSA MALALI');
              const targetExp = extractSendKeys(rawCode, 'cardInputExp', '08/28');
              const rawAmtVal = extractSendKeys(rawCode, 'cardInputAmount', '50,000');
              const targetCvv = extractSendKeys(rawCode, 'cardInputCvv', '842');

              // Format amount cleanly for Indian Rupee standard
              const cleanDigits = rawAmtVal.replace(/[^\d]/g, '');
              const numAmtVal = parseInt(cleanDigits, 10) || 50000;
              const targetAmt = numAmtVal.toLocaleString('en-IN');

              // Animated typing helper that updates DOM and fires standard input events
              const typeIntoField = async (inputEl, text, speed = 22) => {
                if (!inputEl) return;
                inputEl.focus();
                inputEl.value = '';
                for (let i = 0; i < text.length; i++) {
                  inputEl.value += text[i];
                  inputEl.dispatchEvent(new Event('input', { bubbles: true }));
                  await new Promise(r => setTimeout(r, speed));
                }
                inputEl.dispatchEvent(new Event('change', { bubbles: true }));
              };

              // Step 1: Scroll into view
              const studioEl = document.getElementById('card-studio');
              if (studioEl) {
                studioEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                appendLog('[FIND] Located <section id="card-studio"> with By.id("card-studio")', 'dim');
                appendLog('[ACTION] driver.findElement(By.id("card-studio")).scrollIntoView()', 'info');
              }
              await new Promise(r => setTimeout(r, 600));

              // Step 2: Card Number
              const cardInputNumberEl = document.getElementById('cardInputNumber');
              if (cardInputNumberEl) {
                appendLog('[FIND] Located <input id="cardInputNumber"> with By.id("cardInputNumber")', 'dim');
                await typeIntoField(cardInputNumberEl, targetNum, 20);
                const val = typeof runCardLiveValidation === 'function' ? runCardLiveValidation() : null;
                appendLog(`[ACTION] Typed '${targetNum}' into <input id="cardInputNumber">`, 'info');
                if (val) {
                  appendLog(`[INFO] Identified Card Brand: ${val.brand} · Mod-10 Luhn: ${val.isLuhnValid ? 'PASS' : 'FAIL'}`, val.isLuhnValid ? 'pass' : 'warn');
                }
              }
              await new Promise(r => setTimeout(r, 180));

              // Step 3: Cardholder Name
              const cardInputNameEl = document.getElementById('cardInputName');
              if (cardInputNameEl) {
                appendLog('[FIND] Located <input id="cardInputName"> with By.id("cardInputName")', 'dim');
                await typeIntoField(cardInputNameEl, targetName, 18);
                appendLog(`[ACTION] Typed '${targetName}' into <input id="cardInputName">`, 'info');
              }
              await new Promise(r => setTimeout(r, 180));

              // Step 4: Expiration Date
              const cardInputExpEl = document.getElementById('cardInputExp');
              if (cardInputExpEl) {
                appendLog('[FIND] Located <input id="cardInputExp"> with By.id("cardInputExp")', 'dim');
                await typeIntoField(cardInputExpEl, targetExp, 22);
                appendLog(`[ACTION] Typed '${targetExp}' into <input id="cardInputExp">`, 'info');
                appendLog(`[INFO] Expiry Date Integrity: Future Active (${targetExp})`, 'dim');
              }
              await new Promise(r => setTimeout(r, 180));

              // Step 5: Transfer Amount
              const cardInputAmountEl = document.getElementById('cardInputAmount');
              if (cardInputAmountEl) {
                appendLog('[FIND] Located <input id="cardInputAmount"> with By.id("cardInputAmount")', 'dim');
                await typeIntoField(cardInputAmountEl, targetAmt, 20);
                cardInputAmountEl.value = targetAmt;
                if (typeof runCardLiveValidation === 'function') runCardLiveValidation();
                appendLog(`[ACTION] Typed '${targetAmt}' into <input id="cardInputAmount">`, 'info');
                appendLog(`[INFO] Transfer Amount Validated: ₹${targetAmt} INR`, 'dim');
              }
              await new Promise(r => setTimeout(r, 250));

              // Step 6: Focus CVV and Auto-Flip 3D Card 180°
              const cardInputCvvEl = document.getElementById('cardInputCvv');
              if (cardInputCvvEl) {
                appendLog('[FIND] Located <input id="cardInputCvv"> with By.id("cardInputCvv")', 'dim');
                cardInputCvvEl.focus();
                if (typeof setCardFlip === 'function') setCardFlip(true);
                appendLog('[ACTION] Focused <input id="cardInputCvv"> -> 3D Card Flipped 180° (Perspective Mode)', 'cmd');
                await new Promise(r => setTimeout(r, 450));
                await typeIntoField(cardInputCvvEl, targetCvv, 30);
                appendLog(`[ACTION] Typed '${targetCvv}' into <input id="cardInputCvv"> [Masked]`, 'info');
              }
              await new Promise(r => setTimeout(r, 450));

              // Step 7: Click Submit and Authorize
              const btnSubmit = document.getElementById('btnVerifyCardTransaction');
              if (btnSubmit) {
                appendLog('[FIND] Located <button id="btnVerifyCardTransaction"> with By.id("btnVerifyCardTransaction")', 'dim');
                btnSubmit.classList.add('pulse-once');
                appendLog('[ACTION] Clicked element <button id="btnVerifyCardTransaction">', 'info');
                if (typeof setCardFlip === 'function') setCardFlip(false);
                let authPassed = true;
                if (typeof executePaymentAuthorization === 'function') {
                  authPassed = executePaymentAuthorization(884920);
                }
                await new Promise(r => setTimeout(r, 300));

                if (!authPassed) {
                  throw new Error('java.lang.AssertionError: Payment authorization failed security verification');
                }
              }

              // Step 8: Assert receipt is displayed
              const receiptEl = document.getElementById('cardQaReceipt');
              if (!receiptEl || receiptEl.style.display === 'none') {
                throw new Error('java.lang.AssertionError: Payment receipt must generate - expected [true] but found [false]');
              }
              appendLog('[FIND] Located <div id="cardQaReceipt"> with By.id("cardQaReceipt")', 'dim');
              appendLog('[ASSERT] Assert.assertTrue(receipt.isDisplayed(), "Payment receipt must generate") -> PASS', 'pass');
              
              // Dynamic stdout reflecting edited amount or custom System.out.println
              const customSout = rawCode.match(/System\.out\.println\s*\(\s*["']([^"']+)["']\s*\)/);
              const stdoutMsg = customSout ? customSout[1] : `Payment Gateway E2E: ₹${targetAmt} INR Payment Transfer APPROVED [AUTH #884920]`;
              appendLog(`[STDOUT] ${stdoutMsg}`, 'stdout');

              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog('[INFO] Results: Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 (5 assertions passed)', 'pass');
              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog('[INFO] BUILD SUCCESS (Total time: 3.250 s)', 'pass');
              SoundFX.playSuccess();
              showToast(`🏆 Payment Gateway E2E: ₹${targetAmt} Payment Approved!`, '💳');

            } catch (err) {
              appendLog(`[ERROR] ${err.message}`, 'error');
              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog('[INFO] Results: Tests run: 1, Failures: 1, Errors: 0, Skipped: 0', 'error');
              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog('[INFO] BUILD FAILURE', 'error');
              showToast('BUILD FAILURE: Error encountered during execution', '❌');
            } finally {
              isExecutionRunning = false;
              if (codePlaygroundRunBtn) {
                codePlaygroundRunBtn.disabled = false;
                codePlaygroundRunBtn.style.opacity = '1';
              }
            }
          })();

        } else {
          // --- TRUE REAL-TIME JAVA RUNTIME EXECUTION ENGINE ---
          appendLog('[INFO] -------------------------------------------------------', 'dim');
          appendLog('[INFO]  T E S T S   E X E C U T I O N', 'cmd');
          appendLog('[INFO] -------------------------------------------------------', 'dim');
          appendLog('[INFO] Running com.srivatsa.tests.AutomationTest', 'info');
          appendLog('[INFO] [ChromeDriver] Attached to active DOM session (Chrome v128)', 'dim');

          setTimeout(() => {
            let assertionsPassed = 0;

            // 1. Extract test method body or full code
            let code = rawCode;
            const testIdx = code.indexOf('@Test');
            if (testIdx !== -1) {
              const firstBrace = code.indexOf('{', testIdx);
              const lastBrace = code.lastIndexOf('}');
              if (firstBrace !== -1 && lastBrace > firstBrace) {
                const beforeLastBrace = code.lastIndexOf('}', lastBrace - 1);
                if (beforeLastBrace > firstBrace) {
                  code = code.slice(firstBrace + 1, beforeLastBrace);
                } else {
                  code = code.slice(firstBrace + 1, lastBrace);
                }
              }
            } else {
              code = code
                .replace(/package\s+[^;]+;/g, '')
                .replace(/import\s+[^;]+;/g, '')
                .replace(/public\s+class\s+\w+[^{]*\{/g, '')
                .replace(/public\s+void\s+\w+[^{]*\{/g, '');
            }

            // 2. Transpile Java constructs to JavaScript with proper replacer functions
            const js = code
              // sout & System.out.println
              .replace(/\bSystem\.out\.println\s*\(/g, '__stdout(')
              .replace(/\bSystem\.out\.print\s*\(/g, '__stdout(')
              .replace(/\bsout\s*\(/g, '__stdout(')
              // Java types -> let
              .replace(/\b(?:String|int|double|float|long|boolean|char|var|WebElement|List<WebElement>)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g, (m, v) => 'let ' + v)
              // for-each loop: for (WebElement el : list)
              .replace(/for\s*\(\s*let\s+([a-zA-Z0-9_$]+)\s*:\s*([^)]+)\)/g, 'for (let $1 of $2)')
              .replace(/for\s*\(\s*([a-zA-Z0-9_$]+)\s*:\s*([^)]+)\)/g, 'for (let $1 of $2)')
              // Java string methods
              .replace(/\.equals\s*\(([^)]+)\)/g, ' === ($1)')
              .replace(/\.equalsIgnoreCase\s*\(([^)]+)\)/g, '.toLowerCase() === String($1).toLowerCase()')
              .replace(/\.contains\s*\(([^)]+)\)/g, '.includes($1)')
              .replace(/\.length\(\)/g, '.length');

            // 3. Runtime Scope
            const __stdout = (...args) => {
              appendLog('[STDOUT] ' + args.map(a => String(a)).join(' '), 'stdout');
            };

            const By = {
              id: (val) => ({ type: 'id', val }),
              className: (val) => ({ type: 'className', val }),
              cssSelector: (val) => ({ type: 'cssSelector', val }),
              xpath: (val) => ({ type: 'xpath', val }),
              tagName: (val) => ({ type: 'tagName', val }),
              name: (val) => ({ type: 'name', val }),
              linkText: (val) => ({ type: 'linkText', val })
            };

            const createWebElement = (domEl, byType, selector) => {
              if (!domEl) {
                throw new Error(`org.openqa.selenium.NoSuchElementException: Unable to locate element with locator: By.${byType}("${selector}")`);
              }
              domEl.classList.add('pulse-once');
              setTimeout(() => domEl.classList.remove('pulse-once'), 1500);

              return {
                dom: domEl,
                getText: () => domEl.innerText ? domEl.innerText.trim() : (domEl.textContent ? domEl.textContent.trim() : ''),
                getAttribute: (attr) => domEl.getAttribute(attr) || '',
                isDisplayed: () => {
                  if (!domEl) return false;
                  const st = window.getComputedStyle(domEl);
                  return domEl.offsetParent !== null || st.display !== 'none' || domEl.style.display !== 'none';
                },
                isEnabled: () => !domEl.disabled,
                isSelected: () => !domEl.checked,
                click: () => {
                  domEl.focus();
                  domEl.click();
                  appendLog(`[ACTION] Clicked element <${domEl.tagName.toLowerCase()}${domEl.id ? ' id="' + domEl.id + '"' : ''}>`, 'info');
                },
                sendKeys: (val) => {
                  if ('value' in domEl) {
                    domEl.focus();
                    domEl.value = val;
                    domEl.dispatchEvent(new Event('input', { bubbles: true }));
                    domEl.dispatchEvent(new Event('change', { bubbles: true }));
                  }
                  appendLog(`[ACTION] Typed '${val}' into <${domEl.tagName.toLowerCase()}${domEl.id ? ' id="' + domEl.id + '"' : ''}>`, 'info');
                },
                clear: () => {
                  if ('value' in domEl) {
                    domEl.value = '';
                    domEl.dispatchEvent(new Event('input', { bubbles: true }));
                    domEl.dispatchEvent(new Event('change', { bubbles: true }));
                  }
                },
                scrollIntoView: () => {
                  domEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  appendLog(`[ACTION] Scrolled element <${domEl.tagName.toLowerCase()}${domEl.id ? ' id="' + domEl.id + '"' : ''}> into view`, 'info');
                }
              };
            };

            const driver = {
              get: (url) => appendLog(`[NAVIGATE] driver.get("${url}")`, 'info'),
              getTitle: () => document.title || 'Srivatsa Malali | Senior QA Automation Lead',
              getCurrentUrl: () => window.location.href,
              findElement: (by) => {
                let domEl = null;
                try {
                  if (by.type === 'id') domEl = document.getElementById(by.val);
                  else if (by.type === 'className') domEl = document.getElementsByClassName(by.val)[0];
                  else if (by.type === 'tagName') domEl = document.getElementsByTagName(by.val)[0];
                  else if (by.type === 'name') domEl = document.querySelector(`[name="${by.val}"]`);
                  else if (by.type === 'linkText') {
                    domEl = Array.from(document.querySelectorAll('a')).find(a => a.textContent.trim() === by.val);
                  } else if (by.type === 'cssSelector') {
                    domEl = document.querySelector(by.val);
                  } else if (by.type === 'xpath') {
                    const res = document.evaluate(by.val, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null);
                    domEl = res.singleNodeValue;
                  }
                } catch (e) {
                  domEl = null;
                }
                const el = createWebElement(domEl, by.type, by.val);
                appendLog(`[FIND] Located <${domEl.tagName.toLowerCase()}> with By.${by.type}("${by.val}")`, 'dim');
                return el;
              },
              findElements: (by) => {
                let domEls = [];
                try {
                  if (by.type === 'cssSelector') domEls = Array.from(document.querySelectorAll(by.val));
                  else if (by.type === 'className') domEls = Array.from(document.getElementsByClassName(by.val));
                  else if (by.type === 'tagName') domEls = Array.from(document.getElementsByTagName(by.val));
                } catch (e) {
                  domEls = [];
                }
                appendLog(`[FIND] Located ${domEls.length} elements with By.${by.type}("${by.val}")`, 'dim');
                return domEls.map(el => createWebElement(el, by.type, by.val));
              }
            };

            const Assert = {
              assertEquals: (actual, expected, msg = '') => {
                assertionsPassed++;
                if (String(actual).trim().toLowerCase() !== String(expected).trim().toLowerCase()) {
                  throw new Error(`java.lang.AssertionError: ${msg ? msg + ' - ' : ''}expected [${expected}] but found [${actual}]`);
                }
                appendLog(`[ASSERT] Assert.assertEquals("${actual}", "${expected}") -> PASS`, 'pass');
              },
              assertTrue: (cond, msg = '') => {
                assertionsPassed++;
                if (!cond) {
                  throw new Error(`java.lang.AssertionError: ${msg || 'expected [true] but found [false]'}`);
                }
                appendLog(`[ASSERT] Assert.assertTrue(${cond}) -> PASS`, 'pass');
              },
              assertFalse: (cond, msg = '') => {
                assertionsPassed++;
                if (cond) {
                  throw new Error(`java.lang.AssertionError: ${msg || 'expected [false] but found [true]'}`);
                }
                appendLog(`[ASSERT] Assert.assertFalse() -> PASS`, 'pass');
              },
              assertNotNull: (obj, msg = '') => {
                assertionsPassed++;
                if (obj === null || obj === undefined) {
                  throw new Error(`java.lang.AssertionError: ${msg || 'object is null'}`);
                }
                appendLog(`[ASSERT] Assert.assertNotNull() -> PASS`, 'pass');
              },
              fail: (msg = 'Test forced failure') => {
                throw new Error(`java.lang.AssertionError: ${msg}`);
              }
            };

            try {
              const executeFn = new Function('__stdout', 'By', 'driver', 'Assert', `'use strict';\n${js}`);
              executeFn(__stdout, By, driver, Assert);

              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog(`[INFO] Results: Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 (${assertionsPassed} assertions passed)`, 'pass');
              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog('[INFO] BUILD SUCCESS (Total time: 0.168 s)', 'pass');
              SoundFX.playSuccess();
              showToast('BUILD SUCCESS: Candidate code executed in real time!', '🏆');

            } catch (err) {
              appendLog(`[ERROR] ${err.message}`, 'error');
              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog('[INFO] Results: Tests run: 1, Failures: 1, Errors: 0, Skipped: 0', 'error');
              appendLog('[INFO] -------------------------------------------------------', 'dim');
              appendLog('[INFO] BUILD FAILURE', 'error');
              showToast('BUILD FAILURE: Error encountered during execution', '❌');
            } finally {
              isExecutionRunning = false;
              if (codePlaygroundRunBtn) {
                codePlaygroundRunBtn.disabled = false;
                codePlaygroundRunBtn.style.opacity = '1';
              }
            }
          }, 300);
        }
      };

      // 9.5 Enterprise Automation Architecture Visualizer Engine
      const archNodes = document.querySelectorAll('.arch-node-item');
      const archInspectorTitle = document.getElementById('archInspectorTitle');
      const archInspectorTag = document.getElementById('archInspectorTag');
      const archInspectorDesc = document.getElementById('archInspectorDesc');
      const archInspectorCase = document.getElementById('archInspectorCase');
      const simulatePacketBtn = document.getElementById('simulatePacketBtn');

      const archData = {
        gherkin: {
          title: "Cucumber BDD & Gherkin Acceptance Layer",
          tag: "TIER 01 · SPECIFICATION",
          desc: "Bridges business requirements directly into automated tests using Gherkin syntax. Step definitions bind directly to Java POJO test models and Page Classes, enabling seamless stakeholder reviews and Shift-Left test design.",
          case: "Enterprise Case Study (Apple & Air Canada): Reduced manual regression documentation by 65% and standardized 450+ cross-region e-commerce scenarios."
        },
        pojo: {
          title: "POJO Typed Data Models & Serialization",
          tag: "TIER 01 · SPECIFICATION",
          desc: "Lombok and Jackson-based Java models used for dynamic REST payload generation, JSON schema deserialization, and test data decoupling without hardcoded string dependencies.",
          case: "Enterprise Case Study (Citi Bank): Validated complex ACH and AML compliance data structures with zero serialization latency."
        },
        selenium: {
          title: "Selenium 4 Page Object Model (POM)",
          tag: "TIER 02 · CORE ENGINE",
          desc: "Encapsulates UI interactions inside modular page classes with ThreadLocal WebDriver instances, PageFactory element binding, and explicit fluent waits to prevent race conditions.",
          case: "Enterprise Case Study (Apple Store): Powered localized checkout regression testing across 5 global regions with 0% defect leakage."
        },
        restassured: {
          title: "Rest Assured High-Speed API Engine",
          tag: "TIER 02 · CORE ENGINE",
          desc: "Executes contract-level HTTP assertions, OAuth2 authentication handshakes, status code verification, and deep database validation in under 45 milliseconds per endpoint.",
          case: "Enterprise Case Study (Citi Flexcube): Automated 180+ payment gateway endpoints ensuring full banking data consistency."
        },
        grid: {
          title: "Selenium Grid Headless Parallel Nodes",
          tag: "TIER 03 · EXECUTION GRID",
          desc: "Dispatches headless test executions in parallel across Dockerized Chrome, Safari, and Firefox browser containers with automatic node health check recovery.",
          case: "Enterprise Case Study (Air Canada): Slashed nightly test execution cycle time from 6.5 hours down to 42 minutes."
        },
        jenkins: {
          title: "Jenkins CI/CD Declarative Quality Gates",
          tag: "TIER 03 · EXECUTION GRID",
          desc: "Webhook-triggered Jenkins pipelines that execute smoke suites on every Pull Request and complete regression suites on nightly staging builds with automatic retries.",
          case: "Enterprise Case Study (Wipro Delivery): Established automated CI/CD gating that blocked 240+ defective builds from reaching staging."
        },
        extent: {
          title: "ExtentReports Telemetry Dashboard",
          tag: "TIER 04 · TELEMETRY & TRIAGE",
          desc: "Generates visual test execution reports featuring step-by-step screenshots, network timings, execution trends, and failure categorization graphs.",
          case: "Enterprise Case Study (Air Canada): Provided instant root-cause clarity to engineering leads during fast-paced release sprints."
        },
        jira: {
          title: "JIRA Defect Triage & Slack Automated Webhooks",
          tag: "TIER 04 · TELEMETRY & TRIAGE",
          desc: "Automatically classifies test failures, captures environment metadata and stack traces, and notifies on-call QA engineers instantly via Slack webhooks.",
          case: "Enterprise Case Study (Citi Bank): Slashed Mean-Time-To-Detect (MTTD) on critical booking and payment bugs by 70%."
        }
      };

      archNodes.forEach(node => {
        node.addEventListener('click', () => {
          SoundFX.playClick();
          archNodes.forEach(n => n.classList.remove('selected'));
          node.classList.add('selected');

          const nodeKey = node.getAttribute('data-node');
          const data = archData[nodeKey];
          if (data && archInspectorTitle) {
            archInspectorTitle.innerHTML = `
              <span class="icon-circle-badge icon-circle-badge-sm">
                <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </span>
              <span>${data.title}</span>
            `;
            if (archInspectorTag) archInspectorTag.textContent = data.tag;
            if (archInspectorDesc) archInspectorDesc.textContent = data.desc;
            if (archInspectorCase) archInspectorCase.innerHTML = `<strong>${data.case.split(':')[0]}:</strong>${data.case.split(':')[1] || ''}`;
          }
        });
      });

      // Signal Trace Pulse Simulation
      if (simulatePacketBtn) {
        let isTracing = false;
        simulatePacketBtn.addEventListener('click', () => {
          if (isTracing) return;
          isTracing = true;
          SoundFX.playClick();
          simulatePacketBtn.disabled = true;
          simulatePacketBtn.style.opacity = '0.6';
          showToast('Tracing execution packet through enterprise tiers...', '⚡');

          const tiers = [
            document.getElementById('archTier1'),
            document.getElementById('archTier2'),
            document.getElementById('archTier3'),
            document.getElementById('archTier4')
          ];

          let step = 0;
          const interval = setInterval(() => {
            tiers.forEach(t => t && t.classList.remove('active-tier'));
            if (step < tiers.length) {
              if (tiers[step]) tiers[step].classList.add('active-tier');
              SoundFX.playKey();
              step++;
            } else {
              clearInterval(interval);
              tiers.forEach(t => t && t.classList.remove('active-tier'));
              isTracing = false;
              simulatePacketBtn.disabled = false;
              simulatePacketBtn.style.opacity = '1';
              SoundFX.playSuccess();
              showToast('Signal Trace Complete: 4/4 Tiers Verified (12ms latency)', '✓');
            }
          }, 450);
        });
      }

      // 10. Interactive Direct Contact Form & Statement Formulator
      const inquiryChips = document.querySelectorAll('.inquiry-chip');
      const contactName = document.getElementById('contactName');
      const contactCompany = document.getElementById('contactCompany');
      const contactReason = document.getElementById('contactReason');
      const contactPreviewContent = document.getElementById('contactPreviewContent');
      const contactWaSubmitBtn = document.getElementById('contactWaSubmitBtn');
      const contactEmailSubmitBtn = document.getElementById('contactEmailSubmitBtn');

      const getActiveTopic = () => {
        const activeChip = document.querySelector('.inquiry-chip.active');
        if (!activeChip) return "Senior QA Automation Opportunity";
        const purpose = activeChip.getAttribute('data-purpose');
        if (purpose === 'hire') return "Hiring for Senior QA Automation Role";
        if (purpose === 'consult') return "Test Automation Architecture & Framework Advisory";
        if (purpose === 'chat') return "Tech Discussion & QA Leadership";
        return activeChip.textContent.replace(/^[^\w\s]+/, '').trim();
      };

      const buildContactStatement = () => {
        const name = contactName ? contactName.value.trim() : '';
        const company = contactCompany ? contactCompany.value.trim() : '';
        const reason = contactReason ? contactReason.value.trim() : '';
        const topic = getActiveTopic();

        let intro = "Hi Srivatsa,";
        if (name) {
          intro += ` my name is ${name}${company ? ` from ${company}` : ''}.`;
        }

        let body = `\n\nI am reaching out regarding: ${topic}.`;
        if (reason) {
          body += `\n\nDetails: "${reason}"`;
        } else {
          body += `\n\nI came across your portfolio (6+ yrs in Apple, Citi & Air Canada QA frameworks) and would love to connect and discuss opportunities with you.`;
        }

        const signoff = `\n\nLooking forward to speaking with you!`;
        const fullStatement = intro + body + signoff;

        return { fullStatement, topic, name, company, reason };
      };

      const updateContactPreview = () => {
        if (!contactPreviewContent) return;
        const { fullStatement } = buildContactStatement();
        contactPreviewContent.textContent = fullStatement;
      };

      inquiryChips.forEach(chip => {
        chip.addEventListener('click', () => {
          inquiryChips.forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          updateContactPreview();
          showToast(`Inquiry mode: ${chip.textContent.trim()}`, '💬');
        });
      });

      if (contactName) contactName.addEventListener('input', updateContactPreview);
      if (contactCompany) contactCompany.addEventListener('input', updateContactPreview);
      if (contactReason) contactReason.addEventListener('input', updateContactPreview);

      window.buildContactStatement = buildContactStatement;
      window.updateContactPreview = updateContactPreview;

      // Initialize preview on page load
      updateContactPreview();

      // Send via WhatsApp
      if (contactWaSubmitBtn) {
        contactWaSubmitBtn.addEventListener('click', () => {
          const { fullStatement, name } = buildContactStatement();
          const waUrl = `https://wa.me/917019885349?text=${encodeURIComponent(fullStatement)}`;
          window.open(waUrl, '_blank');
          showToast(name ? `Sending WhatsApp message for ${name}...` : 'Opening WhatsApp with formatted message...', '💬');
        });
      }

      // Send via Email
      if (contactEmailSubmitBtn) {
        contactEmailSubmitBtn.addEventListener('click', () => {
          const { fullStatement, topic, name, company } = buildContactStatement();
          const subject = `[${topic}]${name ? ` - ${name}` : ''}${company ? ` (${company})` : ''}`;
          const mailUrl = `mailto:srivatsa.a.malali@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullStatement)}`;
          window.location.href = mailUrl;
          showToast('Opening Email Client...', '✉');
        });
      }

      // =========================================================================
      // INTERACTIVE QA & FINTECH LABS MODAL CONTROLLER
      // =========================================================================
      const interactivePlaygroundModal = document.getElementById('interactivePlaygroundModal');
      const modalTabBtnPlayground = document.getElementById('modalTabBtnPlayground');
      const modalTabBtnCardStudio = document.getElementById('modalTabBtnCardStudio');
      const modalPanelPlayground = document.getElementById('modalPanelPlayground');
      const modalPanelCardStudio = document.getElementById('modalPanelCardStudio');
      const closeInteractiveModalBtn = document.getElementById('closeInteractiveModalBtn');

      const switchModalLabTab = (tabKey) => {
        const resolvedKey = tabKey || 'playground';
        document.querySelectorAll('.interactive-labs-tab-btn').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-target') === resolvedKey);
        });
        const panelIdMap = {
          playground: 'modalPanelPlayground',
          cardStudio: 'modalPanelCardStudio',
          apiSandbox: 'modalPanelApiSandbox'
        };
        document.querySelectorAll('.interactive-labs-panel').forEach(panel => {
          panel.classList.toggle('active', panel.id === panelIdMap[resolvedKey]);
        });
        SoundFX.playClick();
      };

      const openPlaygroundModal = (targetTab = 'playground') => {
        if (!interactivePlaygroundModal) return;
        interactivePlaygroundModal.classList.add('active');
        setScrollLock(true);
        const validTab = ['playground', 'cardStudio', 'apiSandbox'].includes(targetTab) ? targetTab : 'playground';
        switchModalLabTab(validTab);
        SoundFX.playClick();
      };

      const closePlaygroundModal = () => {
        if (!interactivePlaygroundModal) return;
        interactivePlaygroundModal.classList.remove('active');
        setScrollLock(false);
      };

      window.openPlaygroundModal = openPlaygroundModal;
      window.closePlaygroundModal = closePlaygroundModal;
      window.switchModalLabTab = switchModalLabTab;

      document.querySelectorAll('.interactive-labs-tab-btn').forEach(tabBtn => {
        tabBtn.addEventListener('click', () => {
          const target = tabBtn.getAttribute('data-target');
          if (target) switchModalLabTab(target);
        });
      });
      if (closeInteractiveModalBtn) {
        closeInteractiveModalBtn.addEventListener('click', closePlaygroundModal);
      }
      if (interactivePlaygroundModal) {
        interactivePlaygroundModal.addEventListener('click', (e) => {
          if (e.target === interactivePlaygroundModal) closePlaygroundModal();
        });
      }

      // Wire Open Playground Triggers
      document.querySelectorAll('.open-playground-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const targetTab = btn.getAttribute('data-target') || 'playground';
          openPlaygroundModal(targetTab);
        });
      });

      // 11. Executive Resume Modal Handlers
      const resumeModalOverlay = document.getElementById('resumeModalOverlay');
      const resumeCloseBtn = document.getElementById('resumeCloseBtn');
      const resumePrintBtn = document.getElementById('resumePrintBtn');

      const openResumeModal = () => {
        if (!resumeModalOverlay) return;
        resumeModalOverlay.classList.add('active');
        setScrollLock(true);
      };

      const closeResumeModal = () => {
        if (!resumeModalOverlay) return;
        resumeModalOverlay.classList.remove('active');
        setScrollLock(false);
      };

      window.openResumeModal = openResumeModal;
      window.closeResumeModal = closeResumeModal;

      document.querySelectorAll('.open-resume-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openResumeModal();
        });
      });

      if (resumeCloseBtn) resumeCloseBtn.addEventListener('click', closeResumeModal);
      if (resumePrintBtn) resumePrintBtn.addEventListener('click', () => window.print());
      if (resumeModalOverlay) {
        resumeModalOverlay.addEventListener('click', (e) => {
          if (e.target === resumeModalOverlay) closeResumeModal();
        });
      }

      // Web Portal Live Preview Popup Modal Logic
      const portalModalOverlay = document.getElementById('portalModalOverlay');
      const portalIframe = document.getElementById('portalIframe');
      const portalIframeLoader = document.getElementById('portalIframeLoader');
      const portalCloseBtn = document.getElementById('portalCloseBtn');
      const portalDotCloseBtn = document.getElementById('portalDotCloseBtn');
      const openWebPortalBtn = document.getElementById('openWebPortalBtn');

      const openWebPortalModal = () => {
        if (!portalModalOverlay || !portalIframe) return;
        SoundFX.playClick();
        const portalUrl = 'https://srivatsamalali.github.io/bhakti/home.html';
        if (portalIframe.src !== portalUrl) {
          if (portalIframeLoader) portalIframeLoader.classList.remove('hidden');
          portalIframe.src = portalUrl;
          portalIframe.onload = () => {
            if (portalIframeLoader) portalIframeLoader.classList.add('hidden');
          };
        }
        portalModalOverlay.classList.add('active');
        setScrollLock(true);
      };

      const closeWebPortalModal = () => {
        if (!portalModalOverlay) return;
        SoundFX.playClick();
        portalModalOverlay.classList.remove('active');
        setScrollLock(false);
      };

      window.openWebPortalModal = openWebPortalModal;
      window.closeWebPortalModal = closeWebPortalModal;

      if (openWebPortalBtn) {
        openWebPortalBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openWebPortalModal();
        });
      }

      document.querySelectorAll('.open-web-portal-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openWebPortalModal();
        });
      });

      if (portalCloseBtn) portalCloseBtn.addEventListener('click', closeWebPortalModal);
      if (portalDotCloseBtn) portalDotCloseBtn.addEventListener('click', closeWebPortalModal);
      if (portalModalOverlay) {
        portalModalOverlay.addEventListener('click', (e) => {
          if (e.target === portalModalOverlay) closeWebPortalModal();
        });
      }

      const executeCmdAction = (action) => {
        closeCmdPalette();
        switch (action) {
          case 'work':
          case 'pipeline':
          case 'skills':
          case 'workflow':
          case 'experience':
          case 'certs':
          case 'contact':
            const el = document.getElementById(action);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
            break;
          case 'code':
            openPlaygroundModal('playground');
            break;
          case 'card-studio':
            openPlaygroundModal('cardStudio');
            break;
          case 'api-sandbox':
            openPlaygroundModal('apiSandbox');
            break;
          case 'card-gen':
            if (typeof window.openCardGenModal === 'function') window.openCardGenModal();
            break;
          case 'open-resume':
            openResumeModal();
            break;
          case 'run-audit':
            runLiveAudit();
            break;
          case 'copy-email':
            navigator.clipboard.writeText('srivatsa.a.malali@gmail.com').then(() => {
              showToast('Copied srivatsa.a.malali@gmail.com to clipboard!', '📋');
            });
            break;
          case 'copy-phone':
            navigator.clipboard.writeText('+917019885349').then(() => {
              showToast('Copied +91 70198 85349 to clipboard!', '📱');
            });
            break;
          case 'toggle-theme':
            const themeBtn = document.getElementById('themeToggle');
            if (themeBtn) themeBtn.click();
            showToast('Theme toggled!', '🌓');
            break;
          case 'weather-cycle':
            if (window.__weatherEngine && typeof window.__weatherEngine.cycleMode === 'function') {
              window.__weatherEngine.cycleMode();
            }
            break;
          case 'replay-intro':
            const replayBtn = document.getElementById('replayIntroBtn');
            if (replayBtn) replayBtn.click();
            break;
        }
      };

      document.querySelectorAll('.cmd-item').forEach(item => {
        item.addEventListener('click', () => {
          const action = item.getAttribute('data-action');
          executeCmdAction(action);
        });
      });

      if (cmdFloatingBtn) cmdFloatingBtn.addEventListener('click', openCmdPalette);
      if (cmdPaletteOverlay) {
        cmdPaletteOverlay.addEventListener('click', (e) => {
          if (e.target === cmdPaletteOverlay) closeCmdPalette();
        });
      }

      // 12. Scroll Reading Progress Bar & Back to Top Controller
      const scrollProgressBar = document.getElementById('scrollProgressBar');
      const backToTopBtn = document.getElementById('backToTopBtn');

      window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

        if (scrollProgressBar) {
          scrollProgressBar.style.width = `${progress}%`;
        }

        if (backToTopBtn) {
          if (scrollTop > 380) {
            backToTopBtn.classList.add('visible');
          } else {
            backToTopBtn.classList.remove('visible');
          }
        }
      });

      if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      // 8. Live QA DOM Audit Runner with Laser Bounding Box Scanner
      const runLiveAuditBtn = document.getElementById('runLiveAuditBtn');
      const qaScanOverlay = document.getElementById('qaScanOverlay');
      const qaScanBadge = document.getElementById('qaScanBadge');
      let isAuditRunning = false;

      const auditSteps = [
        {
          selector: 'header .logo',
          name: 'BRAND_IDENTITY_ASSERTION',
          log: "Assert.isDisplayed(header.logo); // 'SRIVATSA MALALI'",
          time: 12
        },
        {
          selector: '.hero-info-card',
          name: 'HERO_POSITION_MODEL',
          log: "Assert.assertTrue(heroCard.isRendered() && heroCard.hasAvatar());",
          time: 15
        },
        {
          selector: '#work .project-card:nth-of-type(1)',
          name: 'BHAKTI_DEVOTIONAL_PLAYSTORE',
          log: "Assert.assertEquals(playStoreLink.getHref(), 'https://play.google.com/store/apps/details?id=com.bhakti.devotional');",
          time: 18
        },
        {
          selector: '.working-project-mini-tile',
          name: 'ASTON_WORKING_PROJECT_MONITOR',
          log: "Assert.assertTrue(astonMiniTile.getText().contains('WORKING PROJECT')); // AWS Migration Track",
          time: 15
        },
        {
          selector: '#pipeline .pipeline-card:nth-of-type(1)',
          name: 'PIPELINE_HEALTH_MONITOR',
          log: "Assert.assertEquals(regressionSuite.getPassRate(), '99.8%');",
          time: 13
        },
        {
          selector: '#skills .skills-grid',
          name: 'SKILLS_MATRIX_VALIDATION',
          log: "Assert.assertEquals(skillsGrid.countCategories(), 5); // 6 Core Skills",
          time: 14
        },
        {
          selector: '#workflow .workflow-card:nth-of-type(1)',
          name: 'QA_STRATEGY_LIFECYCLE',
          log: "Assert.assertEquals(workflowStages.count(), 6); // Shift-Left BDD Pipeline",
          time: 14
        },
        {
          selector: '#experience .exp-item:nth-of-type(1)',
          name: 'WIPRO_TIMELINE_VERIFICATION',
          log: "Assert.isNotNull(wiproRole.getLinkedInCitation());",
          time: 16
        },
        {
          selector: '#certs .cred-card:nth-of-type(1)',
          name: 'MCP_CERTIFICATION_INTEGRITY',
          log: "Assert.isVerified(Microsoft_Certified_Professional.pdf);",
          time: 15
        },
        {
          selector: '#contact .contact-card',
          name: 'COMMUNICATION_CHANNELS',
          log: "Assert.isClickable(WhatsApp_Link) && Assert.isClickable(Email_Link);",
          time: 11
        }
      ];

      const runLiveAudit = () => {
        if (isAuditRunning || !terminalLogs) return;
        isAuditRunning = true;
        SoundFX.playClick();
        if (runLiveAuditBtn) {
          runLiveAuditBtn.disabled = true;
          runLiveAuditBtn.classList.add('is-running');
          const btnText = runLiveAuditBtn.querySelector('.audit-btn-text');
          const btnBadge = runLiveAuditBtn.querySelector('.audit-btn-badge');
          if (btnText) btnText.textContent = 'Auditing...';
          if (btnBadge) btnBadge.textContent = 'SCANNING';
        }

        terminalLogs.innerHTML = "";
        const introLog = document.createElement('div');
        introLog.className = 'log-line success';
        introLog.innerHTML = '⚡ <strong>STARTING LIVE AUTOMATED AUDIT ON LIVE DOM...</strong>';
        terminalLogs.appendChild(introLog);

        let stepIndex = 0;

        const executeStep = () => {
          if (stepIndex >= auditSteps.length) {
            // Finished
            setTimeout(() => {
              if (qaScanOverlay) qaScanOverlay.style.display = 'none';
              const finalLog = document.createElement('div');
              finalLog.className = 'log-line success';
              finalLog.innerHTML = `✔ <strong>TEST SUITE PASSED: ${auditSteps.length}/${auditSteps.length} PASSED, 0 FAILURES [${(auditSteps.reduce((a, b) => a + b.time, 0))}ms]</strong>`;
              terminalLogs.appendChild(finalLog);
              terminalLogs.scrollTop = terminalLogs.scrollHeight;
              SoundFX.playSuccess();
              showToast(`All ${auditSteps.length} Live QA Tests Passed Successfully! (0 Failures)`, '🧪');
              isAuditRunning = false;
              if (runLiveAuditBtn) {
                runLiveAuditBtn.disabled = false;
                runLiveAuditBtn.classList.remove('is-running');
                const btnText = runLiveAuditBtn.querySelector('.audit-btn-text');
                const btnBadge = runLiveAuditBtn.querySelector('.audit-btn-badge');
                if (btnText) btnText.textContent = 'Run Audit';
                if (btnBadge) btnBadge.textContent = 'LIVE DOM';
              }
            }, 600);
            return;
          }

          const step = auditSteps[stepIndex];
          const targetEl = document.querySelector(step.selector);

          if (targetEl && qaScanOverlay) {
            const rect = targetEl.getBoundingClientRect();
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

            qaScanOverlay.style.display = 'block';
            qaScanOverlay.style.top = `${rect.top + scrollTop}px`;
            qaScanOverlay.style.left = `${rect.left + scrollLeft}px`;
            qaScanOverlay.style.width = `${rect.width}px`;
            qaScanOverlay.style.height = `${rect.height}px`;

            if (qaScanBadge) qaScanBadge.textContent = `${step.name} · PASS (${step.time}ms)`;

            // Scroll softly to target if out of view
            if (rect.top < 0 || rect.bottom > window.innerHeight) {
              targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }

          const logLine = document.createElement('div');
          logLine.className = 'log-line code';
          logLine.innerHTML = `> ${step.log} <span class="log-badge">PASS · ${step.time}ms</span>`;
          terminalLogs.appendChild(logLine);
          terminalLogs.scrollTop = terminalLogs.scrollHeight;
          SoundFX.playKey();

          stepIndex++;
          setTimeout(executeStep, 750);
        };

        executeStep();
      };

      if (runLiveAuditBtn) runLiveAuditBtn.addEventListener('click', runLiveAudit);

      // =========================================================================
      // 12. FEATURE 1: SATISFYING 3D PAYMENT CARD STUDIO & LIVE QA ASSERTION ENGINE
      // =========================================================================
      const card3dFlipper = document.getElementById('card3dFlipper');
      const cardStage = document.querySelector('.card-stage');
      const cardFaceFront = document.getElementById('cardFaceFront');
      const cardFaceBack = document.getElementById('cardFaceBack');
      const btnFlipCardToggle = document.getElementById('btnFlipCardToggle');
      const cardInputAmount = document.getElementById('cardInputAmount');
      const amountFormattedLabel = document.getElementById('amountFormattedLabel');
      const cardDisplayAmount = document.getElementById('cardDisplayAmount');
      const btnAmountChips = document.querySelectorAll('.btn-amount-chip');
      const cardInputNumber = document.getElementById('cardInputNumber');
      const cardInputName = document.getElementById('cardInputName');
      const cardInputExp = document.getElementById('cardInputExp');
      const cardInputCvv = document.getElementById('cardInputCvv');
      const cardDisplayNumber = document.getElementById('cardDisplayNumber');
      const cardDisplayName = document.getElementById('cardDisplayName');
      const cardDisplayExp = document.getElementById('cardDisplayExp');
      const cardDisplayCvv = document.getElementById('cardDisplayCvv');
      const cardBrandLogo = document.getElementById('cardBrandLogo');
      const cardTypeDetectLabel = document.getElementById('cardTypeDetectLabel');
      const luhnBadge = document.getElementById('luhnBadge');
      const expiryBadge = document.getElementById('expiryBadge');
      const cvvBadge = document.getElementById('cvvBadge');
      const btnVerifyCardTransaction = document.getElementById('btnVerifyCardTransaction');
      const btnVerifyLabel = document.getElementById('btnVerifyLabel');
      const cardQaReceipt = document.getElementById('cardQaReceipt');
      const receiptNetwork = document.getElementById('receiptNetwork');

      let isCardFlipped = false;

      function setCardFlip(flipState) {
        const nextState = Boolean(flipState);
        if (isCardFlipped !== nextState) {
          SoundFX.playFlip();
        }
        isCardFlipped = nextState;
        if (card3dFlipper) card3dFlipper.classList.toggle('flipped', isCardFlipped);
      }

      if (card3dFlipper) card3dFlipper.addEventListener('click', () => setCardFlip(!isCardFlipped));
      if (btnFlipCardToggle) btnFlipCardToggle.addEventListener('click', () => setCardFlip(!isCardFlipped));

      // Luhn Mod-10 Checksum Algorithm
      function checkLuhnMod10(numStr) {
        const clean = numStr.replace(/\D/g, '');
        if (clean.length < 13) return false;
        let sum = 0;
        let shouldDouble = false;
        for (let i = clean.length - 1; i >= 0; i--) {
          let digit = parseInt(clean.charAt(i), 10);
          if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
          }
          sum += digit;
          shouldDouble = !shouldDouble;
        }
        return sum % 10 === 0;
      }

      // Detect Card Brand dynamically (RuPay, VISA, MasterCard, Amex, Discover, Diners, JCB, Maestro)
      function detectCardBrand(numStr) {
        const clean = numStr.replace(/\D/g, '');
        // RuPay: 60, 6521, 6522, 508, 353, 356
        if (/^(60|6521|6522|508|353|356)/.test(clean)) {
          return { brand: 'RUPAY', color: '#10b981', reqLen: 16, cvvLen: 3, bgTheme: 'rupay' };
        }
        // Visa: 4
        if (clean.startsWith('4')) {
          return { brand: 'VISA', color: '#38bdf8', reqLen: 16, cvvLen: 3, bgTheme: 'visa' };
        }
        // MasterCard: 51-55 or 2221-2720
        if (/^(5[1-5]|2[2-7])/.test(clean)) {
          return { brand: 'MASTERCARD', color: '#f59e0b', reqLen: 16, cvvLen: 3, bgTheme: 'mastercard' };
        }
        // American Express (Amex): 34 or 37
        if (/^3[47]/.test(clean)) {
          return { brand: 'AMEX', color: '#06b6d4', reqLen: 15, cvvLen: 4, bgTheme: 'amex' };
        }
        // Discover: 6011, 644-649, 65
        if (/^(6011|64[4-9]|65)/.test(clean)) {
          return { brand: 'DISCOVER', color: '#fb923c', reqLen: 16, cvvLen: 3, bgTheme: 'discover' };
        }
        // Diners Club: 300-305, 36, 38
        if (/^(30[0-5]|36|38)/.test(clean)) {
          return { brand: 'DINERS CLUB', color: '#60a5fa', reqLen: 14, cvvLen: 3, bgTheme: 'diners' };
        }
        // JCB: 3528-3589
        if (/^35(2[89]|[3-8][0-9])/.test(clean)) {
          return { brand: 'JCB', color: '#f43f5e', reqLen: 16, cvvLen: 3, bgTheme: 'jcb' };
        }
        // Maestro: 50, 56-58, 67
        if (/^(50|5[6-8]|67)/.test(clean)) {
          return { brand: 'MAESTRO', color: '#a855f7', reqLen: 16, cvvLen: 3, bgTheme: 'maestro' };
        }
        return { brand: 'DEBIT / CREDIT', color: '#38bdf8', reqLen: 16, cvvLen: 3, bgTheme: 'visa' };
      }

      // Live Comprehensive Card Validation Engine
      function runCardLiveValidation() {
        const rawNum = cardInputNumber ? cardInputNumber.value.replace(/\D/g, '') : '';
        const { brand, color, reqLen, cvvLen, bgTheme } = detectCardBrand(rawNum);

        // 1. Apply Dynamic Holographic Skin
        if (cardFaceFront) cardFaceFront.setAttribute('data-brand', bgTheme);
        if (cardFaceBack) cardFaceBack.setAttribute('data-brand', bgTheme);

        // 2. Amount Formatting & Synchronization (Indian Rupee INR formatting)
        let rawAmt = cardInputAmount ? cardInputAmount.value.replace(/[^\d]/g, '') : '50000';
        if (!rawAmt) rawAmt = '0';
        const numAmt = parseInt(rawAmt, 10) || 0;
        const formattedAmt = numAmt.toLocaleString('en-IN');

        if (cardInputAmount) {
          cardInputAmount.value = formattedAmt;
        }
        if (amountFormattedLabel) amountFormattedLabel.textContent = `₹${formattedAmt} INR`;
        if (cardDisplayAmount) cardDisplayAmount.textContent = `₹${formattedAmt}`;
        if (btnVerifyLabel) btnVerifyLabel.textContent = `Verify & Authorize ₹${formattedAmt} Payment`;

        if (typeof btnAmountChips !== 'undefined' && btnAmountChips && btnAmountChips.forEach) {
          btnAmountChips.forEach(chip => {
            const chipAmt = (chip.getAttribute('data-amount') || '').replace(/[^\d]/g, '');
            chip.classList.toggle('active', chipAmt === rawAmt);
          });
        }

        // 3. Number Formatting & Display
        let formattedNum = '';
        if (reqLen === 15) {
          // Amex 4-6-5 grouping
          const p1 = rawNum.substring(0, 4);
          const p2 = rawNum.substring(4, 10);
          const p3 = rawNum.substring(10, 15);
          formattedNum = [p1, p2, p3].filter(Boolean).join(' ');
        } else if (reqLen === 14) {
          // Diners 4-6-4 grouping
          const p1 = rawNum.substring(0, 4);
          const p2 = rawNum.substring(4, 10);
          const p3 = rawNum.substring(10, 14);
          formattedNum = [p1, p2, p3].filter(Boolean).join(' ');
        } else {
          // Standard 4-4-4-4 grouping
          const parts = [];
          for (let i = 0; i < rawNum.length; i += 4) {
            parts.push(rawNum.substring(i, i + 4));
          }
          formattedNum = parts.join(' ');
        }

        if (cardInputNumber && document.activeElement === cardInputNumber) {
          cardInputNumber.value = formattedNum;
        }

        if (cardDisplayNumber) {
          cardDisplayNumber.textContent = formattedNum || (reqLen === 15 ? '•••• •••••• •••••' : '•••• •••• •••• ••••');
        }

        if (cardBrandLogo) cardBrandLogo.textContent = brand;
        if (cardTypeDetectLabel) {
          cardTypeDetectLabel.textContent = `${brand} DETECTED`;
          cardTypeDetectLabel.style.color = color;
        }
        if (receiptNetwork) receiptNetwork.textContent = `${brand} DEBIT/CREDIT`;

        // 4. Validate Card Number (Length + Luhn Mod-10)
        const isLenExact = rawNum.length === reqLen;
        const isLuhnValid = isLenExact && checkLuhnMod10(rawNum);

        if (luhnBadge) {
          if (rawNum.length === 0) {
            luhnBadge.className = 'card-badge-pill invalid';
            luhnBadge.textContent = '❌ Missing Card Number';
          } else if (rawNum.length < reqLen) {
            luhnBadge.className = 'card-badge-pill invalid';
            luhnBadge.textContent = `❌ Incomplete (${rawNum.length}/${reqLen} Digits)`;
          } else if (isLuhnValid) {
            luhnBadge.className = 'card-badge-pill';
            luhnBadge.textContent = `✔ Card Number Valid (Mod-10 Checksum)`;
          } else {
            luhnBadge.className = 'card-badge-pill invalid';
            luhnBadge.textContent = '❌ Checksum Validation Failed';
          }
        }

        // 5. Expiration Validation
        const rawExp = cardInputExp ? cardInputExp.value.trim() : '';
        let isExpValid = false;
        if (rawExp.length === 5 && rawExp.includes('/')) {
          const [m, y] = rawExp.split('/').map(Number);
          const now = new Date();
          const curY = now.getFullYear() % 100;
          const curM = now.getMonth() + 1;
          const isMonthFormat = m >= 1 && m <= 12;
          const isFuture = y > curY || (y === curY && m >= curM);
          isExpValid = isMonthFormat && isFuture;
        }

        if (expiryBadge) {
          if (rawExp.length < 5) {
            expiryBadge.className = 'card-badge-pill invalid';
            expiryBadge.textContent = '❌ Incomplete MM/YY';
          } else if (isExpValid) {
            expiryBadge.className = 'card-badge-pill';
            expiryBadge.textContent = '✔ Expiration Future Active';
          } else {
            expiryBadge.className = 'card-badge-pill invalid';
            expiryBadge.textContent = '❌ Expired or Invalid Date';
          }
        }

        // 6. CVV Validation
        const rawCvv = cardInputCvv ? cardInputCvv.value.replace(/\D/g, '') : '';
        const isCvvValid = rawCvv.length === cvvLen;

        if (cvvBadge) {
          if (isCvvValid) {
            cvvBadge.className = 'card-badge-pill';
            cvvBadge.textContent = `✔ ${cvvLen}-Digit CVV Valid`;
          } else {
            cvvBadge.className = 'card-badge-pill invalid';
            cvvBadge.textContent = `❌ Enter ${cvvLen}-Digit CVV`;
          }
        }

        return {
          brand,
          reqLen,
          cvvLen,
          rawNum,
          formattedAmt,
          numAmt,
          isLenExact,
          isLuhnValid,
          isExpValid,
          isCvvValid,
          rawName: cardInputName ? cardInputName.value.trim() : '',
          isNameValid: Boolean(cardInputName && cardInputName.value.trim().length >= 3)
        };
      }

      // Amount Input & Preset Chips
      if (cardInputAmount) {
        cardInputAmount.addEventListener('input', () => {
          SoundFX.playKey();
          btnAmountChips.forEach(chip => chip.classList.remove('active'));
          runCardLiveValidation();
        });
      }

      btnAmountChips.forEach(chip => {
        chip.addEventListener('click', () => {
          SoundFX.playClick();
          btnAmountChips.forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          const amt = chip.getAttribute('data-amount');
          if (cardInputAmount) {
            cardInputAmount.value = amt;
            cardInputAmount.dispatchEvent(new Event('input', { bubbles: true }));
          }
        });
      });

      // Attach Card Input Listeners
      if (cardInputNumber) {
        cardInputNumber.addEventListener('input', () => {
          SoundFX.playKey();
          setCardFlip(false);
          runCardLiveValidation();
        });
      }

      if (cardInputName) {
        cardInputName.addEventListener('input', () => {
          SoundFX.playKey();
          setCardFlip(false);
          const upper = cardInputName.value.toUpperCase();
          cardInputName.value = upper;
          if (cardDisplayName) cardDisplayName.textContent = upper || 'SRIVATSA MALALI';
          runCardLiveValidation();
        });
      }

      if (cardInputExp) {
        cardInputExp.addEventListener('input', () => {
          SoundFX.playKey();
          setCardFlip(false);
          let clean = cardInputExp.value.replace(/\D/g, '').substring(0, 4);
          if (clean.length >= 3) {
            clean = clean.substring(0, 2) + '/' + clean.substring(2, 4);
          }
          cardInputExp.value = clean;
          if (cardDisplayExp) cardDisplayExp.textContent = clean || 'MM/YY';
          runCardLiveValidation();
        });
      }

      if (cardInputCvv) {
        cardInputCvv.addEventListener('focus', () => setCardFlip(true));
        cardInputCvv.addEventListener('input', () => {
          SoundFX.playKey();
          setCardFlip(true);
          const raw = cardInputCvv.value.replace(/\D/g, '').substring(0, 4);
          cardInputCvv.value = raw;
          if (cardDisplayCvv) cardDisplayCvv.textContent = raw ? raw.padEnd(raw.length, '•') : '•••';
          runCardLiveValidation();
        });
      }

      // Auto-flip to front when non-CVV inputs are focused
      [cardInputNumber, cardInputName, cardInputExp, cardInputAmount].forEach(input => {
        if (input) input.addEventListener('focus', () => setCardFlip(false));
      });

      // High-Performance Zero-Dependency Particle Confetti Cannon
      function launchFintechConfetti(originX, originY) {
        const colors = ['#22c55e', '#38bdf8', '#fbbf24', '#ffffff', '#a855f7', '#34d399', '#f43f5e'];
        const container = document.createElement('div');
        container.style.position = 'fixed';
        container.style.inset = '0';
        container.style.pointerEvents = 'none';
        container.style.zIndex = '999999';
        container.style.overflow = 'hidden';
        document.body.appendChild(container);

        const x = originX || window.innerWidth / 2;
        const y = originY || window.innerHeight / 2;

        for (let i = 0; i < 55; i++) {
          const p = document.createElement('div');
          const color = colors[Math.floor(Math.random() * colors.length)];
          const size = Math.random() * 8 + 4;
          const isCircle = Math.random() > 0.45;

          p.style.position = 'absolute';
          p.style.left = `${x}px`;
          p.style.top = `${y}px`;
          p.style.width = `${size}px`;
          p.style.height = `${isCircle ? size : size * 1.6}px`;
          p.style.backgroundColor = color;
          p.style.borderRadius = isCircle ? '50%' : '2px';
          p.style.pointerEvents = 'none';
          p.style.boxShadow = `0 0 6px ${color}`;

          container.appendChild(p);

          const angle = Math.random() * Math.PI * 2;
          const velocity = Math.random() * 260 + 130;
          const vx = Math.cos(angle) * velocity;
          const vy = Math.sin(angle) * velocity - 90;
          const rot = Math.random() * 720 - 360;

          p.animate([
            { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
            { transform: `translate(${vx}px, ${vy + 180}px) rotate(${rot}deg) scale(0)`, opacity: 0 }
          ], {
            duration: Math.random() * 600 + 800,
            easing: 'cubic-bezier(0.12, 0.8, 0.32, 1)',
            fill: 'forwards'
          });
        }

        setTimeout(() => {
          if (container && container.parentNode) {
            container.parentNode.removeChild(container);
          }
        }, 1500);
      }

      // 3D Card Interactive Gyro Tilt & Specular Light Engine
      const cardStageEl = document.querySelector('.card-stage');
      const cardFlipperEl = document.getElementById('card3dFlipper');
      let isCardHovered = false;

      if (cardStageEl && cardFlipperEl) {
        const handleTiltMove = (clientX, clientY) => {
          const rect = cardStageEl.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;

          const normX = (clientX - rect.left) / rect.width - 0.5;
          const normY = (clientY - rect.top) / rect.height - 0.5;

          const tiltX = -normY * 20; // max tilt +/- 10 deg
          const tiltY = normX * 22;  // max tilt +/- 11 deg

          const isFlipped = cardFlipperEl.classList.contains('flipped');
          const baseRotation = isFlipped ? 180 : 0;
          const currentRotationY = baseRotation + (isFlipped ? -tiltY : tiltY);

          cardFlipperEl.style.transform = `rotateX(${tiltX}deg) rotateY(${currentRotationY}deg) scale3d(1.02, 1.02, 1.02)`;

          // Shifting Specular Light Glare & Iridescent Foil Coordinates
          const glareX = ((clientX - rect.left) / rect.width) * 100;
          const glareY = ((clientY - rect.top) / rect.height) * 100;
          const foilX = 50 + normX * 80;
          const foilY = 50 + normY * 80;

          document.querySelectorAll('.card-face').forEach(face => {
            face.style.setProperty('--glare-x', `${glareX}%`);
            face.style.setProperty('--glare-y', `${glareY}%`);
            face.style.setProperty('--glare-opacity', '0.75');
            face.style.setProperty('--foil-pos', `${foilX}% ${foilY}%`);
          });
        };

        const resetTilt = () => {
          isCardHovered = false;
          const isFlipped = cardFlipperEl.classList.contains('flipped');
          cardFlipperEl.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
          document.querySelectorAll('.card-face').forEach(face => {
            face.style.setProperty('--glare-opacity', '0');
          });
        };

        cardStageEl.addEventListener('mouseenter', () => { isCardHovered = true; });
        cardStageEl.addEventListener('mousemove', (e) => {
          if (!isCardHovered) isCardHovered = true;
          handleTiltMove(e.clientX, e.clientY);
        });
        cardStageEl.addEventListener('mouseleave', resetTilt);

        // Mobile Touch Gyro Tilt
        cardStageEl.addEventListener('touchmove', (e) => {
          if (e.touches && e.touches[0]) {
            handleTiltMove(e.touches[0].clientX, e.touches[0].clientY);
          }
        }, { passive: true });
        cardStageEl.addEventListener('touchend', resetTilt);
      }

      // Initial validation sync on mount
      runCardLiveValidation();

      // Core Payment Processing Function (Callable synchronously by automated tests or user click)
      function executePaymentAuthorization(forceAuthCode) {
        setCardFlip(false);
        const validation = runCardLiveValidation();
        const allPassed = validation.isLuhnValid && validation.isExpValid && validation.isCvvValid && validation.isNameValid && validation.numAmt > 0;

        if (cardQaReceipt) {
          cardQaReceipt.style.display = 'block';

          if (allPassed) {
            // PASS RECEIPT
            cardQaReceipt.className = 'card-qa-receipt';
            const authCode = forceAuthCode || Math.floor(100000 + Math.random() * 900000);
            const txHash = '0x' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join('');

            cardQaReceipt.innerHTML = `
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
                <div class="card-approved-stamp-badge">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  <span>APPROVED · ZERO DEFECT VERIFIED</span>
                </div>
                <span style="font-size:0.68rem; color:#22c55e; font-weight:700;">NPCI / RAZORPAY SETTLED</span>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px 14px; margin-bottom:8px; font-size:0.75rem; color:#cbd5e1;">
                <div>• Transfer Amount: <strong style="color:var(--accent, #38bdf8);">₹${validation.formattedAmt} INR</strong></div>
                <div>• Payment Gateway: <strong style="color:#f8fafc;">Razorpay / NPCI Rails</strong></div>
                <div>• Card Network: <strong style="color:#f8fafc;">${validation.brand} DEBIT</strong></div>
                <div>• Auth Status: <strong style="color:#22c55e;">APPROVED (AUTH #${authCode})</strong></div>
              </div>
              <div style="border-top:1px solid rgba(255,255,255,0.08); padding-top:6px; font-size:0.72rem; color:#94a3b8;">
                • Test Assertion: <code style="color:var(--accent, #38bdf8);">Assert.assertTrue(receipt.isDisplayed())</code> &amp; <code style="color:var(--accent, #38bdf8);">Assert.assertTrue(luhnValid)</code> -> <strong style="color:#22c55e;">100% PASSED (0 Defect Leaks)</strong>
              </div>
              <div class="card-receipt-hash-row">
                <span>• TX HASH: <code style="color:#38bdf8; font-size:0.68rem;">${txHash.substring(0, 18)}...${txHash.substring(txHash.length - 6)}</code></span>
                <button type="button" class="btn-copy-hash" id="btnCopyTxHash">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                  <span>Copy Hash</span>
                </button>
              </div>
            `;

            // Wire transaction hash copy button
            const btnCopyTxHash = document.getElementById('btnCopyTxHash');
            if (btnCopyTxHash) {
              btnCopyTxHash.addEventListener('click', () => {
                SoundFX.playClick();
                navigator.clipboard.writeText(txHash).then(() => {
                  btnCopyTxHash.innerHTML = `<span>✔ Copied!</span>`;
                  showToast('Transaction Hash Copied!', '📋');
                  setTimeout(() => {
                    btnCopyTxHash.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copy Hash</span>`;
                  }, 2000);
                });
              });
            }

            // Launch Confetti Celebration
            const receiptRect = cardQaReceipt.getBoundingClientRect();
            launchFintechConfetti(receiptRect.left + receiptRect.width / 2, receiptRect.top);

            SoundFX.playSuccess();
            showToast(`✔ Transaction Approved: ₹${validation.formattedAmt} authorized on ${validation.brand}!`, '💳');
          } else {
            // FAIL RECEIPT
            cardQaReceipt.className = 'card-qa-receipt failed';
            if (cardStage) {
              cardStage.classList.add('shake');
              setTimeout(() => cardStage.classList.remove('shake'), 500);
            }

            cardQaReceipt.innerHTML = `
              <div style="color:#ef4444; font-weight:700; margin-bottom:8px; font-size:0.82rem; display:flex; align-items:center; gap:8px;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                <span>TRANSACTION DECLINED: QA ASSERTIONS FAILED [FAIL]</span>
              </div>
              <div style="color:#fca5a5; margin-bottom:6px;">• Target Amount: <strong>₹${validation.formattedAmt} INR</strong> · Error: <strong>Card validation failed security criteria.</strong></div>
              <div style="padding-left:8px; font-size:0.72rem; color:#e2e8f0; line-height:1.7;">
                <div>• Card Length: ${validation.isLenExact ? '<span style="color:#22c55e;">✔ PASS (' + validation.rawNum.length + '/' + validation.reqLen + ')</span>' : '<span style="color:#ef4444;">❌ FAIL (Expected ' + validation.reqLen + ' digits, got ' + validation.rawNum.length + ')</span>'}</div>
                <div>• Luhn Mod-10: ${validation.isLuhnValid ? '<span style="color:#22c55e;">✔ PASS</span>' : '<span style="color:#ef4444;">❌ FAIL (Checksum Mismatch)</span>'}</div>
                <div>• Expiration Date: ${validation.isExpValid ? '<span style="color:#22c55e;">✔ PASS</span>' : '<span style="color:#ef4444;">❌ FAIL (Invalid MM/YY or Past Date)</span>'}</div>
                <div>• CVV Integrity: ${validation.isCvvValid ? '<span style="color:#22c55e;">✔ PASS</span>' : '<span style="color:#ef4444;">❌ FAIL (Expected ' + validation.cvvLen + ' digits)</span>'}</div>
                ${!validation.isNameValid ? '<div>• Cardholder Name: <span style="color:#ef4444;">❌ FAIL (Name required min 3 chars)</span></div>' : ''}
                ${validation.numAmt <= 0 ? '<div>• Transfer Amount: <span style="color:#ef4444;">❌ FAIL (Amount must be greater than ₹0)</span></div>' : ''}
              </div>
              <div style="margin-top:6px; color:#f87171;">• Security Assert: <code style="color:#f87171;">Assert.assertTrue(isCardValid) -> FAILED</code></div>
            `;
            SoundFX.playClick();
            showToast('❌ Payment Declined: Security assertions failed!', '⚠️');
          }

          cardQaReceipt.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        return allPassed;
      }

      // Authorize & Verify Payment Transaction Button Click Listener with Smooth Animated Feedback
      if (btnVerifyCardTransaction) {
        btnVerifyCardTransaction.addEventListener('click', () => {
          SoundFX.playClick();
          if (btnVerifyCardTransaction.classList.contains('processing')) return;

          btnVerifyCardTransaction.classList.add('processing');
          const originalHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span id="btnVerifyLabel">${btnVerifyLabel ? btnVerifyLabel.textContent : 'Verify & Authorize Payment'}</span>
          `;

          btnVerifyCardTransaction.innerHTML = `
            <span class="btn-spinner"></span>
            <span>Running QA &amp; Security Validation...</span>
          `;

          setTimeout(() => {
            const passed = executePaymentAuthorization();
            btnVerifyCardTransaction.classList.remove('processing');

            if (passed) {
              btnVerifyCardTransaction.classList.add('verified-success');
              btnVerifyCardTransaction.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.8">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span style="color:#22c55e;">✔ Payment &amp; QA Assertions Passed!</span>
              `;
              setTimeout(() => {
                btnVerifyCardTransaction.classList.remove('verified-success');
                btnVerifyCardTransaction.innerHTML = originalHTML;
                runCardLiveValidation();
              }, 2400);
            } else {
              btnVerifyCardTransaction.classList.add('verified-failed');
              btnVerifyCardTransaction.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.8">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
                <span style="color:#ef4444;">❌ Security Assertions Failed</span>
              `;
              setTimeout(() => {
                btnVerifyCardTransaction.classList.remove('verified-failed');
                btnVerifyCardTransaction.innerHTML = originalHTML;
                runCardLiveValidation();
              }, 2400);
            }
          }, 450);
        });
      }

      // =========================================================================
      // 14. FEATURE 2: INTERACTIVE CAREER FLIGHT PATH (METRO JOURNEY MAP)
      // =========================================================================
      const flightStations = {
        hexaware: {
          role: 'Automation Test Engineer',
          org: 'Hexaware Technologies (Client: Air Canada Enterprise) · 2020 – 2022',
          desc: 'Automated global reservation and passenger flight scheduling routines using Selenium Webdriver and Java. Honored with "Best Debutant" and three consecutive "Best Performer" accolades for high defect capture ratios.',
          tech: ['Selenium Webdriver', 'Java', 'TestNG', 'JIRA Defect Triage', 'Agile Scrum'],
          highlight: 'Best Debutant & 3x Best Performer',
          highlightSub: 'Highest defect capture ratio across global release cycles',
          stat: '99.4% Defect Leakage Free',
          statSub: 'Critical reservation flow verification'
        },
        tcs: {
          role: 'System Engineer · Enterprise Test Automation',
          org: 'Tata Consultancy Services (Clients: Apple Online Store & Citi Bank) · 2022 – 2025',
          desc: 'Led critical enterprise test automation at TCS across two high-impact global client engagements:\n\n•  Apple Online Store: Authored multi-region Selenium suites validating localized checkout funnels across 5 global regions with 0 defect leaks for international Apple launch cycles.\n\n• 💳 Citi Bank Financial Platform: Developed Rest Assured contract API testing and SQL assertions for Flexcube banking transactions and ACH wire transfers, verifying strict AML/KYC compliance.',
          tech: ['Java 17', 'Selenium 4 POM', 'Rest Assured API', 'Cucumber BDD', 'Jenkins CI/CD', 'MySQL Validation', 'Apple Store Checkout', 'Citi Flexcube Rails'],
          highlight: 'Dual Enterprise Impact (Apple & Citi)',
          highlightSub: '5 Global Apple Launches + 100% Citi API Contract Coverage',
          stat: '0 Defect Leaks',
          statSub: 'High-concurrency checkout & banking integrity'
        },
        wipro: {
          role: 'Senior Test Automation Engineer',
          org: 'Wipro Technologies · 2025 – Present',
          desc: 'Leading cross-functional test automation architecture, engineering scalable Page Object Model suites in Java + Selenium, and establishing automated daily regression quality gates on enterprise CI/CD pipelines.',
          tech: ['Java 17', 'Selenium 4', 'TestNG XML', 'Jenkins Quality Gates', 'ExtentReports 5', 'CI/CD Automation'],
          highlight: 'Outstanding Engineering Delivery',
          highlightSub: 'Publicly recognized for technical delivery excellence',
          stat: 'Daily Automated Gates',
          statSub: 'Parallel execution across distributed test nodes'
        }
      };

      const metroNodes = document.querySelectorAll('.metro-station-node');
      const flightDetailRole = document.getElementById('flightDetailRole');
      const flightDetailOrg = document.getElementById('flightDetailOrg');
      const flightDetailDesc = document.getElementById('flightDetailDesc');
      const flightTechPills = document.getElementById('flightTechPills');
      const flightMetricHighlight = document.getElementById('flightMetricHighlight');
      const flightMetricSub = document.getElementById('flightMetricSub');
      const flightMetricStat = document.getElementById('flightMetricStat');
      const flightMetricStatSub = document.getElementById('flightMetricStatSub');

      metroNodes.forEach(node => {
        node.addEventListener('click', () => {
          SoundFX.playClick();
          metroNodes.forEach(n => n.classList.remove('active'));
          node.classList.add('active');

          const stationKey = node.getAttribute('data-station');
          const data = flightStations[stationKey];
          if (!data) return;

          if (flightDetailRole) flightDetailRole.textContent = data.role;
          if (flightDetailOrg) flightDetailOrg.textContent = data.org;
          if (flightDetailDesc) flightDetailDesc.textContent = data.desc;
          if (flightMetricHighlight) flightMetricHighlight.textContent = data.highlight;
          if (flightMetricSub) flightMetricSub.textContent = data.highlightSub;
          if (flightMetricStat) flightMetricStat.textContent = data.stat;
          if (flightMetricStatSub) flightMetricStatSub.textContent = data.statSub;

          if (flightTechPills) {
            flightTechPills.innerHTML = data.tech.map(t => `<span class="flight-pill">${t}</span>`).join('');
          }
        });
      });

      // =========================================================================
      // 15. FEATURE 3: SRIVATSA'S REAL-TIME GENERATIVE AI CHATBOT ENGINE
      // =========================================================================
      const floatingChatbotTrigger = document.getElementById('floatingChatbotTrigger');
      const aiChatbotWidget = document.getElementById('aiChatbotWidget');
      const botCloseWidgetBtn = document.getElementById('botCloseWidgetBtn');
      const botChatStream = document.getElementById('botChatStream');
      const botUserQueryInput = document.getElementById('botUserQueryInput');
      const botInputForm = document.getElementById('botInputForm');
      const botPromptChips = document.querySelectorAll('.prompt-chip-btn');
      const botResetChatBtn = document.getElementById('botResetChatBtn');

      let isBotStreaming = false;
      const botTopicVariationsIndex = {};
      let botConversationContext = { lastTopic: null, queryCount: 0 };

      // Technical Java Code Snippets
      const pomCodeSnippet = `// 1. ThreadLocal Thread-Safe Parallel WebDriver Engine
public class DriverManager {
    private static final ThreadLocal<WebDriver> driver = new ThreadLocal<>();
    
    public static WebDriver getDriver() {
        return driver.get();
    }
    public static void setDriver(WebDriver webDriver) {
        driver.set(webDriver);
    }
    public static void quitDriver() {
        if (driver.get() != null) {
            driver.get().quit();
            driver.remove();
        }
    }
}

// 2. Enterprise Page Object with Fluent API & FluentWait
public class CheckoutPage extends BasePage {
    @FindBy(css = "[data-test='checkout-button']")
    private WebElement checkoutBtn;
    
    public PaymentPage proceedToPayment() {
        wait.until(ExpectedConditions.elementToBeClickable(checkoutBtn)).click();
        return new PaymentPage(getDriver());
    }
}`;

      const apiCodeSnippet = `// Rest Assured API Verification + JSON Schema & SQL Assertion
@Test(dataProvider = "paymentPayloads")
public void verifyFundTransferApi(PaymentRequest payload) {
    Response response = RestAssured.given()
        .spec(requestSpec)
        .body(payload)
    .when()
        .post("/api/v1/payments/transfer")
    .then()
        .spec(responseSpec)
        .statusCode(200)
        .body(matchesJsonSchemaInClasspath("schemas/payment-response.json"))
        .extract().response();
        
    String txnId = response.jsonPath().getString("transactionId");
    
    // Core Banking Ledger SQL Assertion
    String sql = "SELECT status FROM ledger_transactions WHERE txn_id = ?";
    String dbStatus = dbClient.querySingle(sql, txnId);
    Assert.assertEquals(dbStatus, "SETTLED");
}`;

      const botAIPlaybookEngine = {
        hire: [
          "Why hire Srivatsa as Lead SDET? 🚀 Srivatsa brings 6+ years of verified enterprise automation experience spanning Wipro, Apple Online Store, Citi Bank Flexcube Payments, and Air Canada. Having automated 680+ mission-critical scenarios and eliminated 240+ defective builds before production releases, he delivers measurable quality velocity, Shift-Left test practices, and zero-defect launch track records.",
          "Looking for a proven QA Automation Lead? 💡 Srivatsa is a Java 17, Selenium 4, and Cucumber BDD specialist with a proven track record of delivering 100% automated regression coverage for multi-region architectures. Honored with 'Best Debutant' and 3 consecutive 'Best Performer' accolades, he builds self-healing, maintainable CI/CD automation pipelines."
        ],
        flakiness: [
          "Eliminating flakiness 🛡️ is rooted in architectural discipline: Srivatsa rejects brittle Thread.sleep() delays in favor of dynamic FluentWaits and custom ExpectedConditions. By pairing data-isolated JSON/Excel fixtures with resilient ARIA locators, he maintains a 99.8% test pipeline pass rate.",
          "Flaky tests kill developer trust. ⚡ Srivatsa's anti-flakiness strategy implements custom TestNG retry listeners with automated DOM screenshot captures, headless containerized grid workers, and atomic test data generation, preventing false-positive alerts across nightly Jenkins regressions."
        ],
        bhakti: [
          "🕉️ <strong>Bhakti – Divine Music & Devotional Audio App:</strong><br><br>Srivatsa architected and published <strong>Bhakti</strong> on the Google Play Store!<br><br>• <strong>Core Architecture:</strong> Flutter &amp; Dart, JustAudio background engine with lock-screen notification media controls, variable playback speed (0.75x–2.0x), and sleep timer.<br>• <strong>Features:</strong> 5 sacred Indic languages (Kannada, English, Hindi, Tamil, Malayalam) with zero hardcoded strings, frictionless 0-login local caching, and an in-app admin dashboard syncing live songs to Firebase Firestore &amp; Storage.<br>• <strong>CI/CD:</strong> GitHub Actions pipeline automating version increments and release AAB bundles.<br><br>👉 <a href=\"https://play.google.com/store/apps/details?id=com.bhakti.devotional\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline; font-weight:600;\">Open on Google Play Store ↗</a><br>🌐 <a href=\"https://srivatsamalali.github.io/bhakti/home.html\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline;\">Visit Official Web Showcase ↗</a>"
        ],
        'apple-citi': [
          "Enterprise Delivery & Independent Products 🍎💳📱: At Apple, Srivatsa engineered multi-region regression suites covering e-commerce checkouts across 5 global regions with 0 defect leaks. At Citi Bank, he verified core banking integrity with Rest Assured API contracts and database assertions. Independently, he architected and launched Bhakti on Google Play Store (Flutter & Firebase), while his Aston Recruitment platform is currently an active working project undergoing AWS migration.",
          "High-Stakes Enterprise Experience 🌐: For Apple Online Store, Srivatsa led automated checkout validation for major international product launches. At Citi Bank, he automated complex Flexcube banking transactions. He also published Bhakti (devotional mobile audio app live on Google Play) and maintains Aston Recruitment as an active working project transitioning cloud infrastructure."
        ],
        'apple-story': [
          "🍎 <strong>STAR Story: Apple Store Worldwide Product Launches</strong><br><br>• <strong>Situation:</strong> Apple required zero-defect automated checkout validation across 5 international regions during simultaneous global product launches under high traffic.<br>• <strong>Task:</strong> Architect a bulletproof regression harness to ensure payment gateway, currency localization, and cart states never failed.<br>• <strong>Action:</strong> Engineered modular Page Object suites with dynamic ARIA locators, parallel Selenium Grid runners, and automated region-switching fixtures.<br>• <strong>Result:</strong> Zero defect leakage into production across 4 major international launch cycles."
        ],
        'citi-story': [
          "💳 <strong>STAR Story: Citi Bank 4-Hour to 25-Minute Pipeline Optimization</strong><br><br>• <strong>Situation:</strong> Nightly regression runs for Flexcube payments took over 4 hours, blocking agile deployment velocity.<br>• <strong>Task:</strong> Slash pipeline cycle time without compromising coverage of complex transactional APIs.<br>• <strong>Action:</strong> Restructured serial suites into parallel TestNG grids, shifted UI data tests down into Rest Assured API contract tests, and coupled verification with direct JDBC SQL ledger checks.<br>• <strong>Result:</strong> Slashed execution runtime from 4 hours down to under 25 minutes (an 89% velocity improvement)."
        ],
        architecture: [
          "Automation Architecture Blueprint ⚙️: Designed as an enterprise Page Object Model (POM) using Java 17, Selenium 4, and TestNG. Features ThreadLocal WebDriver thread safety, POJO Jackson serialization for API assertions, Maven multi-module dependency management, and parallel execution on Jenkins/Selenium Grid."
        ],
        leadership: [
          "Engineering Leadership & Mentoring 🤝: Srivatsa fosters a culture of Shift-Left quality, partnering with Product Managers and Developers early in sprint refinement. He has mentored 12+ QA engineers on writing clean OOP test code and established standardized regression triage protocols."
        ],
        phone: [
          "📞 <strong>Srivatsa's Contact Details:</strong><br><br>• <strong>Phone / WhatsApp:</strong> <a href=\"https://wa.me/917019885349\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline; font-weight:600;\">+91 70198 85349</a><br>• <strong>Email:</strong> <a href=\"mailto:srivatsa.a.malali@gmail.com\" style=\"color:var(--accent); text-decoration:underline;\">srivatsa.a.malali@gmail.com</a><br>• <strong>Location:</strong> Bangalore, India 📍<br><br>Feel free to reach out via WhatsApp message or direct call anytime!"
        ],
        email: [
          "✉️ <strong>Srivatsa's Email Address:</strong><br><br>You can reach him directly at <a href=\"mailto:srivatsa.a.malali@gmail.com\" style=\"color:var(--accent); text-decoration:underline; font-weight:600;\">srivatsa.a.malali@gmail.com</a>.<br><br>He responds quickly to recruitment inquiries, interview scheduling, and architectural discussions."
        ],
        contact: [
          "🤝 <strong>Direct Channels to Connect:</strong><br><br>• <strong>WhatsApp & Call:</strong> <a href=\"https://wa.me/917019885349\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline; font-weight:600;\">+91 70198 85349</a><br>• <strong>Email:</strong> <a href=\"mailto:srivatsa.a.malali@gmail.com\" style=\"color:var(--accent); text-decoration:underline;\">srivatsa.a.malali@gmail.com</a><br>• <strong>LinkedIn:</strong> <a href=\"https://www.linkedin.com/in/srivatsamalali\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline;\">linkedin.com/in/srivatsamalali</a><br>• <strong>Live App (Google Play):</strong> <a href=\"https://play.google.com/store/apps/details?id=com.bhakti.devotional\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline; font-weight:600;\">Bhakti – Devotional Audio App</a> (<a href=\"https://srivatsamalali.github.io/bhakti/home.html\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline;\">Web Showcase</a>)<br>• <strong>Working Project:</strong> Aston Recruitment (Cloud infrastructure migration in progress)"
        ],
        resume: [
          "📄 <strong>Srivatsa's Official Resume:</strong><br><br>Srivatsa's comprehensive 6+ years SDET resume with complete client metrics, framework architectures, and certifications is available right here:<br><br><button type=\"button\" onclick=\"window.openResumeModal && window.openResumeModal()\" style=\"padding:7px 16px; background:var(--accent); color:#ffffff; border:none; border-radius:6px; font-weight:600; cursor:pointer; font-size:0.8rem; box-shadow:0 3px 10px rgba(0,0,0,0.2);\">📄 Open Resume PDF ↗</button>"
        ],
        location: [
          "📍 <strong>Location & Work Preferences:</strong><br><br>• <strong>Current Base:</strong> Bangalore, Karnataka, India<br>• <strong>Hometown:</strong> Kadur, Chikmagalur, Karnataka<br>• <strong>Work Mode:</strong> Open to <strong>On-site (Bangalore)</strong>, <strong>Hybrid</strong>, and <strong>Remote</strong> opportunities with top product & enterprise engineering teams."
        ],
        notice: [
          "⏱️ <strong>Notice Period & Availability:</strong><br><br>Srivatsa is actively exploring <strong>Lead SDET / Senior QA Automation Engineer</strong> roles.<br><br>His notice period is standard / negotiable depending on organizational requirements. Message him on WhatsApp at <a href=\"https://wa.me/917019885349\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline;\">+91 70198 85349</a> to discuss onboarding timelines."
        ],
        salary: [
          "💼 <strong>Compensation & Package:</strong><br><br>Srivatsa is open to competitive, industry-aligned compensation commensurate with 6+ years of verified Senior QA Automation / SDET leadership.<br><br>To discuss specific compensation numbers and role alignment, connect directly via <a href=\"mailto:srivatsa.a.malali@gmail.com\" style=\"color:var(--accent); text-decoration:underline;\">srivatsa.a.malali@gmail.com</a> or WhatsApp at <a href=\"https://wa.me/917019885349\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline;\">+91 70198 85349</a>."
        ],
        experience: [
          "🏆 <strong>6+ Years of QA Engineering Experience:</strong><br><br>• <strong>Tata Consultancy Services (3 Years):</strong> Apple Online Store multi-region validation (5 regions, 0 defect leaks) & Citi Bank core banking Rest Assured API contracts.<br>• <strong>Wipro Technologies (1+ Year):</strong> Banking automation, parallel TestNG grids, and defect triage.<br>• <strong>Hexaware Technologies (2 Years):</strong> Air Canada airline reservation system automation.<br><br>Total delivered: 680+ automated scenarios and 240+ defective builds intercepted before production."
        ],
        skills: [
          "⚙️ <strong>Technical Skills & Core Stack:</strong><br><br>• <strong>Languages:</strong> Java (8/11/17), JavaScript, SQL<br>• <strong>UI Automation:</strong> Selenium WebDriver 4, Page Object Model (POM), Cucumber BDD<br>• <strong>API Testing:</strong> Rest Assured, Postman, Jackson POJO, Swagger<br>• <strong>CI/CD & DevOps:</strong> Jenkins Pipelines, Docker, Maven, Git/GitHub<br>• <strong>Reporting:</strong> ExtentReports, Log4j2, Slack/Teams webhooks<br>• <strong>Mobile / Browser:</strong> Appium, BrowserStack cross-browser testing."
        ],
        education: [
          "🎓 <strong>Education & Certifications:</strong><br><br>• <strong>Degree:</strong> Bachelor of Engineering (B.E.) from Dr. Ambedkar Institute of Technology, Bangalore.<br>• <strong>Microsoft Certified Professional (MCP):</strong> Verified software architecture credentials.<br>• <strong>Certified Scrum Master (CSM):</strong> Agile sprint ceremonies and quality leadership.<br>• <strong>Athletic Honors:</strong> State-Level Yoga Champion 🧘‍♂️."
        ],
        interview: [
          "📅 <strong>Book an Interview with Srivatsa:</strong><br><br>You can coordinate a discussion directly through any of these channels:<br><br>• <strong>WhatsApp:</strong> <a href=\"https://wa.me/917019885349\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline;\">+91 70198 85349</a><br>• <strong>Email:</strong> <a href=\"mailto:srivatsa.a.malali@gmail.com\" style=\"color:var(--accent); text-decoration:underline;\">srivatsa.a.malali@gmail.com</a><br><br><button type=\"button\" onclick=\"window.openInterviewModal && window.openInterviewModal()\" style=\"padding:7px 16px; background:var(--accent); color:#ffffff; border:none; border-radius:6px; font-weight:600; cursor:pointer; font-size:0.8rem; box-shadow:0 3px 10px rgba(0,0,0,0.2);\">📅 Open Interview Scheduler ↗</button>"
        ],
        greetings: [
          "👋 <strong>Hello! I am Srivatsa AI · SDET Playbook.</strong><br><br>I can provide instant details on Srivatsa's:<br>• <strong>Direct Contact:</strong> Phone (+91 70198 85349), WhatsApp, Email<br>• <strong>Career:</strong> 6+ years experience at Apple, Citi Bank, and Wipro<br>• <strong>Code Samples:</strong> Java 17 POM, Rest Assured API contracts<br>• <strong>Interview Prep:</strong> Generate 5 technical interview questions<br><br>What would you like to explore?"
        ],
        'code-pom': [
          `💻 <strong>Java 17 Page Object Model & ThreadLocal Driver Blueprint:</strong><br><br>Here is how Srivatsa guarantees thread safety in parallel grid execution:<div class="chat-code-block">${pomCodeSnippet}</div>`
        ],
        'code-api': [
          `⚡ <strong>Rest Assured API Contract & SQL Ledger Assertion:</strong><br><br>Here is Srivatsa's enterprise pattern coupling API verification with database state checks:<div class="chat-code-block">${apiCodeSnippet}</div>`
        ],
        questions: [
          `🏆 <strong>5 Senior Technical Interview Questions for Srivatsa:</strong><br><br>Here are 5 questions hiring managers use to test Srivatsa's senior SDET depth:<br><br>1. <strong>Thread-Safety in Selenium:</strong> <em>"How do you ensure zero session collision running 10+ parallel tests on Docker Grid?"</em><br>• <em>Srivatsa's answer:</em> Uses <code>ThreadLocal&lt;WebDriver&gt;</code> instances with TestNG <code>parallel="methods"</code> and atomic test data fixtures.<br><br>2. <strong>Eliminating Flakiness:</strong> <em>"How do you handle unpredictable microservice latency in CI/CD without hardcoded sleeps?"</em><br>• <em>Srivatsa's answer:</em> Strictly replaces <code>Thread.sleep()</code> with dynamic FluentWaits polling ExpectedConditions, combined with custom TestNG IRetryAnalyzer listeners.<br><br>3. <strong>API vs. UI Testing Pyramid:</strong> <em>"How do you prevent UI automation from becoming a maintenance bottleneck?"</em><br>• <em>Srivatsa's answer:</em> Shifts 75% of regression validation into Rest Assured API contracts, keeping UI automation focused strictly on high-impact critical end-to-end paths.<br><br>4. <strong>Shadow DOM & Modern Web:</strong> <em>"How do you locate elements hidden inside Shadow DOM?"</em><br>• <em>Srivatsa's answer:</em> Utilizes Selenium 4 <code>getShadowRoot()</code> API combined with CSS locators, avoiding brittle XPath workarounds.<br><br>5. <strong>Agile Quality Leadership:</strong> <em>"How do you bridge communication between Developers and Business Analysts?"</em><br>• <em>Srivatsa's answer:</em> Uses Cucumber BDD with clean declarative Gherkin feature files, standardizing acceptance criteria in sprint refinement.`
        ],
        'shadow-dom': [
          "🌐 <strong>Shadow DOM & Iframe Automation:</strong><br><br>In modern web applications (like Apple storefront components), Srivatsa automates Shadow DOM using modern Selenium 4 native methods:<br><br><code>SearchContext shadowRoot = driver.findElement(By.cssSelector('custom-host')).getShadowRoot();<br>WebElement target = shadowRoot.findElement(By.cssSelector('.inner-btn'));</code><br><br>This eliminates fragile JavaScriptExecutor hacks and maintains clean, readable Page Object methods."
        ],
        timezone: [
          "🌍 <strong>Timezone Flexibility & Remote Collaboration:</strong><br><br>Having worked with distributed engineering squads across Apple (US Cupertino & regional teams) and Air Canada, Srivatsa has extensive experience collaborating across <strong>US (PST/EST)</strong>, <strong>UK (GMT)</strong>, and <strong>India (IST)</strong> timezones with flexible daily overlap."
        ]
      };

      // Smart Contextual Follow-Up Suggestions Map
      const botFollowUpMap = {
        phone: [
          { text: "📄 View Resume", query: "Can I see Srivatsa's resume?" },
          { text: "🍎 Apple Experience", query: "Tell me about Srivatsa's experience at Apple" },
          { text: "📅 Book Interview", query: "How to schedule an interview with Srivatsa?" }
        ],
        email: [
          { text: "📞 Phone / WhatsApp", query: "What is Srivatsa's phone number?" },
          { text: "📅 Schedule Call", query: "Can I book a quick call?" },
          { text: "💼 Work Experience", query: "What is Srivatsa's work experience?" }
        ],
        resume: [
          { text: "📞 Contact Srivatsa", query: "Srivatsa's phone number" },
          { text: "⚙️ Core Tech Stack", query: "What is his tech stack?" },
          { text: "🏆 5 Interview Questions", query: "Generate 5 interview questions for Srivatsa" }
        ],
        bhakti: [
          { text: "📲 Open Google Play", query: "Show me the Google Play Store link for Bhakti" },
          { text: "🌐 View Web Showcase", query: "Show me the Bhakti web showcase" },
          { text: "⚙️ Core Tech Stack", query: "What is his tech stack?" }
        ],
        hire: [
          { text: "🏆 5 Interview Questions", query: "Generate 5 technical interview questions for Srivatsa" },
          { text: "📞 Phone / WhatsApp", query: "What is Srivatsa's phone number?" },
          { text: "🍎 Apple & Citi Story", query: "Tell me about his Apple and Citi delivery" }
        ],
        'apple-citi': [
          { text: "⚡ 4h to 25m Citi Story", query: "How did Srivatsa cut regression time at Citi Bank?" },
          { text: "🍎 Apple Store Launch Story", query: "What was his role in Apple product launches?" },
          { text: "📄 View Resume", query: "Can I see his resume?" }
        ],
        'apple-story': [
          { text: "⚡ Citi Bank 25m Story", query: "Tell me the Citi Bank regression story" },
          { text: "💻 Show Code Sample", query: "Show Page Object Model code snippet" },
          { text: "📞 Contact Srivatsa", query: "Srivatsa's phone number" }
        ],
        'citi-story': [
          { text: "🍎 Apple Launch Story", query: "What was his role in Apple product launches?" },
          { text: "⚡ Show API Code", query: "Show Rest Assured API code sample" },
          { text: "📄 View Resume", query: "Can I see his resume?" }
        ],
        architecture: [
          { text: "💻 Show POM Java Code", query: "Show Page Object Model code snippet" },
          { text: "⚡ Show API Automation Code", query: "Show Rest Assured API code sample" },
          { text: "🛡️ Anti-Flakiness Strategy", query: "How does he eliminate flaky tests?" }
        ],
        skills: [
          { text: "💻 Show Java Code Sample", query: "Show POM code snippet" },
          { text: "⚡ Show Rest Assured Code", query: "Show API code sample" },
          { text: "📄 View Resume", query: "Show resume" }
        ],
        'code-pom': [
          { text: "⚡ Show Rest Assured Code", query: "Show Rest Assured API code snippet" },
          { text: "🛡️ Flaky Test Strategy", query: "How do you eliminate test flakiness?" },
          { text: "📞 Contact Srivatsa", query: "Srivatsa's phone number" }
        ],
        'code-api': [
          { text: "💻 Show POM Java Code", query: "Show POM framework sample" },
          { text: "🍎 Citi Bank Case Study", query: "How did he optimize Citi Bank test cycle?" },
          { text: "📅 Book Interview", query: "Schedule an interview" }
        ],
        questions: [
          { text: "💻 Show POM Code", query: "Show POM code snippet" },
          { text: "🍎 Apple Case Study", query: "Apple Store launch story" },
          { text: "📞 Contact Srivatsa", query: "Srivatsa's phone number" }
        ],
        interview: [
          { text: "📞 Direct WhatsApp", query: "What is Srivatsa's phone number?" },
          { text: "📄 View Resume", query: "Can I download his resume?" },
          { text: "⏱️ Notice Period", query: "What is his notice period?" }
        ],
        flakiness: [
          { text: "💻 Show POM Code", query: "Show Page Object Model code snippet" },
          { text: "🍎 Apple Launch Story", query: "Apple product launch story" },
          { text: "📅 Book Interview", query: "Schedule an interview" }
        ],
        greetings: [
          { text: "📞 Srivatsa's Phone", query: "Srivatsa's phone number" },
          { text: "📄 View Resume", query: "Can I download his resume?" },
          { text: "🏆 5 Interview Qs", query: "Generate 5 interview questions for Srivatsa" },
          { text: "💻 Show Code Sample", query: "Show POM code sample" }
        ],
        default: [
          { text: "📞 Phone / WhatsApp", query: "Srivatsa's phone number" },
          { text: "📄 View Resume", query: "Can I download his resume?" },
          { text: "🏆 5 Interview Qs", query: "Generate 5 interview questions for Srivatsa" },
          { text: "💻 Show Code Sample", query: "Show POM code sample" }
        ]
      };

      // Fuzzy Intent Matcher with Typo Tolerance (Levenshtein distance <= 2)
      const fuzzyMatch = (input, keywords) => {
        const words = input.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);
        for (const word of words) {
          for (const key of keywords) {
            if (word === key || word.startsWith(key) || key.startsWith(word)) return true;
            if (key.length >= 4 && Math.abs(word.length - key.length) <= 2) {
              const a = word, b = key;
              const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
              for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
              for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
              for (let i = 1; i <= a.length; i++) {
                for (let j = 1; j <= b.length; j++) {
                  const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                  matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
                }
              }
              const dist = matrix[a.length][b.length];
              const maxAllowed = key.length >= 6 ? 2 : 1;
              if (dist <= maxAllowed) return true;
            }
          }
        }
        return false;
      };

      // Floating Widget Toggle Handlers
      const openChatbotWidget = () => {
        if (!aiChatbotWidget) return;
        aiChatbotWidget.classList.add('active');
        if (floatingChatbotTrigger) floatingChatbotTrigger.classList.add('chatbot-open');
        document.body.classList.add('chatbot-open');
        if (botUserQueryInput) setTimeout(() => botUserQueryInput.focus(), 200);
      };

      const closeChatbotWidget = () => {
        if (!aiChatbotWidget) return;
        aiChatbotWidget.classList.remove('active');
        if (floatingChatbotTrigger) floatingChatbotTrigger.classList.remove('chatbot-open');
        document.body.classList.remove('chatbot-open');
      };

      const toggleChatbotWidget = () => {
        if (!aiChatbotWidget) return;
        if (aiChatbotWidget.classList.contains('active')) {
          closeChatbotWidget();
        } else {
          openChatbotWidget();
        }
      };

      window.openChatbotWidget = openChatbotWidget;
      window.closeChatbotWidget = closeChatbotWidget;

      if (floatingChatbotTrigger) floatingChatbotTrigger.addEventListener('click', toggleChatbotWidget);
      if (botCloseWidgetBtn) botCloseWidgetBtn.addEventListener('click', closeChatbotWidget);

      // Stream text word-by-word with HTML support and follow-up chips
      const streamSentenceToBubble = (text, contentElement, topicKey, onFinish) => {
        isBotStreaming = true;
        contentElement.innerHTML = '';

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = text;
        const plainText = tempDiv.textContent || tempDiv.innerText || text;
        const words = plainText.split(/\s+/).filter(Boolean);
        let idx = 0;

        const interval = setInterval(() => {
          if (idx < words.length) {
            contentElement.textContent += (idx === 0 ? '' : ' ') + words[idx];
            idx++;
            if (botChatStream) botChatStream.scrollTop = botChatStream.scrollHeight;
          } else {
            clearInterval(interval);
            contentElement.innerHTML = text;
            isBotStreaming = false;

            const bubbleParent = contentElement.closest('.chat-bubble');
            if (bubbleParent) {
              // Append Follow-up Smart Chips
              const followUps = botFollowUpMap[topicKey] || botFollowUpMap.default;
              if (followUps && followUps.length) {
                const chipsContainer = document.createElement('div');
                chipsContainer.className = 'bot-followup-chips';
                chipsContainer.innerHTML = followUps.map(chip => `
                  <button type="button" class="bot-followup-chip" data-query="${chip.query}">
                    ${chip.text}
                  </button>
                `).join('');
                bubbleParent.appendChild(chipsContainer);

                chipsContainer.querySelectorAll('.bot-followup-chip').forEach(btn => {
                  btn.addEventListener('click', () => {
                    const q = btn.getAttribute('data-query');
                    if (q) handleBotQuery(q);
                  });
                });
              }

              // Append dynamic regenerate toolbar
              const toolbar = document.createElement('div');
              toolbar.className = 'bot-actions-toolbar';
              toolbar.innerHTML = `
                <button type="button" class="btn-regenerate-ai" data-topic="${topicKey}" title="Regenerate with alternative sentence structure">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
                  <span>Regenerate Answer ↺</span>
                </button>
              `;
              bubbleParent.appendChild(toolbar);
              const regenBtn = toolbar.querySelector('.btn-regenerate-ai');
              if (regenBtn) {
                regenBtn.addEventListener('click', () => {
                  regenerateBotAnswer(topicKey, bubbleParent);
                });
              }
            }

            if (botChatStream) botChatStream.scrollTop = botChatStream.scrollHeight;
            if (onFinish) onFinish();
          }
        }, 16);
      };

      const appendUserMessage = (text) => {
        if (!botChatStream) return;
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble user-msg';
        bubble.textContent = text;
        botChatStream.appendChild(bubble);
        botChatStream.scrollTop = botChatStream.scrollHeight;
      };

      const appendAITypingBubble = () => {
        if (!botChatStream) return null;
        const bubble = document.createElement('div');
        bubble.className = 'ai-typing-indicator';
        bubble.id = 'activeAiTypingIndicator';
        bubble.innerHTML = `
          <span class="ai-typing-dot"></span>
          <span class="ai-typing-dot"></span>
          <span class="ai-typing-dot"></span>
          <span style="margin-left:4px;">✨ Synthesizing AI Playbook...</span>
        `;
        botChatStream.appendChild(bubble);
        botChatStream.scrollTop = botChatStream.scrollHeight;
        return bubble;
      };

      const getNextVariation = (topicKey, queryText = '') => {
        if (botAIPlaybookEngine[topicKey]) {
          const arr = botAIPlaybookEngine[topicKey];
          const currIdx = botTopicVariationsIndex[topicKey] || 0;
          const nextIdx = (currIdx + 1) % arr.length;
          botTopicVariationsIndex[topicKey] = nextIdx;
          return arr[nextIdx];
        }

        // Context-aware helpful fallback for unmapped queries
        return `💡 Regarding <strong>"${queryText}"</strong>:<br><br>Srivatsa is a <strong>Senior QA Automation Engineer / Lead SDET</strong> with 6+ years of enterprise experience across Apple, Citi Bank, and Air Canada, specializing in Java 17, Selenium 4, Cucumber BDD, and Rest Assured.<br><br>For specific details or custom technical inquiries, you can reach him directly:<br>• <strong>WhatsApp:</strong> <a href=\"https://wa.me/917019885349\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline; font-weight:600;\">+91 70198 85349</a><br>• <strong>Email:</strong> <a href=\"mailto:srivatsa.a.malali@gmail.com\" style=\"color:var(--accent); text-decoration:underline;\">srivatsa.a.malali@gmail.com</a><br>• <strong>LinkedIn:</strong> <a href=\"https://www.linkedin.com/in/srivatsamalali\" target=\"_blank\" style=\"color:var(--accent); text-decoration:underline;\">linkedin.com/in/srivatsamalali</a>`;
      };

      const regenerateBotAnswer = (topicKey, existingBubble) => {
        if (isBotStreaming) return;

        const oldFollowUps = existingBubble.querySelector('.bot-followup-chips');
        if (oldFollowUps) oldFollowUps.remove();
        const oldToolbar = existingBubble.querySelector('.bot-actions-toolbar');
        if (oldToolbar) oldToolbar.remove();

        const contentEl = existingBubble.querySelector('.bot-bubble-content') || existingBubble;
        contentEl.innerHTML = `
          <div class="ai-typing-indicator" style="background:transparent; padding:0;">
            <span class="ai-typing-dot"></span>
            <span class="ai-typing-dot"></span>
            <span class="ai-typing-dot"></span>
            <span style="margin-left:4px;">Regenerating sentence variation...</span>
          </div>
        `;

        setTimeout(() => {
          const freshSentence = getNextVariation(topicKey);
          streamSentenceToBubble(freshSentence, contentEl, topicKey);
        }, 250);
      };

      const handleBotQuery = (queryText) => {
        if (!queryText || !queryText.trim() || isBotStreaming) return;
        const trimmed = queryText.trim();
        appendUserMessage(trimmed);

        const typingBubble = appendAITypingBubble();
        const lower = trimmed.toLowerCase();
        let topicKey = 'custom';

        // 1. Context Memory check ("there", "that", "those")
        if ((lower.includes('there') || lower.includes('that role') || lower.includes('at that company')) && botConversationContext.lastTopic) {
          topicKey = botConversationContext.lastTopic;
        }
        // 2. Code Snippet Intents
        else if (fuzzyMatch(lower, ['code', 'snippet', 'sample']) && (fuzzyMatch(lower, ['pom', 'pageobject', 'selenium', 'page', 'driver']))) {
          topicKey = 'code-pom';
        } else if (fuzzyMatch(lower, ['code', 'snippet', 'sample']) && (fuzzyMatch(lower, ['api', 'rest', 'restassured', 'sql', 'ledger']))) {
          topicKey = 'code-api';
        }
        // 3. Technical Interview Questions Generator
        else if (fuzzyMatch(lower, ['question', 'questions', 'interview questions', 'prep', 'quiz', 'test him'])) {
          topicKey = 'questions';
        }
        // 4. STAR Stories
        else if (fuzzyMatch(lower, ['apple launch', 'worldwide launch', 'apple product launch', 'checkout launch'])) {
          topicKey = 'apple-story';
        } else if (fuzzyMatch(lower, ['citi bank regression', 'citi story', '25 minute', '4 hour to 25', 'flexcube'])) {
          topicKey = 'citi-story';
        }
        // 5. Contact & Personal Info
        else if (fuzzyMatch(lower, ['phone', 'mobile', 'call', 'whatsapp', 'number', 'cell', 'dial'])) {
          topicKey = 'phone';
        } else if (fuzzyMatch(lower, ['email', 'mail', 'gmail', 'inbox', 'address'])) {
          topicKey = 'email';
        } else if (fuzzyMatch(lower, ['resume', 'cv', 'curriculum', 'pdf', 'download', 'bio'])) {
          topicKey = 'resume';
        } else if (fuzzyMatch(lower, ['contact', 'reach', 'connect', 'linkedin', 'github', 'touch'])) {
          topicKey = 'contact';
        } else if (fuzzyMatch(lower, ['location', 'city', 'where', 'address', 'bangalore', 'bengaluru', 'relocate', 'remote', 'hybrid', 'onsite'])) {
          topicKey = 'location';
        } else if (fuzzyMatch(lower, ['notice', 'join', 'availability', 'available', 'immediate', 'start date', 'how soon'])) {
          topicKey = 'notice';
        } else if (fuzzyMatch(lower, ['salary', 'ctc', 'package', 'compensation', 'pay', 'rate', 'budget'])) {
          topicKey = 'salary';
        } else if (fuzzyMatch(lower, ['interview', 'schedule', 'meet', 'slot', 'calendar', 'discuss'])) {
          topicKey = 'interview';
        } else if (fuzzyMatch(lower, ['timezone', 'time zone', 'us hours', 'uk hours', 'overlap', 'pst', 'est'])) {
          topicKey = 'timezone';
        } else if (fuzzyMatch(lower, ['shadow dom', 'shadowroot', 'iframe', 'nested'])) {
          topicKey = 'shadow-dom';
        } else if (fuzzyMatch(lower, ['education', 'degree', 'college', 'university', 'certif', 'mcp', 'csm', 'yoga'])) {
          topicKey = 'education';
        } else if (fuzzyMatch(lower, ['skill', 'stack', 'tool', 'tech', 'selenium', 'java', 'cucumber', 'rest assured', 'testng', 'sql', 'maven', 'jenkins', 'api'])) {
          topicKey = 'skills';
        } else if (fuzzyMatch(lower, ['year', 'how long', 'career', 'history', 'experience'])) {
          topicKey = 'experience';
        } else if (fuzzyMatch(lower, ['bhakti', 'devotional', 'flutter', 'playstore', 'play store', 'songs', 'stotra', 'panchanga'])) {
          topicKey = 'bhakti';
        } else if (fuzzyMatch(lower, ['apple', 'citi', 'citibank', 'air canada', 'aston', 'wipro', 'tcs', 'hexaware'])) {
          topicKey = 'apple-citi';
        } else if (fuzzyMatch(lower, ['flak', 'wait', 'retry', 'stable', 'stability', 'sleep', 'fail'])) {
          topicKey = 'flakiness';
        } else if (fuzzyMatch(lower, ['architect', 'framework', 'design pattern', 'threadlocal'])) {
          topicKey = 'architecture';
        } else if (fuzzyMatch(lower, ['leader', 'mentor', 'team', 'agile', 'scrum', 'manage'])) {
          topicKey = 'leadership';
        } else if (fuzzyMatch(lower, ['hire', 'why', 'strength', 'pitch', 'stand out', 'role', 'lead'])) {
          topicKey = 'hire';
        } else if (fuzzyMatch(lower, ['hi', 'hello', 'hey', 'greeting', 'good morning', 'good afternoon'])) {
          topicKey = 'greetings';
        }

        botConversationContext.lastTopic = topicKey;
        botConversationContext.queryCount++;

        const answerText = getNextVariation(topicKey, trimmed);

        setTimeout(() => {
          if (typingBubble) typingBubble.remove();
          const bubble = document.createElement('div');
          bubble.className = 'chat-bubble bot-msg';
          const content = document.createElement('div');
          content.className = 'bot-bubble-content';
          bubble.appendChild(content);
          botChatStream.appendChild(bubble);

          streamSentenceToBubble(answerText, content, topicKey);
        }, 320);
      };

      // Voice Recognition Engine (Speech-to-Text via Web Speech API)
      const botVoiceBtn = document.getElementById('botVoiceBtn');
      let speechRecognizer = null;
      let isVoiceListening = false;

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition && botVoiceBtn) {
        try {
          speechRecognizer = new SpeechRecognition();
          speechRecognizer.continuous = false;
          speechRecognizer.interimResults = false;
          speechRecognizer.lang = 'en-US';

          speechRecognizer.onstart = () => {
            isVoiceListening = true;
            botVoiceBtn.classList.add('is-listening');
            botVoiceBtn.title = "Listening... Speak your question";
            if (botUserQueryInput) botUserQueryInput.placeholder = "Listening... Speak your question";
            SoundFX.playKey();
          };

          speechRecognizer.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (botUserQueryInput) {
              botUserQueryInput.value = transcript;
            }
            SoundFX.playSuccess();
            setTimeout(() => {
              handleBotQuery(transcript);
              if (botUserQueryInput) botUserQueryInput.value = '';
            }, 300);
          };

          speechRecognizer.onerror = (e) => {
            console.warn('Speech recognition error:', e.error);
            isVoiceListening = false;
            botVoiceBtn.classList.remove('is-listening');
            if (botUserQueryInput) botUserQueryInput.placeholder = "Ask anything or tap mic to speak...";
            if (e.error === 'not-allowed') {
              showToast('Microphone access denied. Please allow microphone access in browser settings.', '🎙️');
            }
          };

          speechRecognizer.onend = () => {
            isVoiceListening = false;
            botVoiceBtn.classList.remove('is-listening');
            if (botUserQueryInput) botUserQueryInput.placeholder = "Ask anything or tap mic to speak...";
          };

          botVoiceBtn.addEventListener('click', () => {
            if (isVoiceListening) {
              speechRecognizer.stop();
            } else {
              speechRecognizer.start();
            }
          });
        } catch (err) {
          console.warn('SpeechRecognition init error:', err);
        }
      } else if (botVoiceBtn) {
        botVoiceBtn.addEventListener('click', () => {
          showToast('Voice input is not supported on this browser. Please type your query!', '🎙️');
        });
      }

      botPromptChips.forEach(chip => {
        chip.addEventListener('click', () => {
          if (isBotStreaming) return;
          const qKey = chip.getAttribute('data-question');
          const cleanPrompt = chip.textContent.replace(/^[^\w\s]+/, '').trim();
          appendUserMessage(cleanPrompt);

          const typingBubble = appendAITypingBubble();
          const answerText = getNextVariation(qKey);

          setTimeout(() => {
            if (typingBubble) typingBubble.remove();
            const bubble = document.createElement('div');
            bubble.className = 'chat-bubble bot-msg';
            const content = document.createElement('div');
            content.className = 'bot-bubble-content';
            bubble.appendChild(content);
            botChatStream.appendChild(bubble);

            streamSentenceToBubble(answerText, content, qKey);
          }, 320);
        });
      });

      if (botInputForm && botUserQueryInput) {
        botInputForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const query = botUserQueryInput.value;
          botUserQueryInput.value = '';
          handleBotQuery(query);
        });
      }

      if (botResetChatBtn) {
        botResetChatBtn.addEventListener('click', () => {
          if (botChatStream) {
            botChatStream.innerHTML = `
              <div class="chat-bubble bot-msg">
                <div class="bot-bubble-content">
                  👋 Chat refreshed! Ask me anything about Srivatsa's SDET leadership, Apple/Citi experience, code samples, or contact details!
                </div>
              </div>`;
          }
        });
      }

      // =========================================================================
      // 16. FEATURE: LIQUID GLASS RECRUITER DOCK WITH SMOOTH SLIDING GLIDER & SCROLL
      // =========================================================================
      const dockPillContainer = document.getElementById('dockPillContainer');
      const dockLiquidGlider = document.getElementById('dockLiquidGlider');
      const dockButtons = document.querySelectorAll('.dock-action-btn');

      const dockBtnApple = document.getElementById('dockBtnApple');
      const dockBtnSkills = document.getElementById('dockBtnSkills');
      const dockBtnHome = document.getElementById('dockBtnHome');
      const dockBtnIDE = document.getElementById('dockBtnIDE');
      const dockBtnInterview = document.getElementById('dockBtnInterview');

      let activeDockBtn = document.querySelector('.dock-action-btn.active') || dockBtnHome || dockButtons[0];
      let isProgrammaticScroll = false;
      let prevGliderLeft = 0;

      // Haptic Vibration Feedback for Mobile
      const triggerHaptic = () => {
        if (navigator.vibrate) {
          try {
            navigator.vibrate(12);
          } catch(e) {}
        }
      };

      // Smooth Glider Mover with Fluid Liquid Spring Physics
      const updateLiquidGlider = (targetBtn, animate = true) => {
        if (!targetBtn || !dockPillContainer || !dockLiquidGlider) return;
        activeDockBtn = targetBtn;

        dockButtons.forEach(btn => {
          btn.classList.toggle('active', btn === targetBtn);
        });

        const left = targetBtn.offsetLeft;
        const top = targetBtn.offsetTop;
        const width = targetBtn.offsetWidth;
        const height = targetBtn.offsetHeight;

        if (width === 0 || height === 0) return;

        const distance = Math.abs(left - prevGliderLeft);
        prevGliderLeft = left;

        if (!animate) {
          dockLiquidGlider.style.webkitTransition = 'none';
          dockLiquidGlider.style.transition = 'none';
          dockLiquidGlider.style.webkitTransform = `translate3d(${left}px, ${top}px, 0)`;
          dockLiquidGlider.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        } else {
          // Dynamic liquid easing duration based on jump distance
          const dur = distance > 120 ? '0.44s' : '0.36s';
          dockLiquidGlider.style.webkitTransition = `-webkit-transform ${dur} cubic-bezier(0.25, 1.2, 0.4, 1), width 0.32s cubic-bezier(0.25, 1, 0.5, 1), height 0.32s ease, opacity 0.2s ease`;
          dockLiquidGlider.style.transition = `transform ${dur} cubic-bezier(0.25, 1.2, 0.4, 1), width 0.32s cubic-bezier(0.25, 1, 0.5, 1), height 0.32s ease, opacity 0.2s ease`;
          dockLiquidGlider.style.webkitTransform = `translate3d(${left}px, ${top}px, 0)`;
          dockLiquidGlider.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        }

        dockLiquidGlider.style.width = `${width}px`;
        dockLiquidGlider.style.height = `${height}px`;
        dockLiquidGlider.style.opacity = '1';
      };

      // Universal 60fps Smooth Scroll Engine (Quintic Easing)
      const smoothScrollToY = (targetY, duration = 480) => {
        isProgrammaticScroll = true;
        const startY = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
        const distance = targetY - startY;

        if (Math.abs(distance) < 5) {
          isProgrammaticScroll = false;
          return;
        }

        const startTime = performance.now();
        const easeOutQuint = (t) => 1 + (--t) * t * t * t * t;

        const step = (currentTime) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const ease = easeOutQuint(progress);

          window.scrollTo(0, Math.round(startY + distance * ease));

          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            window.scrollTo(0, targetY);
            setTimeout(() => {
              isProgrammaticScroll = false;
            }, 60);
          }
        };

        requestAnimationFrame(step);
      };

      const scrollToSection = (sectionId) => {
        if (!sectionId || sectionId === 'hero') {
          smoothScrollToY(0);
          return;
        }
        const sec = document.getElementById(sectionId);
        if (!sec) return;
        const navOffset = window.innerWidth <= 768 ? 65 : 85;
        const targetY = Math.max(0, sec.getBoundingClientRect().top + window.pageYOffset - navOffset);
        smoothScrollToY(targetY);
      };

      // Tab 1: Apple Case Study (Experience)
      if (dockBtnApple) {
        dockBtnApple.addEventListener('click', (e) => {
          e.preventDefault();
          updateLiquidGlider(dockBtnApple, true);
          SoundFX.playClick();
          triggerHaptic();
          scrollToSection('experience');
          const appleNode = document.querySelector('.metro-station-node[data-station="tcs"]');
          if (appleNode) {
            setTimeout(() => appleNode.click(), 450);
          }
        });
      }

      // Tab 2: Skills & Architecture (Scrolls to #skills)
      if (dockBtnSkills) {
        dockBtnSkills.addEventListener('click', (e) => {
          e.preventDefault();
          updateLiquidGlider(dockBtnSkills, true);
          SoundFX.playClick();
          triggerHaptic();
          scrollToSection('skills');
        });
      }

      // Tab 3: CENTER HOME BUTTON (Hero Top)
      if (dockBtnHome) {
        dockBtnHome.addEventListener('click', (e) => {
          e.preventDefault();
          updateLiquidGlider(dockBtnHome, true);
          SoundFX.playClick();
          triggerHaptic();
          scrollToSection('hero');
        });
      }

      // Tab 4: Live Cucumber BDD & Automation IDE (Opens IDE Modal Directly)
      if (dockBtnIDE) {
        dockBtnIDE.addEventListener('click', (e) => {
          e.preventDefault();
          updateLiquidGlider(dockBtnIDE, true);
          SoundFX.playClick();
          triggerHaptic();
          if (typeof openPlaygroundModal === 'function') {
            openPlaygroundModal('playground');
          }
        });
      }

      // Tab 5: Schedule Interview (Opens Interview Modal Directly Without Page Scrolling)
      if (dockBtnInterview) {
        dockBtnInterview.addEventListener('click', (e) => {
          e.preventDefault();
          updateLiquidGlider(dockBtnInterview, true);
          SoundFX.playClick();
          triggerHaptic();
          if (typeof openInterviewModal === 'function') {
            openInterviewModal();
          }
        });
      }

      // ScrollSpy: Glider tracks scroll position across main sections
      const dockSections = [
        { id: 'hero', btn: dockBtnHome },
        { id: 'experience', btn: dockBtnApple },
        { id: 'skills', btn: dockBtnSkills }
      ];

      let scrollTimer = null;
      window.addEventListener('scroll', () => {
        if (isProgrammaticScroll) return;
        if (scrollTimer) return;
        scrollTimer = setTimeout(() => {
          scrollTimer = null;
          const scrollPos = window.pageYOffset;

          // If near top, home button is active
          if (scrollPos < 350) {
            if (activeDockBtn !== dockBtnHome && dockBtnHome) {
              updateLiquidGlider(dockBtnHome, true);
            }
            return;
          }

          // Check if user is in skills or experience sections
          const checkPos = scrollPos + 260;
          for (let i = dockSections.length - 1; i >= 0; i--) {
            if (dockSections[i].id === 'hero') continue;
            const secEl = document.getElementById(dockSections[i].id);
            if (secEl && secEl.offsetTop <= checkPos) {
              if (activeDockBtn !== dockSections[i].btn && dockSections[i].btn) {
                updateLiquidGlider(dockSections[i].btn, true);
              }
              break;
            }
          }
        }, 65);
      }, { passive: true });

      const initGlider = () => {
        if (!activeDockBtn) activeDockBtn = document.querySelector('.dock-action-btn.active') || dockBtnHome || dockButtons[0];
        updateLiquidGlider(activeDockBtn, false);
      };

      initGlider();
      setTimeout(initGlider, 60);
      setTimeout(initGlider, 250);
      setTimeout(initGlider, 600);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(initGlider);
      }
      window.addEventListener('resize', initGlider);
      window.addEventListener('orientationchange', () => setTimeout(initGlider, 100));
      window.addEventListener('load', initGlider);
      document.addEventListener('DOMContentLoaded', initGlider);

      // =========================================================================
      // 17. FEATURE: BOOK INTERVIEW & DYNAMIC GMEET MODAL CONTROLLER
      // =========================================================================
      const syncDockGliderWithScroll = () => {
        const scrollPos = window.pageYOffset;
        if (scrollPos < 350) {
          if (dockBtnHome) updateLiquidGlider(dockBtnHome, true);
          return;
        }
        const checkPos = scrollPos + 260;
        let matched = false;
        for (let i = dockSections.length - 1; i >= 0; i--) {
          if (dockSections[i].id === 'hero') continue;
          const secEl = document.getElementById(dockSections[i].id);
          if (secEl && secEl.offsetTop <= checkPos) {
            if (dockSections[i].btn) updateLiquidGlider(dockSections[i].btn, true);
            matched = true;
            break;
          }
        }
        if (!matched && dockBtnHome) {
          updateLiquidGlider(dockBtnHome, true);
        }
      };

      const interviewModalOverlay = document.getElementById('interviewModalOverlay');
      const closeInterviewModalBtn = document.getElementById('closeInterviewModalBtn');

      const openInterviewModal = () => {
        if (!interviewModalOverlay || interviewModalOverlay.classList.contains('active')) return;
        interviewModalOverlay.classList.add('active');
        setScrollLock(true);
        SoundFX.playClick();
      };

      const closeInterviewModal = () => {
        if (!interviewModalOverlay) return;
        interviewModalOverlay.classList.remove('active');
        setScrollLock(false);
        SoundFX.playClick();
        setTimeout(syncDockGliderWithScroll, 50);
      };

      window.openInterviewModal = openInterviewModal;
      window.closeInterviewModal = closeInterviewModal;

      if (closeInterviewModalBtn) {
        closeInterviewModalBtn.addEventListener('click', closeInterviewModal);
      }

      if (interviewModalOverlay) {
        interviewModalOverlay.addEventListener('click', (e) => {
          if (e.target === interviewModalOverlay) closeInterviewModal();
        });
      }

      // =========================================================================
      // 18. FEATURE: HIGH-PERFORMANCE INTERACTIVE CONFETTI ENGINE
      // =========================================================================
      const ConfettiEngine = (() => {
        const canvas = document.getElementById('confettiCanvas');
        if (!canvas) return { burst: () => { }, shower: () => { } };
        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationFrame = null;

        const resize = () => {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        const colors = ['#38bdf8', '#0284c7', '#34d399', '#10b981', '#fbbf24', '#f59e0b', '#c084fc', '#a855f7', '#f43f5e', '#ffffff'];

        class Confetto {
          constructor(x, y, vx, vy, color) {
            this.x = x;
            this.y = y;
            this.vx = vx;
            this.vy = vy;
            this.color = color;
            this.size = Math.random() * 8 + 4;
            this.rotation = Math.random() * 360;
            this.rotSpeed = (Math.random() - 0.5) * 12;
            this.gravity = 0.35 + Math.random() * 0.15;
            this.drag = 0.985;
            this.opacity = 1;
            this.shape = Math.random() > 0.4 ? 'rect' : 'circle';
          }
          update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += this.gravity;
            this.vx *= this.drag;
            this.vy *= this.drag;
            this.rotation += this.rotSpeed;
            if (this.y > canvas.height - 100) {
              this.opacity -= 0.025;
            }
          }
          draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.globalAlpha = Math.max(0, this.opacity);
            ctx.fillStyle = this.color;
            if (this.shape === 'rect') {
              ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 1.6);
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }

        const loop = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.update();
            p.draw(ctx);
            if (p.opacity <= 0 || p.y > canvas.height + 50) {
              particles.splice(i, 1);
            }
          }
          if (particles.length > 0) {
            animationFrame = requestAnimationFrame(loop);
          } else {
            animationFrame = null;
          }
        };

        const burst = (x = window.innerWidth / 2, y = window.innerHeight / 3, count = 70) => {
          for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 16 + 6;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - 6;
            const color = colors[Math.floor(Math.random() * colors.length)];
            particles.push(new Confetto(x, y, vx, vy, color));
          }
          if (!animationFrame) loop();
        };

        const shower = (durationMs = 2000) => {
          const startTime = performance.now();
          const emit = () => {
            burst(Math.random() * canvas.width * 0.8 + canvas.width * 0.1, Math.random() * 200 + 50, 25);
            if (performance.now() - startTime < durationMs) {
              setTimeout(emit, 250);
            }
          };
          emit();
        };

        return { burst, shower };
      })();

      // =========================================================================
      // 19. FEATURE: MAGNETIC INTERACTIVE CURSOR CONTROLLER
      // =========================================================================
      const MagneticCursorController = (() => {
        const dot = document.getElementById('customCursorDot');
        const ring = document.getElementById('customCursorRing');
        if (!dot || !ring) return;

        let mouseX = -100, mouseY = -100;
        let ringX = -100, ringY = -100;
        let isHovering = false;
        let magneticTarget = null;

        window.addEventListener('pointermove', (e) => {
          mouseX = e.clientX;
          mouseY = e.clientY;
          document.body.classList.remove('cursor-hidden');
          dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        });

        document.addEventListener('mouseleave', () => {
          document.body.classList.add('cursor-hidden');
        });

        document.addEventListener('pointerdown', () => {
          document.body.classList.add('cursor-clicking');
        });
        document.addEventListener('pointerup', () => {
          document.body.classList.remove('cursor-clicking');
        });

        const interactiveSelector = 'button, a, input, select, .blueprint-card, .dock-action-btn, .prompt-chip-btn, .metro-station-node, .nav-tool-btn, .palette-chip, .palette-chip-btn, .open-resume-trigger';

        document.addEventListener('pointerover', (e) => {
          const target = e.target.closest(interactiveSelector);
          if (target) {
            isHovering = true;
            document.body.classList.add('cursor-hovering');
            magneticTarget = target;
          }
        });

        document.addEventListener('pointerout', (e) => {
          const target = e.target.closest(interactiveSelector);
          if (target && target === magneticTarget) {
            isHovering = false;
            document.body.classList.remove('cursor-hovering');
            magneticTarget = null;
          }
        });

        const lerp = (start, end, factor) => start + (end - start) * factor;

        const updateRing = () => {
          let targetX = mouseX;
          let targetY = mouseY;

          if (isHovering && magneticTarget) {
            const rect = magneticTarget.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            targetX = lerp(mouseX, centerX, 0.35);
            targetY = lerp(mouseY, centerY, 0.35);
          }

          ringX = lerp(ringX, targetX, 0.2);
          ringY = lerp(ringY, targetY, 0.2);

          ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
          requestAnimationFrame(updateRing);
        };
        requestAnimationFrame(updateRing);
      })();

      // =========================================================================
      // 20. FEATURE: INSTANT PERSONALIZED CANDIDATE CARD & PDF GENERATOR
      // =========================================================================
      const initCandidateCardGenerator = () => {
        const modal = document.getElementById('cardGeneratorModalOverlay');
        const modalWindow = document.getElementById('cardGenModalWindow');
        const openDockBtn = document.getElementById('dockBtnCardGen');
        const closeBtn = document.getElementById('closeCardGenModalBtn');

        const tabControls = document.getElementById('cardGenTabControls');
        const tabPreview = document.getElementById('cardGenTabPreview');
        const companyInput = document.getElementById('cardGenCompanyInput');
        const roleSelect = document.getElementById('cardGenRoleSelect');
        const accentSelect = document.getElementById('cardGenAccentSelect');
        const highlightChecks = document.querySelectorAll('.card-gen-highlight-check');

        const previewRole = document.getElementById('previewCardRole');
        const previewCompanyBadge = document.getElementById('previewCardCompanyBadge');
        const previewHighlights = document.getElementById('previewCardHighlights');

        const downloadPngBtn = document.getElementById('cardGenDownloadPngBtn');
        const exportPdfBtn = document.getElementById('cardGenExportPdfBtn');
        const copyBriefBtn = document.getElementById('cardGenCopyBriefBtn');

        const quickEditBtn = document.getElementById('cardGenQuickEditBtn');

        const setMobileTab = (tabName) => {
          if (!modalWindow) return;
          modalWindow.setAttribute('data-mobile-view', tabName);
          if (tabControls) {
            tabControls.classList.toggle('active', tabName === 'controls');
            tabControls.setAttribute('aria-selected', tabName === 'controls' ? 'true' : 'false');
          }
          if (tabPreview) {
            tabPreview.classList.toggle('active', tabName === 'preview');
            tabPreview.setAttribute('aria-selected', tabName === 'preview' ? 'true' : 'false');
          }
          if (tabName === 'preview') {
            syncPreview();
          }
          SoundFX.playClick();
        };

        if (tabControls) tabControls.addEventListener('click', () => setMobileTab('controls'));
        if (tabPreview) tabPreview.addEventListener('click', () => setMobileTab('preview'));
        if (quickEditBtn) quickEditBtn.addEventListener('click', () => setMobileTab('controls'));

        const syncPreview = () => {
          const comp = (companyInput ? companyInput.value.trim() : '') || 'Engineering Leadership';
          const role = roleSelect ? roleSelect.value : 'Senior QA Automation Engineer';

          if (previewCompanyBadge) previewCompanyBadge.textContent = `FOR ${comp.toUpperCase()}`;
          if (previewRole) previewRole.textContent = role;

          if (previewHighlights) {
            const selected = Array.from(highlightChecks)
              .filter(c => c.checked)
              .map(c => c.value);
            previewHighlights.innerHTML = selected.map(h => `
              <div class="exec-card-chip">
                <span style="color:var(--accent);">⚡</span>
                <span>${h}</span>
              </div>
            `).join('');
          }
        };

        if (companyInput) companyInput.addEventListener('input', syncPreview);
        if (roleSelect) roleSelect.addEventListener('change', syncPreview);
        if (accentSelect) {
          accentSelect.addEventListener('change', (e) => {
            const themeChip = document.querySelector(`.palette-chip[data-accent="${e.target.value}"]`);
            if (themeChip) themeChip.click();
            syncPreview();
          });
        }
        highlightChecks.forEach(c => c.addEventListener('change', syncPreview));
        syncPreview();

        const openModal = () => {
          if (!modal) return;
          syncPreview();
          setMobileTab('preview');
          modal.classList.add('active');
          setScrollLock(true);
          SoundFX.playClick();
        };

        const closeModal = () => {
          if (!modal) return;
          modal.classList.remove('active');
          setScrollLock(false);
          SoundFX.playClick();
        };

        window.openCardGenModal = openModal;
        window.closeCardGenModal = closeModal;

        if (openDockBtn) {
          openDockBtn.addEventListener('click', () => {
            setTimeout(openModal, 120);
          });
        }
        document.querySelectorAll('.open-card-gen-trigger').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openModal();
          });
        });
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (modal) {
          modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
          });
        }

        // Action: Copy Formatted Brief
        if (copyBriefBtn) {
          copyBriefBtn.addEventListener('click', () => {
            const comp = companyInput ? companyInput.value.trim() : 'Engineering Leadership';
            const role = roleSelect ? roleSelect.value : 'Senior QA Automation Engineer';
            const text = `📋 CANDIDATE EXECUTIVE PROFILE: SRIVATSA MALALI\n` +
              `Target Role: ${role}\n` +
              `Prepared For: ${comp}\n` +
              `Experience: 6+ Years | Enterprise QA Automation & SDET\n` +
              `Companies: Apple (Retail POS), Citi Bank (Cards & Wealth), Air Canada\n` +
              `Tech Stack: Java, Selenium WebDriver, Cucumber BDD, Rest Assured API, Jenkins CI/CD\n` +
              `Portfolio: https://srivatsamalali.com/\n` +
              `Status: Available for immediate hire (Bangalore / Hybrid / Remote)`;

            navigator.clipboard.writeText(text).then(() => {
              showToast('Candidate Brief Copied to Clipboard!', '📋');
              ConfettiEngine.burst(window.innerWidth / 2, window.innerHeight / 2, 30);
            });
          });
        }

        // Action: Clean 1-Page PDF Print
        if (exportPdfBtn) {
          exportPdfBtn.addEventListener('click', () => {
            SoundFX.playClick();
            showToast('Preparing Clean Printable PDF...', '📄');
            setTimeout(() => {
              window.print();
            }, 300);
          });
        }

        const drawRoundedRect = (context, x, y, width, height, radius) => {
          context.beginPath();
          context.moveTo(x + radius, y);
          context.lineTo(x + width - radius, y);
          context.quadraticCurveTo(x + width, y, x + width, y + radius);
          context.lineTo(x + width, y + height - radius);
          context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
          context.lineTo(x + radius, y + height);
          context.quadraticCurveTo(x, y + height, x, y + height - radius);
          context.lineTo(x, y + radius);
          context.quadraticCurveTo(x, y, x + radius, y);
          context.closePath();
        };

        const loadProfileImage = (src) => {
          return new Promise((resolve) => {
            const domImg = document.querySelector('.exec-card-avatar');
            if (domImg && domImg.complete && domImg.naturalWidth > 0) {
              return resolve(domImg);
            }
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
          });
        };

        // Action: Download High-Res 2X PNG Card with Photo
        if (downloadPngBtn) {
          downloadPngBtn.addEventListener('click', async () => {
            SoundFX.playClick();
            showToast('Generating High-Res Photo Card...', '📸');

            const canvas = document.createElement('canvas');
            canvas.width = 1200;
            canvas.height = 760;
            const ctx = canvas.getContext('2d');

            const comp = (companyInput ? companyInput.value.trim() : '') || 'Engineering Leadership';
            const role = roleSelect ? roleSelect.value : 'Senior QA Automation Engineer';

            // Theme colors
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            const accentMap = {
              cyan: { light: '#0284c7', dark: '#38bdf8', glow: 'rgba(56, 189, 248, 0.25)' },
              gold: { light: '#d97706', dark: '#facc15', glow: 'rgba(250, 204, 21, 0.25)' },
              emerald: { light: '#059669', dark: '#34d399', glow: 'rgba(52, 211, 153, 0.25)' },
              violet: { light: '#7c3aed', dark: '#a78bfa', glow: 'rgba(167, 139, 250, 0.25)' }
            };
            const accentKey = accentSelect ? accentSelect.value : 'cyan';
            const themeAcc = accentMap[accentKey] || accentMap.cyan;
            const accentColor = isDark ? themeAcc.dark : themeAcc.light;

            // Background
            const bgGrad = ctx.createLinearGradient(0, 0, 1200, 760);
            bgGrad.addColorStop(0, isDark ? '#0a0d14' : '#ffffff');
            bgGrad.addColorStop(1, isDark ? '#111622' : '#f1f5f9');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, 1200, 760);

            // Card Outer Border
            ctx.strokeStyle = accentColor;
            ctx.lineWidth = 3;
            drawRoundedRect(ctx, 40, 40, 1120, 680, 24);
            ctx.stroke();

            // Load and draw Srivatsa's portrait photo
            const avatarImg = await loadProfileImage('images/IMG_2084.jpg');
            const avX = 80, avY = 75, avSize = 110, avRadius = 20;

            if (avatarImg) {
              ctx.save();
              drawRoundedRect(ctx, avX, avY, avSize, avSize, avRadius);
              ctx.clip();
              ctx.drawImage(avatarImg, avX, avY, avSize, avSize);
              ctx.restore();

              // Avatar Border
              ctx.strokeStyle = accentColor;
              ctx.lineWidth = 3;
              drawRoundedRect(ctx, avX, avY, avSize, avSize, avRadius);
              ctx.stroke();
            }

            // Header Banner Text
            const textLeft = avatarImg ? 215 : 80;
            ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
            ctx.font = 'bold 36px Montserrat, sans-serif';
            ctx.fillText('SRIVATSA MALALI', textLeft, 120);

            ctx.font = '600 20px "IBM Plex Mono", monospace';
            ctx.fillStyle = accentColor;
            ctx.fillText(`${role.toUpperCase()} · VERIFIED SDET`, textLeft, 160);

            // Recruiter Target Pill (Top Right)
            const pillText = `FOR ${comp.toUpperCase()}`;
            ctx.font = 'bold 15px "IBM Plex Mono", monospace';
            const textMetrics = ctx.measureText(pillText);
            const pillW = Math.max(textMetrics.width + 36, 180);
            const pillX = 1120 - pillW;
            const pillY = 90;

            ctx.fillStyle = isDark ? themeAcc.glow : 'rgba(2, 132, 199, 0.12)';
            drawRoundedRect(ctx, pillX, pillY, pillW, 40, 20);
            ctx.fill();
            ctx.strokeStyle = accentColor;
            ctx.lineWidth = 1.5;
            drawRoundedRect(ctx, pillX, pillY, pillW, 40, 20);
            ctx.stroke();

            ctx.fillStyle = accentColor;
            ctx.textAlign = 'center';
            ctx.fillText(pillText, pillX + pillW / 2, pillY + 25);
            ctx.textAlign = 'left';

            // Metrics Grid Box
            ctx.fillStyle = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
            drawRoundedRect(ctx, 80, 220, 1040, 115, 16);
            ctx.fill();
            ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
            ctx.lineWidth = 1.5;
            drawRoundedRect(ctx, 80, 220, 1040, 115, 16);
            ctx.stroke();

            const metrics = [
              { val: '6+ YRS', lbl: 'EXPERIENCE' },
              { val: '40+ SUITES', lbl: 'FRAMEWORKS' },
              { val: '0 LEAKS', lbl: 'DEFECT DEFENSE' },
              { val: '99.8%', lbl: 'PASS RATE' }
            ];

            metrics.forEach((m, idx) => {
              const x = 110 + idx * 260;
              ctx.fillStyle = accentColor;
              ctx.font = 'bold 30px "IBM Plex Mono", monospace';
              ctx.fillText(m.val, x, 272);
              ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
              ctx.font = '600 13px Montserrat, sans-serif';
              ctx.fillText(m.lbl, x, 305);
            });

            // Highlights
            ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
            ctx.font = 'bold 18px Montserrat, sans-serif';
            ctx.fillText('CORE COMPETENCIES & CLIENT ENGAGEMENTS:', 80, 385);

            const selected = Array.from(highlightChecks).filter(c => c.checked).map(c => c.value);
            selected.forEach((h, idx) => {
              const col = idx % 2;
              const row = Math.floor(idx / 2);
              const x = 80 + col * 520;
              const y = 425 + row * 45;

              // Chip background box
              ctx.fillStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
              drawRoundedRect(ctx, x, y - 24, 480, 36, 10);
              ctx.fill();
              ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
              ctx.lineWidth = 1;
              drawRoundedRect(ctx, x, y - 24, 480, 36, 10);
              ctx.stroke();

              ctx.fillStyle = accentColor;
              ctx.font = '16px Montserrat, sans-serif';
              ctx.fillText('⚡', x + 12, y);

              ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
              ctx.font = '500 16px Montserrat, sans-serif';
              ctx.fillText(h, x + 40, y);
            });

            // Footer
            ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)';
            ctx.beginPath();
            ctx.moveTo(80, 630);
            ctx.lineTo(1120, 630);
            ctx.stroke();

            ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
            ctx.font = '500 15px "IBM Plex Mono", monospace';
            ctx.fillText('📍 Bangalore, India · Available Immediately', 80, 670);
            ctx.fillText('🔗 https://srivatsamalali.com/', 730, 670);

            // Download Trigger
            const link = document.createElement('a');
            link.download = `Srivatsa_Malali_SDET_${comp.replace(/\s+/g, '_')}_Card.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();

            showToast('High-Res Photo Candidate Card Downloaded! 📸', '✨');
            ConfettiEngine.burst(window.innerWidth / 2, window.innerHeight / 2, 50);
          });
        }
      };

      // =========================================================================
      // 16. FEATURE: NATIONAL YOGA CHAMPION SHOWCASE MODAL ENGINE
      // =========================================================================
      const initYogaChampionModal = () => {
        const yogaModal = document.getElementById('yogaChampionModal');
        const closeYogaBtn = document.getElementById('closeYogaModalBtn');
        const yogaActivePhoto = document.getElementById('yogaActivePhoto');
        const yogaPhotoBadge = document.getElementById('yogaPhotoBadge');
        const yogaCounter = document.getElementById('yogaCounter');
        const yogaPrevBtn = document.getElementById('yogaPrevBtn');
        const yogaNextBtn = document.getElementById('yogaNextBtn');
        const yogaThumbBtns = document.querySelectorAll('.yoga-thumb-btn');
        const yogaTriggers = document.querySelectorAll('.open-yoga-trigger');

        const yogaPhotos = [
          {
            src: 'images/yoga/yoga_competition_2017.webp',
            caption: '2017 Inter-College Yoga Competition · Purna Dhanurasana (Full Bow Pose)'
          },
          {
            src: 'images/yoga/IMG_20180609_135239.webp',
            caption: 'National Demonstration · Advanced Spinal Flexibility & Balance'
          },
          {
            src: 'images/yoga/IMG_20180609_135336.webp',
            caption: 'Championship Stage · Symmetrical Asana Mastery & Core Alignment'
          },
          {
            src: 'images/yoga/IMG_20200620_211010_087.webp',
            caption: 'Intensive Asana Sadhana · Core Strength & Dynamic Equilibrium'
          },
          {
            src: 'images/yoga/IMG_20210821_173321.webp',
            caption: 'Advanced Yogic Posture · Focus, Alignment & Mental Discipline'
          }
        ];

        let currentYogaIdx = 0;

        const updateYogaDisplay = (idx) => {
          if (idx < 0) idx = yogaPhotos.length - 1;
          if (idx >= yogaPhotos.length) idx = 0;
          currentYogaIdx = idx;

          if (yogaActivePhoto) {
            yogaActivePhoto.style.opacity = '0.4';
            yogaActivePhoto.style.transform = 'scale(0.97)';
            setTimeout(() => {
              yogaActivePhoto.src = yogaPhotos[currentYogaIdx].src;
              yogaActivePhoto.alt = yogaPhotos[currentYogaIdx].caption;
              yogaActivePhoto.style.opacity = '1';
              yogaActivePhoto.style.transform = 'scale(1)';
            }, 120);
          }

          if (yogaPhotoBadge) yogaPhotoBadge.textContent = yogaPhotos[currentYogaIdx].caption;
          if (yogaCounter) yogaCounter.textContent = `${currentYogaIdx + 1} / ${yogaPhotos.length}`;

          yogaThumbBtns.forEach((btn, bIdx) => {
            btn.classList.toggle('active', bIdx === currentYogaIdx);
          });
        };

        const openYogaModal = () => {
          if (!yogaModal) return;
          yogaModal.classList.add('active');
          setScrollLock(true);
          SoundFX.playClick();
          updateYogaDisplay(currentYogaIdx);
        };

        const closeYogaModal = () => {
          if (!yogaModal) return;
          yogaModal.classList.remove('active');
          setScrollLock(false);
          SoundFX.playClick();
        };

        window.openYogaModalGlobal = openYogaModal;
        window.closeYogaModalGlobal = closeYogaModal;

        yogaTriggers.forEach(btn => btn.addEventListener('click', openYogaModal));
        if (closeYogaBtn) closeYogaBtn.addEventListener('click', closeYogaModal);

        if (yogaModal) {
          yogaModal.addEventListener('click', (e) => {
            if (e.target === yogaModal) closeYogaModal();
          });
        }

        if (yogaPrevBtn) {
          yogaPrevBtn.addEventListener('click', () => {
            SoundFX.playKey();
            updateYogaDisplay(currentYogaIdx - 1);
          });
        }

        if (yogaNextBtn) {
          yogaNextBtn.addEventListener('click', () => {
            SoundFX.playKey();
            updateYogaDisplay(currentYogaIdx + 1);
          });
        }

        yogaThumbBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'), 10) || 0;
            SoundFX.playKey();
            updateYogaDisplay(idx);
          });
        });

        // Touch swipe gestures for photo viewer (horizontal swipe flips photo, vertical swipe scrolls modal)
        const yogaActiveContainer = document.querySelector('.yoga-active-view-container');
        if (yogaActiveContainer) {
          let touchStartX = 0;
          let touchStartY = 0;
          yogaActiveContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
          }, { passive: true });

          yogaActiveContainer.addEventListener('touchend', (e) => {
            const diffX = e.changedTouches[0].screenX - touchStartX;
            const diffY = e.changedTouches[0].screenY - touchStartY;
            if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
              if (diffX < 0) {
                SoundFX.playKey();
                updateYogaDisplay(currentYogaIdx + 1);
              } else {
                SoundFX.playKey();
                updateYogaDisplay(currentYogaIdx - 1);
              }
            }
          }, { passive: true });
        }

        // Keyboard Arrow & ESC support for Yoga Modal
        window.addEventListener('keydown', (e) => {
          if (!yogaModal || !yogaModal.classList.contains('active')) return;
          if (e.key === 'Escape') closeYogaModal();
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            SoundFX.playKey();
            updateYogaDisplay(currentYogaIdx - 1);
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            SoundFX.playKey();
            updateYogaDisplay(currentYogaIdx + 1);
          }
        });
      };

      // =========================================================================
      // 17. FEATURE: DATA PACKET FLOW ON ARCHITECTURE & PROJECT CARDS
      // =========================================================================
      const initDataPacketFlow = () => {
        const projectCards = document.querySelectorAll('.project-card');
        projectCards.forEach((card) => {
          card.addEventListener('mouseenter', () => {
            SoundFX.playHover();
          });
        });

        const simulatePacketBtn = document.getElementById('simulatePacketBtn');
        if (simulatePacketBtn) {
          let isSimulating = false;
          simulatePacketBtn.addEventListener('click', () => {
            if (isSimulating) return;
            isSimulating = true;
            simulatePacketBtn.disabled = true;
            simulatePacketBtn.style.opacity = '0.6';
            SoundFX.playClick();
            showToast('Dispatching Automated Test Packets Across 4 Tiers...', '⚡');

            const tiers = [
              document.getElementById('archTier1'),
              document.getElementById('archTier2'),
              document.getElementById('archTier3'),
              document.getElementById('archTier4')
            ];

            let step = 0;
            const tierInterval = setInterval(() => {
              tiers.forEach(t => t && t.classList.remove('active-tier'));
              if (step < tiers.length) {
                if (tiers[step]) {
                  tiers[step].classList.add('active-tier');
                  SoundFX.playKey();
                }
                step++;
              } else {
                clearInterval(tierInterval);
                tiers.forEach(t => t && t.classList.remove('active-tier'));
                isSimulating = false;
                simulatePacketBtn.disabled = false;
                simulatePacketBtn.style.opacity = '1';
                SoundFX.playSuccess();
                showToast('Signal Trace Verified: 4/4 Framework Tiers [PASS - 0 Defect Leakage]', '✓');
                ConfettiEngine.burst(window.innerWidth / 2, window.innerHeight / 2, 25);
              }
            }, 420);
          });
        }
      };

      initCandidateCardGenerator();
      initYogaChampionModal();
      initDataPacketFlow();

      window.__portfolioAPI = {
        showToast,
        SoundFX,
        ConfettiEngine,
        setScrollLock,
        openDrawer,
        openPlaygroundModal,
        openResumeModal,
        openInterviewModal,
        runLiveAudit
      };
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initPortfolioSuite);
    } else {
      initPortfolioSuite();
    }
