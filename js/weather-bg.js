/* ==========================================================================
   REGION-AWARE LIVE WEATHER & SMOOTH ATMOSPHERIC BACKGROUND ENGINE
   Detects visitor region (IP / Timezone / Optional GPS), fetches live
   Open-Meteo weather (zero API key), and renders 60fps smooth canvas animations.
   ========================================================================== */
(() => {
  const CACHE_KEY = 'srivatsa_weather_cache_v1';
  const MODE_OVERRIDE_KEY = 'srivatsa_weather_override_v1';
  const CACHE_TTL_MS = 15 * 60 * 1000;

  const TZ_COORDS = {
    'Asia/Kolkata': { city: 'Bangalore', region: 'IN', lat: 12.9716, lon: 77.5946 },
    'Asia/Calcutta': { city: 'Bangalore', region: 'IN', lat: 12.9716, lon: 77.5946 },
    'America/New_York': { city: 'New York', region: 'US', lat: 40.7128, lon: -74.006 },
    'America/Chicago': { city: 'Chicago', region: 'US', lat: 41.8781, lon: -87.6298 },
    'America/Denver': { city: 'Denver', region: 'US', lat: 39.7392, lon: -104.9903 },
    'America/Los_Angeles': { city: 'San Francisco', region: 'US', lat: 37.7749, lon: -122.4194 },
    'America/Toronto': { city: 'Toronto', region: 'CA', lat: 43.6532, lon: -79.3832 },
    'America/Vancouver': { city: 'Vancouver', region: 'CA', lat: 49.2827, lon: -123.1207 },
    'Europe/London': { city: 'London', region: 'UK', lat: 51.5072, lon: -0.1276 },
    'Europe/Paris': { city: 'Paris', region: 'FR', lat: 48.8566, lon: 2.3522 },
    'Europe/Berlin': { city: 'Berlin', region: 'DE', lat: 52.52, lon: 13.405 },
    'Asia/Dubai': { city: 'Dubai', region: 'AE', lat: 25.2048, lon: 55.2708 },
    'Asia/Singapore': { city: 'Singapore', region: 'SG', lat: 1.3521, lon: 103.8198 },
    'Asia/Tokyo': { city: 'Tokyo', region: 'JP', lat: 35.6762, lon: 139.6503 },
    'Australia/Sydney': { city: 'Sydney', region: 'AU', lat: -33.8688, lon: 151.2093 }
  };

  const WMO_LABELS = {
    0: 'Clear Sky',
    1: 'Mostly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast Clouds',
    45: 'Misty Fog',
    48: 'Freezing Fog',
    51: 'Light Drizzle',
    53: 'Moderate Drizzle',
    55: 'Dense Drizzle',
    56: 'Freezing Drizzle',
    57: 'Heavy Freezing Drizzle',
    61: 'Light Rain',
    63: 'Moderate Rain',
    65: 'Heavy Rain',
    66: 'Freezing Rain',
    67: 'Heavy Freezing Rain',
    71: 'Light Snow',
    73: 'Moderate Snow',
    75: 'Heavy Snow',
    77: 'Snow Grains',
    80: 'Rain Showers',
    81: 'Heavy Showers',
    82: 'Violent Showers',
    85: 'Snow Showers',
    86: 'Heavy Snow Showers',
    95: 'Thunderstorm',
    96: 'Storm & Hail',
    99: 'Severe Storm'
  };

  const mapWmoToCondition = (code, isDay) => {
    const day = Boolean(isDay);
    if (code === 0 || code === 1) return day ? 'clear-day' : 'clear-night';
    if (code === 2) return day ? 'partly-cloudy-day' : 'partly-cloudy-night';
    if (code === 3) return 'cloudy';
    if (code === 45 || code === 48) return 'fog';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if (code >= 95) return 'storm';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
    return day ? 'clear-day' : 'clear-night';
  };

  const CONDITION_META = {
    'clear-day': { label: 'Sunny', icon: 'sun' },
    'clear-night': { label: 'Clear Night', icon: 'moon' },
    'partly-cloudy-day': { label: 'Partly Cloudy', icon: 'sun-cloud' },
    'partly-cloudy-night': { label: 'Cloudy Night', icon: 'moon-cloud' },
    'cloudy': { label: 'Overcast', icon: 'cloud' },
    'rain': { label: 'Rainy', icon: 'rain' },
    'storm': { label: 'Storm', icon: 'storm' },
    'snow': { label: 'Snowy', icon: 'snow' },
    'fog': { label: 'Misty Fog', icon: 'fog' }
  };

  const getAnimatedIconSvg = (iconType) => {
    switch (iconType) {
      case 'sun':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round">
          <circle cx="12" cy="12" r="4" fill="#fbbf24" stroke="#f59e0b"/>
          <g class="w-anim-spin">
            <line x1="12" y1="2" x2="12" y2="4.5"/><line x1="12" y1="19.5" x2="12" y2="22"/>
            <line x1="4.93" y1="4.93" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.07" y2="19.07"/>
            <line x1="2" y1="12" x2="4.5" y2="12"/><line x1="19.5" y1="12" x2="22" y2="12"/>
            <line x1="4.93" y1="19.07" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.07" y2="4.93"/>
          </g>
        </svg>`;
      case 'moon':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round">
          <path class="w-anim-pulse" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="rgba(56,189,248,0.22)"/>
        </svg>`;
      case 'sun-cloud':
        return `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round">
          <circle class="w-anim-pulse" cx="9" cy="9" r="3.5" fill="#fbbf24" stroke="#f59e0b"/>
          <path class="w-anim-float" d="M17.5 19H9a4 4 0 0 1-.4-7.98A4.5 4.5 0 0 1 17.3 12a3.5 3.5 0 0 1 .2 7z" fill="rgba(148,163,184,0.28)" stroke="#94a3b8"/>
        </svg>`;
      case 'moon-cloud':
        return `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round">
          <path class="w-anim-pulse" d="M12.5 4.5a5 5 0 0 0 4.5 6.8A5 5 0 1 1 12.5 4.5z" fill="rgba(56,189,248,0.2)" stroke="#38bdf8"/>
          <path class="w-anim-float" d="M17.5 19H8.5a3.5 3.5 0 0 1-.3-6.98A4 4 0 0 1 16 13a3 3 0 0 1 1.5 6z" fill="rgba(148,163,184,0.25)" stroke="#94a3b8"/>
        </svg>`;
      case 'rain':
        return `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round">
          <path class="w-anim-float" d="M18 14H7a4 4 0 0 1-.4-7.98A5 5 0 0 1 16.5 7.5a3.3 3.3 0 0 1 1.5 6.5z" fill="rgba(56,189,248,0.16)" stroke="#94a3b8"/>
          <g class="w-anim-rain" stroke="#38bdf8">
            <line x1="8" y1="16" x2="7" y2="20"/><line x1="12" y1="17" x2="11" y2="21"/><line x1="16" y1="16" x2="15" y2="20"/>
          </g>
        </svg>`;
      case 'storm':
        return `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path class="w-anim-float" d="M18 13H7a4 4 0 0 1-.4-7.98A5 5 0 0 1 16.5 6.5a3.3 3.3 0 0 1 1.5 6.5z" fill="rgba(168,85,247,0.2)" stroke="#94a3b8"/>
          <polyline class="w-anim-pulse" points="13 13 10.5 17.5 13.5 17.5 11.5 22" stroke="#fbbf24"/>
        </svg>`;
      case 'snow':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="1.8" stroke-linecap="round">
          <g class="w-anim-spin">
            <line x1="12" y1="3" x2="12" y2="21"/><line x1="4.2" y1="7.5" x2="19.8" y2="16.5"/><line x1="19.8" y1="7.5" x2="4.2" y2="16.5"/>
          </g>
        </svg>`;
      case 'fog':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round">
          <g class="w-anim-float">
            <line x1="4" y1="9" x2="20" y2="9"/><line x1="6" y1="13" x2="18" y2="13"/><line x1="4" y1="17" x2="19" y2="17"/>
          </g>
        </svg>`;
      default:
        return `<svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round">
          <path class="w-anim-float" d="M18 17H7a4.5 4.5 0 0 1-.4-8.98A5.5 5.5 0 0 1 17.4 9.5a3.8 3.8 0 0 1 .6 7.5z" fill="rgba(148,163,184,0.2)"/>
        </svg>`;
    }
  };

  const fetchWithTimeout = async (url, timeoutMs = 3500) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const getTimezoneFallbackLocation = () => {
    let tz = 'Asia/Kolkata';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
    } catch (e) {}
    if (TZ_COORDS[tz]) return { ...TZ_COORDS[tz], source: 'timezone' };
    const cityPart = tz.split('/').pop().replace(/_/g, ' ') || 'Local';
    return { city: cityPart, region: 'Region', lat: 12.9716, lon: 77.5946, source: 'timezone-default' };
  };

  const detectRegion = async () => {
    try {
      const geo = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', 3200);
      if (geo && geo.latitude && geo.longitude) {
        return {
          city: geo.city || geo.region || 'Your Region',
          region: geo.country_code || geo.country || '',
          lat: parseFloat(geo.latitude),
          lon: parseFloat(geo.longitude),
          source: 'ip'
        };
      }
    } catch (e) {}

    try {
      const ipapi = await fetchWithTimeout('https://ipapi.co/json/', 3200);
      if (ipapi && ipapi.latitude && ipapi.longitude) {
        return {
          city: ipapi.city || ipapi.region || 'Your Region',
          region: ipapi.country_code || '',
          lat: parseFloat(ipapi.latitude),
          lon: parseFloat(ipapi.longitude),
          source: 'ip'
        };
      }
    } catch (e) {}

    return getTimezoneFallbackLocation();
  };

  const fetchOpenMeteo = async (loc) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(loc.lat)}&longitude=${encodeURIComponent(loc.lon)}&current=temperature_2m,weather_code,is_day,wind_speed_10m,cloud_cover&timezone=auto`;
    const data = await fetchWithTimeout(url, 4000);
    if (!data || !data.current) throw new Error('Invalid weather response');
    const c = data.current;
    const code = typeof c.weather_code === 'number' ? c.weather_code : 0;
    const isDay = c.is_day === 1;
    return {
      city: loc.city,
      region: loc.region,
      lat: loc.lat,
      lon: loc.lon,
      tempC: Math.round(c.temperature_2m),
      windKmh: Math.round(c.wind_speed_10m || 8),
      cloudCover: Math.round(c.cloud_cover || 0),
      weatherCode: code,
      isDay,
      label: WMO_LABELS[code] || (isDay ? 'Clear Sky' : 'Clear Night'),
      condition: mapWmoToCondition(code, isDay),
      fetchedAt: Date.now()
    };
  };

  const initWeatherEngine = () => {
    const canvas = document.getElementById('weatherAmbientCanvas');
    const pillBtn = document.getElementById('weatherHudBtn');
    const pillIcon = document.getElementById('weatherHudIcon');
    const pillText = document.getElementById('weatherHudText');
    const dropdown = document.getElementById('weatherDropdown');
    const ddRegion = document.getElementById('weatherDdRegion');
    const ddSummary = document.getElementById('weatherDdSummary');
    const ddMeta = document.getElementById('weatherDdMeta');
    const gpsBtn = document.getElementById('weatherGpsBtn');
    const modeChips = document.querySelectorAll('.weather-mode-chip');

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const hr = new Date().getHours();
    const defaultDay = hr >= 6 && hr < 18;
    const tzLoc = getTimezoneFallbackLocation();

    let liveWeather = {
      city: tzLoc.city,
      region: tzLoc.region,
      tempC: defaultDay ? 26 : 21,
      windKmh: 10,
      cloudCover: 20,
      weatherCode: 0,
      isDay: defaultDay,
      label: defaultDay ? 'Clear Sky' : 'Clear Night',
      condition: defaultDay ? 'clear-day' : 'clear-night',
      fetchedAt: 0
    };

    let overrideMode = null;
    try {
      const savedOverride = localStorage.getItem(MODE_OVERRIDE_KEY);
      if (savedOverride && savedOverride !== 'auto' && CONDITION_META[savedOverride]) {
        overrideMode = savedOverride;
      }
    } catch (e) {}

    const getActiveCondition = () => overrideMode || liveWeather.condition || 'clear-day';

    const updateHudUI = () => {
      const cond = getActiveCondition();
      const meta = CONDITION_META[cond] || CONDITION_META['clear-day'];

      if (pillIcon) pillIcon.innerHTML = getAnimatedIconSvg(meta.icon);
      if (pillText) {
        const tempStr = typeof liveWeather.tempC === 'number' ? `${liveWeather.tempC}°C` : meta.label;
        pillText.textContent = overrideMode ? meta.label : tempStr;
      }
      if (pillBtn) {
        const locStr = liveWeather.region ? `${liveWeather.city}, ${liveWeather.region}` : liveWeather.city;
        pillBtn.title = `${locStr} · ${liveWeather.label} (${liveWeather.tempC}°C) — Click to switch weather animation`;
      }
      if (ddRegion) {
        ddRegion.textContent = liveWeather.region
          ? `${liveWeather.city}, ${liveWeather.region}`
          : liveWeather.city;
      }
      if (ddSummary) {
        ddSummary.textContent = overrideMode
          ? `Preview: ${meta.label}`
          : `${liveWeather.tempC}°C · ${liveWeather.label}`;
      }
      if (ddMeta) {
        ddMeta.textContent = `Wind ${liveWeather.windKmh} km/h · Clouds ${liveWeather.cloudCover}%`;
      }

      const activeBtnKey = overrideMode || 'auto';
      modeChips.forEach(chip => {
        chip.classList.toggle('active', chip.getAttribute('data-weather-mode') === activeBtnKey);
      });
    };

    // Canvas Atmospheric Particle Systems
    let ctx = canvas ? canvas.getContext('2d') : null;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let shootingStars = [];
    let sunMotes = [];
    let clouds = [];
    let raindrops = [];
    let ripples = [];
    let snowflakes = [];
    let fogBands = [];
    let lightningAlpha = 0;
    let lightningTimer = 0;
    let lightningBolt = null;
    let sceneClock = 0;
    let sceneFade = 1;
    let lastRenderedCondition = '';

    const rebuildPools = () => {
      if (!width || !height) return;
      const area = width * height;

      const starCount = Math.min(95, Math.max(40, Math.floor(area / 16000)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.78,
        r: 0.7 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.03
      }));

      sunMotes = Array.from({ length: 28 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.25,
        alpha: 0.14 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2
      }));

      const cloudCount = Math.min(9, Math.max(5, Math.floor(width / 220)));
      clouds = Array.from({ length: cloudCount }, (_, idx) => {
        const scale = 0.75 + Math.random() * 0.85;
        return {
          x: (width / cloudCount) * idx + Math.random() * 120,
          y: 45 + Math.random() * (height * 0.34),
          scale,
          speed: (0.14 + Math.random() * 0.26) * (0.7 + (liveWeather.windKmh || 10) / 40),
          opacity: 0.22 + Math.random() * 0.2,
          puffs: [
            { dx: 0, dy: 0, r: 62 * scale },
            { dx: 52 * scale, dy: -16 * scale, r: 54 * scale },
            { dx: -48 * scale, dy: -10 * scale, r: 48 * scale },
            { dx: 96 * scale, dy: 6 * scale, r: 42 * scale },
            { dx: -88 * scale, dy: 8 * scale, r: 38 * scale }
          ]
        };
      });

      const rainCount = Math.min(130, Math.max(55, Math.floor(width / 11)));
      raindrops = Array.from({ length: rainCount }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * (width + 200) - 100,
          y: Math.random() * height,
          len: 12 + depth * 22,
          vy: 7.5 + depth * 9.5,
          vx: -1.4 - depth * 1.4,
          alpha: 0.14 + depth * 0.26,
          width: 0.8 + depth * 0.9,
          depth
        };
      });

      const snowCount = Math.min(95, Math.max(40, Math.floor(width / 15)));
      snowflakes = Array.from({ length: snowCount }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.4 + depth * 3.2,
          vy: 0.65 + depth * 1.35,
          phase: Math.random() * Math.PI * 2,
          swaySpeed: 0.014 + Math.random() * 0.02,
          swayAmp: 0.4 + depth * 0.8,
          alpha: 0.28 + depth * 0.48
        };
      });

      fogBands = Array.from({ length: 6 }, (_, i) => ({
        x: Math.random() * width,
        y: height * (0.2 + i * 0.13),
        w: width * (0.55 + Math.random() * 0.35),
        h: 90 + Math.random() * 80,
        speed: (i % 2 === 0 ? 1 : -1) * (0.18 + Math.random() * 0.22),
        alpha: 0.08 + Math.random() * 0.08
      }));
    };

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildPools();
    };

    const drawSkyWash = (cond, isDark) => {
      let topColor = 'rgba(56, 189, 248, 0.04)';
      let midColor = 'rgba(0, 0, 0, 0)';

      if (cond === 'clear-day' || cond === 'partly-cloudy-day') {
        topColor = isDark ? 'rgba(251, 191, 36, 0.08)' : 'rgba(251, 191, 36, 0.11)';
        midColor = isDark ? 'rgba(56, 189, 248, 0.04)' : 'rgba(56, 189, 248, 0.06)';
      } else if (cond === 'clear-night' || cond === 'partly-cloudy-night') {
        topColor = isDark ? 'rgba(56, 189, 248, 0.09)' : 'rgba(30, 64, 175, 0.08)';
        midColor = isDark ? 'rgba(99, 102, 241, 0.05)' : 'rgba(56, 189, 248, 0.03)';
      } else if (cond === 'rain' || cond === 'cloudy') {
        topColor = isDark ? 'rgba(100, 116, 139, 0.14)' : 'rgba(100, 116, 139, 0.1)';
        midColor = isDark ? 'rgba(30, 58, 138, 0.07)' : 'rgba(59, 130, 246, 0.04)';
      } else if (cond === 'storm') {
        topColor = isDark ? 'rgba(88, 28, 135, 0.16)' : 'rgba(51, 65, 85, 0.15)';
        midColor = isDark ? 'rgba(15, 23, 42, 0.12)' : 'rgba(30, 41, 59, 0.06)';
      } else if (cond === 'snow') {
        topColor = isDark ? 'rgba(186, 230, 253, 0.1)' : 'rgba(125, 211, 252, 0.11)';
        midColor = 'rgba(224, 242, 254, 0.03)';
      } else if (cond === 'fog') {
        topColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.13)';
      }

      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, topColor);
      grad.addColorStop(0.55, midColor);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    };

    const drawAnimatedSun = (isDark, dimmed = false) => {
      const sunX = width * 0.84;
      const sunY = Math.max(115, height * 0.18);
      const breath = 1 + Math.sin(sceneClock * 0.025) * 0.05;
      const mult = dimmed ? 0.55 : 1;

      ctx.save();
      ctx.globalAlpha *= mult;

      // Soft rotating volumetric rays
      ctx.save();
      ctx.translate(sunX, sunY);
      ctx.rotate(sceneClock * 0.0025);
      const rayCount = 10;
      for (let i = 0; i < rayCount; i++) {
        ctx.rotate((Math.PI * 2) / rayCount);
        const rayGrad = ctx.createLinearGradient(0, 0, 260 * breath, 0);
        rayGrad.addColorStop(0, isDark ? 'rgba(251, 191, 36, 0.16)' : 'rgba(245, 158, 11, 0.15)');
        rayGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(260 * breath, -34);
        ctx.lineTo(260 * breath, 34);
        ctx.lineTo(0, 10);
        ctx.closePath();
        ctx.fillStyle = rayGrad;
        ctx.fill();
      }
      ctx.restore();

      // Outer atmospheric corona
      const halo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 190 * breath);
      halo.addColorStop(0, isDark ? 'rgba(253, 224, 71, 0.42)' : 'rgba(251, 191, 36, 0.36)');
      halo.addColorStop(0.35, isDark ? 'rgba(245, 158, 11, 0.15)' : 'rgba(245, 158, 11, 0.13)');
      halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.beginPath();
      ctx.arc(sunX, sunY, 190 * breath, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      // Core Sun Disc
      const discGrad = ctx.createRadialGradient(sunX - 8, sunY - 8, 4, sunX, sunY, 34 * breath);
      discGrad.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
      discGrad.addColorStop(1, isDark ? 'rgba(251, 191, 36, 0.72)' : 'rgba(245, 158, 11, 0.65)');
      ctx.beginPath();
      ctx.arc(sunX, sunY, 34 * breath, 0, Math.PI * 2);
      ctx.fillStyle = discGrad;
      ctx.fill();
      ctx.restore();
    };

    const drawAnimatedMoonAndStars = (dt, isDark, dimmed = false) => {
      const starMult = dimmed ? 0.45 : 1;

      // Twinkling Starfield
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.speed * dt;
        const tw = 0.25 + ((Math.sin(s.phase) + 1) * 0.5) * 0.65;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(226, 232, 240, ${(tw * starMult).toFixed(3)})`
          : `rgba(30, 58, 138, ${(tw * 0.45 * starMult).toFixed(3)})`;
        ctx.fill();
      }

      // Occasional Shooting Star
      if (!dimmed && Math.random() < 0.0055 * dt && shootingStars.length < 2) {
        shootingStars.push({
          x: width * (0.35 + Math.random() * 0.55),
          y: Math.random() * height * 0.3,
          vx: -7 - Math.random() * 4,
          vy: 3.5 + Math.random() * 2.5,
          life: 1
        });
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.life -= 0.025 * dt;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 7, st.y - st.vy * 7);
        grad.addColorStop(0, `rgba(186, 230, 253, ${st.life * 0.85})`);
        grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 7, st.y - st.vy * 7);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Luminous Animated Moon
      const moonX = width * 0.84;
      const moonY = Math.max(115, height * 0.18);
      const pulse = 1 + Math.sin(sceneClock * 0.02) * 0.04;

      ctx.save();
      ctx.globalAlpha *= dimmed ? 0.55 : 1;

      const moonHalo = ctx.createRadialGradient(moonX, moonY, 16, moonX, moonY, 150 * pulse);
      moonHalo.addColorStop(0, isDark ? 'rgba(186, 230, 253, 0.28)' : 'rgba(56, 189, 248, 0.22)');
      moonHalo.addColorStop(0.5, isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(37, 99, 235, 0.06)');
      moonHalo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.beginPath();
      ctx.arc(moonX, moonY, 150 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = moonHalo;
      ctx.fill();

      // Moon sphere
      const moonGrad = ctx.createRadialGradient(moonX - 10, moonY - 10, 4, moonX, moonY, 30);
      moonGrad.addColorStop(0, isDark ? 'rgba(248, 250, 252, 0.92)' : 'rgba(224, 242, 254, 0.9)');
      moonGrad.addColorStop(1, isDark ? 'rgba(148, 163, 184, 0.65)' : 'rgba(56, 189, 248, 0.45)');
      ctx.beginPath();
      ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
      ctx.fillStyle = moonGrad;
      ctx.fill();

      // Subtle crescent shadow offset
      ctx.beginPath();
      ctx.arc(moonX + 11, moonY - 6, 25, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.48)' : 'rgba(148, 163, 184, 0.22)';
      ctx.fill();

      ctx.restore();
    };

    const drawClouds = (dt, isDark, density = 1, stormy = false) => {
      const count = Math.min(clouds.length, Math.max(3, Math.round(clouds.length * density)));
      for (let i = 0; i < count; i++) {
        const cl = clouds[i];
        cl.x += cl.speed * dt;
        if (cl.x - 180 > width) cl.x = -200;

        const baseRgb = stormy
          ? (isDark ? '71, 85, 105' : '100, 116, 139')
          : (isDark ? '148, 163, 184' : '148, 163, 184');

        for (let p = 0; p < cl.puffs.length; p++) {
          const pf = cl.puffs[p];
          const px = cl.x + pf.dx;
          const py = cl.y + pf.dy + Math.sin(sceneClock * 0.012 + i) * 4;
          const grad = ctx.createRadialGradient(px, py, pf.r * 0.15, px, py, pf.r);
          grad.addColorStop(0, `rgba(${baseRgb}, ${(cl.opacity * (isDark ? 0.52 : 0.48)).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${baseRgb}, 0)`);
          ctx.beginPath();
          ctx.arc(px, py, pf.r, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
      }
    };

    const drawRain = (dt, isDark, heavy = false) => {
      const speedMult = heavy ? 1.35 : 1;
      const windOffset = -Math.min(4, (liveWeather.windKmh || 10) / 15);
      const count = heavy ? raindrops.length : Math.floor(raindrops.length * 0.78);

      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const rd = raindrops[i];
        rd.x += (rd.vx + windOffset * 0.35) * speedMult * dt;
        rd.y += rd.vy * speedMult * dt;

        if (rd.y > height) {
          if (rd.depth > 0.65 && ripples.length < 22) {
            ripples.push({
              x: rd.x,
              y: height - 8 - Math.random() * 24,
              r: 2,
              alpha: 0.35
            });
          }
          rd.y = -25;
          rd.x = Math.random() * (width + 220) - 80;
        }
        if (rd.x < -120) rd.x = width + 80;

        ctx.beginPath();
        ctx.moveTo(rd.x, rd.y);
        ctx.lineTo(rd.x + rd.vx * 1.4, rd.y + rd.len);
        ctx.strokeStyle = isDark
          ? `rgba(125, 211, 252, ${rd.alpha})`
          : `rgba(37, 99, 235, ${rd.alpha * 0.85})`;
        ctx.lineWidth = rd.width;
        ctx.stroke();
      }

      // Surface splash ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.r += 0.65 * dt;
        rp.alpha -= 0.015 * dt;
        if (rp.alpha <= 0) {
          ripples.splice(r, 1);
          continue;
        }
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r * 2.2, rp.r * 0.55, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isDark
          ? `rgba(125, 211, 252, ${rp.alpha})`
          : `rgba(37, 99, 235, ${rp.alpha * 0.8})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const drawStormLightning = (dt, isDark) => {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        lightningTimer = 180 + Math.random() * 280;
        lightningAlpha = 0.24;
        // Generate subtle forked bolt in upper sky
        const startX = width * (0.2 + Math.random() * 0.6);
        const pts = [{ x: startX, y: 0 }];
        let curX = startX;
        let curY = 0;
        for (let s = 0; s < 6; s++) {
          curX += (Math.random() - 0.5) * 46;
          curY += 35 + Math.random() * 45;
          pts.push({ x: curX, y: curY });
        }
        lightningBolt = pts;
      }

      if (lightningAlpha > 0.005) {
        ctx.fillStyle = isDark
          ? `rgba(192, 132, 252, ${lightningAlpha * 0.45})`
          : `rgba(56, 189, 248, ${lightningAlpha * 0.3})`;
        ctx.fillRect(0, 0, width, height);

        if (lightningBolt && lightningAlpha > 0.06) {
          ctx.beginPath();
          ctx.moveTo(lightningBolt[0].x, lightningBolt[0].y);
          for (let i = 1; i < lightningBolt.length; i++) {
            ctx.lineTo(lightningBolt[i].x, lightningBolt[i].y);
          }
          ctx.strokeStyle = `rgba(224, 242, 254, ${Math.min(0.65, lightningAlpha * 2.5)})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        lightningAlpha *= Math.pow(0.9, dt);
      }
    };

    const drawSnow = (dt, isDark) => {
      for (let i = 0; i < snowflakes.length; i++) {
        const sf = snowflakes[i];
        sf.phase += sf.swaySpeed * dt;
        sf.x += Math.sin(sf.phase) * sf.swayAmp * dt;
        sf.y += sf.vy * dt;

        if (sf.y > height + 10) {
          sf.y = -10;
          sf.x = Math.random() * width;
        }
        if (sf.x > width + 10) sf.x = -10;
        if (sf.x < -10) sf.x = width + 10;

        ctx.beginPath();
        ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(241, 245, 249, ${sf.alpha})`
          : `rgba(59, 130, 246, ${sf.alpha * 0.55})`;
        ctx.fill();
      }
    };

    const drawFog = (dt, isDark) => {
      for (let i = 0; i < fogBands.length; i++) {
        const fb = fogBands[i];
        fb.x += fb.speed * dt;
        if (fb.x > width + fb.w * 0.5) fb.x = -fb.w * 0.5;
        if (fb.x < -fb.w * 0.6) fb.x = width + fb.w * 0.4;

        const cx = fb.x + fb.w * 0.5;
        const cy = fb.y;
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, fb.w * 0.55);
        const rgb = isDark ? '148, 163, 184' : '100, 116, 139';
        grad.addColorStop(0, `rgba(${rgb}, ${fb.alpha})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, fb.h / (fb.w * 0.5));
        ctx.beginPath();
        ctx.arc(0, 0, fb.w * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }
    };

    const drawSunMotes = (dt, isDark) => {
      for (let i = 0; i < sunMotes.length; i++) {
        const m = sunMotes[i];
        m.phase += 0.02 * dt;
        m.x += (m.vx + Math.sin(m.phase) * 0.12) * dt;
        m.y += m.vy * dt;
        if (m.y < -15) {
          m.y = height + 15;
          m.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(253, 224, 71, ${m.alpha * 0.65})`
          : `rgba(245, 158, 11, ${m.alpha * 0.75})`;
        ctx.fill();
      }
    };

    let lastTime = performance.now();
    let rafId = null;

    const renderFrame = (now) => {
      if (!ctx || prefersReducedMotion) return;
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const dt = Math.min(Math.max((now - lastTime) / 16.6667, 0.2), 2.5);
      lastTime = now;
      sceneClock += dt;

      const cond = getActiveCondition();
      if (cond !== lastRenderedCondition) {
        lastRenderedCondition = cond;
        sceneFade = 0;
      }
      sceneFade = Math.min(1, sceneFade + 0.035 * dt);

      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalAlpha = sceneFade;

      drawSkyWash(cond, isDark);

      switch (cond) {
        case 'clear-day':
          drawAnimatedSun(isDark, false);
          drawSunMotes(dt, isDark);
          break;
        case 'clear-night':
          drawAnimatedMoonAndStars(dt, isDark, false);
          break;
        case 'partly-cloudy-day':
          drawAnimatedSun(isDark, true);
          drawClouds(dt, isDark, 0.65, false);
          break;
        case 'partly-cloudy-night':
          drawAnimatedMoonAndStars(dt, isDark, true);
          drawClouds(dt, isDark, 0.65, false);
          break;
        case 'cloudy':
          drawClouds(dt, isDark, 1.0, false);
          break;
        case 'rain':
          drawClouds(dt, isDark, 0.85, true);
          drawRain(dt, isDark, false);
          break;
        case 'storm':
          drawClouds(dt, isDark, 1.0, true);
          drawStormLightning(dt, isDark);
          drawRain(dt, isDark, true);
          break;
        case 'snow':
          drawClouds(dt, isDark, 0.55, false);
          drawSnow(dt, isDark);
          break;
        case 'fog':
          drawFog(dt, isDark);
          break;
        default:
          drawAnimatedSun(isDark, false);
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    const startCanvas = () => {
      if (!canvas || !ctx || prefersReducedMotion) return;
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      lastTime = performance.now();
      if (!rafId) rafId = requestAnimationFrame(renderFrame);
    };

    // Dropdown & Mode Switching Interactions
    if (pillBtn && dropdown) {
      pillBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
        const api = window.__portfolioAPI;
        if (api && api.SoundFX) api.SoundFX.playClick();
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('#weatherHudPicker')) {
          dropdown.classList.remove('active');
        }
      });
    }

    const setWeatherMode = (mode) => {
      overrideMode = mode === 'auto' ? null : mode;
      try {
        localStorage.setItem(MODE_OVERRIDE_KEY, mode);
      } catch (e) {}
      updateHudUI();
      const api = window.__portfolioAPI;
      if (api && typeof api.showToast === 'function') {
        const label = mode === 'auto'
          ? `Live Weather: ${liveWeather.city} (${liveWeather.label})`
          : `Weather Preview: ${(CONDITION_META[mode] || {}).label || mode}`;
        api.showToast(label, '🌤️');
      }
    };

    modeChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const mode = chip.getAttribute('data-weather-mode');
        setWeatherMode(mode);
        if (dropdown) dropdown.classList.remove('active');
      });
    });

    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => {
        if (!navigator.geolocation) return;
        gpsBtn.textContent = '...';
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            try {
              const w = await fetchOpenMeteo({
                city: 'Current GPS',
                region: 'Live',
                lat: pos.coords.latitude,
                lon: pos.coords.longitude
              });
              liveWeather = w;
              overrideMode = null;
              try {
                localStorage.setItem(CACHE_KEY, JSON.stringify(w));
                localStorage.setItem(MODE_OVERRIDE_KEY, 'auto');
              } catch (e) {}
              updateHudUI();
              const api = window.__portfolioAPI;
              if (api && api.showToast) api.showToast(`GPS Weather: ${w.tempC}°C · ${w.label}`, '📍');
            } catch (e) {
            } finally {
              gpsBtn.textContent = 'GPS';
            }
          },
          () => {
            gpsBtn.textContent = 'GPS';
            const api = window.__portfolioAPI;
            if (api && api.showToast) api.showToast('Location permission declined — using IP/Region weather', '🌐');
          },
          { timeout: 6000 }
        );
      });
    }

    // Expose public control for Command Palette / external scripts
    window.__weatherEngine = {
      cycleMode: () => {
        const keys = ['auto', 'clear-day', 'clear-night', 'partly-cloudy-day', 'rain', 'storm', 'snow', 'fog'];
        const cur = overrideMode || 'auto';
        const next = keys[(keys.indexOf(cur) + 1) % keys.length];
        setWeatherMode(next);
      },
      setMode: setWeatherMode,
      getState: () => ({ ...liveWeather, activeCondition: getActiveCondition() })
    };

    // Hydrate cache immediately, then fetch live region + weather
    try {
      const cachedRaw = localStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.fetchedAt && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
          liveWeather = cached;
        }
      }
    } catch (e) {}

    updateHudUI();
    startCanvas();

    const refreshLiveWeather = async () => {
      try {
        const loc = await detectRegion();
        const fresh = await fetchOpenMeteo(loc);
        liveWeather = fresh;
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
        } catch (e) {}

        // Auto-sync Light/Dark only if user has not manually chosen a theme
        try {
          if (!localStorage.getItem('theme') && typeof window.__syncAutoThemeFromWeather === 'function') {
            window.__syncAutoThemeFromWeather(fresh.isDay ? 'light' : 'dark');
          }
        } catch (e) {}

        updateHudUI();
      } catch (e) {
        // Offline / blocked fallback already active
      }
    };

    if (!liveWeather.fetchedAt || Date.now() - liveWeather.fetchedAt >= CACHE_TTL_MS) {
      refreshLiveWeather();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWeatherEngine);
  } else {
    initWeatherEngine();
  }
})();
