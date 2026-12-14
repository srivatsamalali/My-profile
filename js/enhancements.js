/* ==========================================================================
   ENHANCEMENT SUITE: NAV SCROLLSPY, ALLURE TELEMETRY, API SANDBOX & DEEP LINKS
   ========================================================================== */
(() => {
  const initEnhancements = () => {
    const api = window.__portfolioAPI || {};
    const notify = (msg, icon = '✓') => {
      if (typeof api.showToast === 'function') api.showToast(msg, icon);
    };
    const playClick = () => {
      if (api.SoundFX && typeof api.SoundFX.playClick === 'function') api.SoundFX.playClick();
    };
    const playSuccess = () => {
      if (api.SoundFX && typeof api.SoundFX.playSuccess === 'function') api.SoundFX.playSuccess();
    };

    // -----------------------------------------------------------------------
    // 1. Top Navigation Active Section ScrollSpy
    // -----------------------------------------------------------------------
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const trackedSections = navLinks
      .map(link => {
        const id = link.getAttribute('href').slice(1);
        const el = document.getElementById(id);
        return el ? { id, el, link } : null;
      })
      .filter(Boolean);

    const updateActiveNav = () => {
      if (trackedSections.length === 0) return;
      const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (scrollY < 260) {
        navLinks.forEach(l => l.classList.remove('active'));
        return;
      }
      const probe = scrollY + 180;
      let current = null;
      for (let i = trackedSections.length - 1; i >= 0; i--) {
        if (trackedSections[i].el.offsetTop <= probe) {
          current = trackedSections[i];
          break;
        }
      }
      navLinks.forEach(l => l.classList.toggle('active', Boolean(current && l === current.link)));
    };

    let navSpyScheduled = false;
    window.addEventListener('scroll', () => {
      if (navSpyScheduled) return;
      navSpyScheduled = true;
      requestAnimationFrame(() => {
        navSpyScheduled = false;
        updateActiveNav();
      });
    }, { passive: true });
    updateActiveNav();

    // -----------------------------------------------------------------------
    // 2. Pipeline Health Cards -> Interactive Allure Telemetry Drawer
    // -----------------------------------------------------------------------
    const pipelineReports = {
      regression: {
        meta: 'JENKINS CI/CD · NIGHTLY GRID #412',
        title: 'Daily Regression Suite — Allure Telemetry',
        overview: 'Parallel execution across 8 Dockerized Selenium Grid 4 nodes with ThreadLocal<WebDriver> isolation and automatic screenshot + DOM snapshot capture on retry.',
        stats: [
          { val: '456', lbl: 'Total Specs' },
          { val: '99.8%', lbl: 'Pass Rate' },
          { val: '1', lbl: 'Auto-Retried' },
          { val: '4m 12s', lbl: 'Grid Duration' }
        ],
        passPct: 99.3,
        retryPct: 0.7,
        failPct: 0,
        matrix: [
          { env: 'Chrome 130 · Linux Grid (4 threads)', timing: '1m 48s · 180/180', status: 'PASS' },
          { env: 'Safari 18 · macOS Sequoia', timing: '1m 14s · 120/120', status: 'PASS' },
          { env: 'Firefox 132 & Edge 130', timing: '1m 10s · 156/156', status: 'PASS' }
        ],
        ctaLabel: 'Open Live Automation IDE',
        ctaTarget: 'playground'
      },
      api: {
        meta: 'REST ASSURED 5.4 · CONTRACT SUITE #289',
        title: 'API Contract Matrix — Schema & SLA Report',
        overview: 'Automated contract verification validating HTTP status codes, JSON Schema definitions, OAuth2 token rotation, and sub-250ms p95 gateway latency SLAs.',
        stats: [
          { val: '184', lbl: 'Endpoints' },
          { val: '100%', lbl: 'Schema Valid' },
          { val: '42s', lbl: 'Suite Runtime' },
          { val: '118ms', lbl: 'p95 Latency' }
        ],
        passPct: 100,
        retryPct: 0,
        failPct: 0,
        matrix: [
          { env: 'POST /api/v1/payments/authorize', timing: '112ms · JSON Schema OK', status: 'PASS' },
          { env: 'GET /api/v1/checkout/regions/validate', timing: '89ms · 5 Regions OK', status: 'PASS' },
          { env: 'POST /api/v1/flights/pnr/reserve', timing: '134ms · PNR Contract OK', status: 'PASS' }
        ],
        ctaLabel: 'Launch RestAssured API Lab',
        ctaTarget: 'apiSandbox'
      },
      crossbrowser: {
        meta: 'SELENIUM 4 POM · 5 GLOBAL REGIONS',
        title: 'Cross-Browser & Localization Matrix',
        overview: 'Multi-region UI and localized checkout verification across US, UK, CA, JP, and AU storefronts using unified Page Object Model locators and currency format assertions.',
        stats: [
          { val: '5', lbl: 'Storefronts' },
          { val: '4', lbl: 'Browser Engines' },
          { val: '0', lbl: 'Layout Breaks' },
          { val: '100%', lbl: 'A11y Checks' }
        ],
        passPct: 100,
        retryPct: 0,
        failPct: 0,
        matrix: [
          { env: 'Desktop 1440px (US / UK / CA)', timing: 'Chrome, Safari, Edge', status: 'PASS' },
          { env: 'Desktop 1440px (JP / AU)', timing: 'UTF-8 & Tax Rules', status: 'PASS' },
          { env: 'Mobile Viewport 390x844', timing: 'Touch & Responsive DOM', status: 'PASS' }
        ],
        ctaLabel: 'Run Live DOM Audit',
        ctaTarget: 'audit'
      },
      shiftleft: {
        meta: 'SHIFT-LEFT QA · SPRINT DEFECT TELEMETRY',
        title: 'Pre-Production Defect Discovery Report',
        overview: 'Early contract mocking, boundary-value card validations, and PR-gated Cucumber BDD checks intercepting regressions in sprint branches before staging merges.',
        stats: [
          { val: '243', lbl: 'Bugs Caught' },
          { val: '0', lbl: 'Prod Leaks' },
          { val: '100%', lbl: 'PR Gate Coverage' },
          { val: '-68%', lbl: 'Triage Cycle' }
        ],
        passPct: 98.5,
        retryPct: 1.5,
        failPct: 0,
        matrix: [
          { env: 'Payment Luhn & CVV Boundary Gate', timing: 'PR #118 · Caught Edge Case', status: 'PASS' },
          { env: 'ACH Idempotency & Retry Guard', timing: 'PR #124 · Verified', status: 'PASS' },
          { env: 'Cucumber @Smoke Tag Pipeline', timing: 'PR #131 · Auto-Merged', status: 'PASS' }
        ],
        ctaLabel: 'Open 3D Card Verifier',
        ctaTarget: 'cardStudio'
      }
    };

    const openPipelineTelemetry = (reportKey) => {
      const rep = pipelineReports[reportKey];
      const drawerOverlay = document.getElementById('drawerOverlay');
      const drawerBody = document.getElementById('drawerBody');
      if (!rep || !drawerOverlay || !drawerBody) return;

      playClick();
      drawerBody.innerHTML = `
        <div>
          <div class="drawer-meta-pill">${rep.meta}</div>
          <h2 class="drawer-title">${rep.title}</h2>
        </div>

        <div>
          <div class="drawer-section-title">Execution Overview</div>
          <p style="font-size:0.9rem; color:var(--text-muted); line-height:1.6;">${rep.overview}</p>
        </div>

        <div>
          <div class="drawer-section-title">Suite Summary Telemetry</div>
          <div class="allure-summary-grid">
            ${rep.stats.map(s => `
              <div class="allure-stat-tile">
                <div class="allure-stat-val">${s.val}</div>
                <div class="allure-stat-lbl">${s.lbl}</div>
              </div>
            `).join('')}
          </div>
          <div class="allure-progress-bar" aria-label="Test result distribution">
            <div class="allure-seg-pass" style="width:${rep.passPct}%"></div>
            <div class="allure-seg-retry" style="width:${rep.retryPct}%"></div>
            <div class="allure-seg-fail" style="width:${rep.failPct}%"></div>
          </div>
        </div>

        <div>
          <div class="drawer-section-title">Environment &amp; Assertion Matrix</div>
          <div class="allure-matrix-list">
            ${rep.matrix.map(row => `
              <div class="allure-matrix-row">
                <div>
                  <div style="font-weight:600; color:var(--color);">${row.env}</div>
                  <div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">${row.timing}</div>
                </div>
                <span class="allure-pill-pass">${row.status}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="margin-top:6px;">
          <button type="button" class="btn btn-primary" id="allureLaunchCtaBtn">${rep.ctaLabel} →</button>
        </div>
      `;

      const ctaBtn = document.getElementById('allureLaunchCtaBtn');
      if (ctaBtn) {
        ctaBtn.addEventListener('click', () => {
          drawerOverlay.classList.remove('active');
          if (typeof api.setScrollLock === 'function') api.setScrollLock(false);
          if (rep.ctaTarget === 'audit' && typeof api.runLiveAudit === 'function') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => api.runLiveAudit(), 350);
          } else if (typeof api.openPlaygroundModal === 'function') {
            api.openPlaygroundModal(rep.ctaTarget);
          }
        });
      }

      drawerOverlay.classList.add('active');
      if (typeof api.setScrollLock === 'function') api.setScrollLock(true);
    };

    document.querySelectorAll('.pipeline-card[data-pipeline-report]').forEach(card => {
      const key = card.getAttribute('data-pipeline-report');
      card.addEventListener('click', () => openPipelineTelemetry(key));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPipelineTelemetry(key);
        }
      });
    });

    // -----------------------------------------------------------------------
    // 3. RestAssured API Contract Sandbox (#modalPanelApiSandbox)
    // -----------------------------------------------------------------------
    const apiPresets = {
      citi: {
        method: 'POST',
        url: 'https://api.srivatsamalali.com/v1/payments/authorize',
        slaMs: 250,
        schemaName: 'schemas/payment-auth-v1.json',
        payload: {
          transactionId: 'TXN-ACH-884920',
          accountTier: 'WEALTH_PRIME',
          amountInr: 50000,
          currency: 'INR',
          idempotencyKey: 'idem-9f2a-41bc'
        },
        validate: (data) => {
          const errs = [];
          if (!data || typeof data !== 'object') errs.push('Payload must be a JSON object');
          if (!data.transactionId || typeof data.transactionId !== 'string') errs.push('Missing string field: transactionId');
          if (typeof data.amountInr !== 'number' || data.amountInr <= 0) errs.push('amountInr must be a positive number');
          if (data.currency !== 'INR' && data.currency !== 'USD') errs.push('currency must be INR or USD');
          return errs;
        },
        buildResponse: (data) => ({
          status: 'APPROVED',
          authCode: 'AUTH-884920',
          transactionId: data.transactionId,
          settledAmount: data.amountInr,
          currency: data.currency,
          ledgerSync: 'FLEXCUBE_VERIFIED'
        })
      },
      apple: {
        method: 'GET',
        url: 'https://api.srivatsamalali.com/v1/checkout/regions/validate',
        slaMs: 200,
        schemaName: 'schemas/region-checkout-v2.json',
        payload: {
          regionCode: 'US',
          locale: 'en_US',
          skuId: 'MBP-M4-16-SPACEBLK',
          verifyTaxMatrix: true
        },
        validate: (data) => {
          const errs = [];
          if (!['US', 'UK', 'CA', 'JP', 'AU'].includes(data.regionCode)) {
            errs.push('regionCode must be one of US, UK, CA, JP, AU');
          }
          if (!data.skuId || typeof data.skuId !== 'string') errs.push('Missing string field: skuId');
          return errs;
        },
        buildResponse: (data) => ({
          regionCode: data.regionCode,
          storefrontStatus: 'HEALTHY',
          skuId: data.skuId,
          taxValidation: data.verifyTaxMatrix ? 'PASSED' : 'SKIPPED',
          localizationAssertions: 42
        })
      },
      aircanada: {
        method: 'POST',
        url: 'https://api.srivatsamalali.com/v1/flights/pnr/reserve',
        slaMs: 250,
        schemaName: 'schemas/pnr-reservation-v1.json',
        payload: {
          pnrLocator: 'AC9042',
          route: 'YYZ-BLR',
          passengers: 2,
          baggageTier: 'PRIORITY_2PC'
        },
        validate: (data) => {
          const errs = [];
          if (!data.pnrLocator || String(data.pnrLocator).length < 5) errs.push('pnrLocator must be at least 5 characters');
          if (typeof data.passengers !== 'number' || data.passengers < 1) errs.push('passengers must be >= 1');
          return errs;
        },
        buildResponse: (data) => ({
          pnrLocator: data.pnrLocator,
          bookingState: 'CONFIRMED',
          route: data.route,
          passengersConfirmed: data.passengers,
          seatAllocation: 'ASSIGNED'
        })
      }
    };

    const apiPanel = document.getElementById('modalPanelApiSandbox');
    if (apiPanel) {
      let currentPresetKey = 'citi';
      const presetBtns = apiPanel.querySelectorAll('.api-preset-btn');
      const chaosSelect = document.getElementById('apiChaosSelect');
      const endpointLabel = document.getElementById('apiEndpointUrlLabel');
      const slaLabel = document.getElementById('apiSlaLabel');
      const payloadInput = document.getElementById('apiPayloadInput');
      const responsePre = document.getElementById('apiResponsePre');
      const assertionsBox = document.getElementById('apiAssertionsBox');
      const statusChip = document.getElementById('apiStatusChip');
      const sendBtn = document.getElementById('apiSendRequestBtn');

      const loadPreset = (key) => {
        const preset = apiPresets[key];
        if (!preset) return;
        currentPresetKey = key;
        presetBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-preset') === key));
        if (endpointLabel) endpointLabel.textContent = `${preset.method} ${preset.url}`;
        if (slaLabel) slaLabel.textContent = `SLA < ${preset.slaMs}ms · ${preset.schemaName}`;
        if (payloadInput) payloadInput.value = JSON.stringify(preset.payload, null, 2);
        if (statusChip) {
          statusChip.textContent = 'READY';
          statusChip.className = 'api-status-chip ok';
        }
        if (responsePre) {
          responsePre.className = 'api-response-pre';
          responsePre.textContent = '// Edit JSON payload or switch Chaos Mode, then click [Send & Assert].';
        }
        if (assertionsBox) {
          assertionsBox.innerHTML = '<div class="api-assert-line info">given().spec(reqSpec).when().request().then().assertThat()...</div>';
        }
      };

      const executeApiSandbox = () => {
        const preset = apiPresets[currentPresetKey];
        if (!preset || !payloadInput || !responsePre || !assertionsBox) return;
        playClick();

        let parsed;
        try {
          parsed = JSON.parse(payloadInput.value);
        } catch (err) {
          if (statusChip) {
            statusChip.textContent = '400 INVALID JSON';
            statusChip.className = 'api-status-chip err';
          }
          responsePre.className = 'api-response-pre is-error';
          responsePre.textContent = JSON.stringify({ error: 'MALFORMED_JSON_PAYLOAD', message: err.message }, null, 2);
          assertionsBox.innerHTML = `<div class="api-assert-line fail">✗ Assert.fail("Request body is not valid JSON: ${err.message}")</div>`;
          notify('Invalid JSON syntax in payload!', '❌');
          return;
        }

        const mode = chaosSelect ? chaosSelect.value : 'ok';
        const schemaErrors = preset.validate(parsed);
        const simulatedMs = mode === 'sla' ? preset.slaMs + 145 : Math.floor(72 + Math.random() * 68);

        let statusCode = 200;
        let responseBody;
        if (mode === 'schema' || schemaErrors.length > 0) {
          statusCode = 400;
          responseBody = {
            error: 'CONTRACT_SCHEMA_VIOLATION',
            violations: schemaErrors.length ? schemaErrors : ['Injected missing required contract field']
          };
        } else if (mode === 'rule') {
          statusCode = 422;
          responseBody = {
            error: 'BUSINESS_RULE_REJECTED',
            reason: 'Risk threshold exceeded for unverified settlement rule'
          };
        } else if (mode === 'sla') {
          statusCode = 504;
          responseBody = {
            error: 'GATEWAY_SLA_TIMEOUT',
            elapsedMs: simulatedMs,
            slaLimitMs: preset.slaMs
          };
        } else {
          responseBody = preset.buildResponse(parsed);
        }

        const isPass = statusCode === 200 && simulatedMs <= preset.slaMs;
        if (statusChip) {
          statusChip.textContent = `${statusCode} · ${simulatedMs}ms`;
          statusChip.className = `api-status-chip ${isPass ? 'ok' : 'err'}`;
        }

        responsePre.className = `api-response-pre ${isPass ? '' : 'is-error'}`;
        responsePre.textContent = JSON.stringify(responseBody, null, 2);

        const assertions = [
          {
            ok: statusCode === 200,
            text: `statusCode(200) -> ${statusCode === 200 ? 'PASS (200 OK)' : `FAIL (expected 200, got ${statusCode})`}`
          },
          {
            ok: schemaErrors.length === 0 && mode !== 'schema',
            text: `matchesJsonSchema("${preset.schemaName}") -> ${schemaErrors.length === 0 && mode !== 'schema' ? 'PASS' : 'FAIL'}`
          },
          {
            ok: simulatedMs <= preset.slaMs,
            text: `time(lessThan(${preset.slaMs}L)) -> ${simulatedMs}ms (${simulatedMs <= preset.slaMs ? 'PASS' : 'SLA BREACH'})`
          }
        ];

        assertionsBox.innerHTML = assertions
          .map(a => `<div class="api-assert-line ${a.ok ? 'pass' : 'fail'}">${a.ok ? '✔' : '✗'} ${a.text}</div>`)
          .join('');

        if (isPass) {
          playSuccess();
          notify(`RestAssured Contract Verified (${simulatedMs}ms)`, '⚡');
        } else {
          notify(`Contract Assertion Failed (${statusCode})`, '⚠️');
        }
      };

      presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          playClick();
          loadPreset(btn.getAttribute('data-preset'));
        });
      });

      if (sendBtn) sendBtn.addEventListener('click', executeApiSandbox);
      loadPreset('citi');
    }

    // -----------------------------------------------------------------------
    // 4. Contact Copy Statement & Shareable Portfolio Link Actions
    // -----------------------------------------------------------------------
    const contactCopyMsgBtn = document.getElementById('contactCopyMsgBtn');
    const contactShareLinkBtn = document.getElementById('contactShareLinkBtn');

    if (contactCopyMsgBtn) {
      contactCopyMsgBtn.addEventListener('click', () => {
        const statement = typeof window.buildContactStatement === 'function'
          ? window.buildContactStatement().fullStatement
          : 'Hi Srivatsa, I would love to connect regarding QA Automation opportunities.';
        navigator.clipboard.writeText(statement).then(() => {
          playSuccess();
          notify('Formatted message copied to clipboard!', '📋');
        });
      });
    }

    if (contactShareLinkBtn) {
      contactShareLinkBtn.addEventListener('click', () => {
        const shareUrl = 'https://srivatsamalali.com/';
        navigator.clipboard.writeText(shareUrl).then(() => {
          playSuccess();
          notify('Copied https://srivatsamalali.com/ to clipboard!', '🔗');
        });
      });
    }

    // -----------------------------------------------------------------------
    // 5. URL Deep-Link Router (?lab=, ?modal=, ?focus=)
    // -----------------------------------------------------------------------
    try {
      const params = new URLSearchParams(window.location.search);
      const labParam = params.get('lab');
      const modalParam = params.get('modal');
      const focusParam = params.get('focus');

      if (labParam || modalParam || focusParam) {
        setTimeout(() => {
          if (labParam && typeof api.openPlaygroundModal === 'function') {
            api.openPlaygroundModal(labParam);
          } else if (modalParam === 'resume' && typeof api.openResumeModal === 'function') {
            api.openResumeModal();
          } else if (modalParam === 'card' && typeof window.openCardGenModal === 'function') {
            window.openCardGenModal();
          } else if (modalParam === 'interview' && typeof api.openInterviewModal === 'function') {
            api.openInterviewModal();
          } else if (modalParam === 'yoga' && typeof window.openYogaModalGlobal === 'function') {
            window.openYogaModalGlobal();
          } else if (focusParam && typeof api.openDrawer === 'function') {
            api.openDrawer(focusParam);
          }
        }, 350);
      }
    } catch (e) { }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEnhancements);
  } else {
    initEnhancements();
  }
})();

