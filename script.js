'use strict';

/**
 * NASA POWER API & Geocoding configuration.
 * NASA POWER (Prediction Of Worldwide Energy Resources) is a public API
 * that does not require an API key for standard meteorological requests.
 */
const CONFIG = {
  NASA_POWER_URL: 'https://power.larc.nasa.gov/api/temporal/daily/point',
  GEOCODING_URL: 'https://geocoding-api.open-meteo.com/v1/search',
  COMMUNITY: 'RE',
  PARAMETERS: [
    'T2M',
    'T2M_MAX',
    'T2M_MIN',
    'T2MDEW',
    'RH2M',
    'WS10M',
    'WD10M',
    'PS',
    'PRECTOTCORR',
  ],
  FILL_VALUE: -999,
  LOOKBACK_DAYS: 14,
  DEFAULT_CITY: 'London',
  DEFAULT_UNIT: 'metric',
};

const STORAGE_KEYS = {
  UNIT: 'weather_app_temp_unit',
};

const WEATHER_SVG_ICONS = {
  sun: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="13" fill="#FDE047"/>
      <g stroke="#FDE047" stroke-width="3.5" stroke-linecap="round">
        <line x1="32" y1="6" x2="32" y2="13"/>
        <line x1="32" y1="51" x2="32" y2="58"/>
        <line x1="6" y1="32" x2="13" y2="32"/>
        <line x1="51" y1="32" x2="58" y2="32"/>
        <line x1="13.6" y1="13.6" x2="18.6" y2="18.6"/>
        <line x1="45.4" y1="45.4" x2="50.4" y2="50.4"/>
        <line x1="50.4" y1="13.6" x2="45.4" y2="18.6"/>
        <line x1="18.6" y1="45.4" x2="13.6" y2="50.4"/>
      </g>
    </svg>
  `,
  moon: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M44.5 39.5A17.5 17.5 0 0 1 24.5 19.5c0-2.6.56-5.06 1.56-7.28A18.5 18.5 0 1 0 51.78 37.94 17.4 17.4 0 0 1 44.5 39.5Z" fill="#C7D2FE"/>
      <circle cx="46" cy="18" r="2.2" fill="#E0E7FF"/>
      <circle cx="52" cy="26" r="1.5" fill="#E0E7FF"/>
    </svg>
  `,
  clouds: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M20 46h26a10 10 0 0 0 1.3-19.91A13.5 13.5 0 0 0 21.4 22.8 11 11 0 0 0 20 46Z" fill="#E2E8F0"/>
      <path d="M16 48h24a8 8 0 0 0 .9-15.95A10.5 10.5 0 0 0 20.6 29.8 8.5 8.5 0 0 0 16 48Z" fill="#CBD5E1"/>
    </svg>
  `,
  drizzle: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M19 40h27a9.5 9.5 0 0 0 1.2-18.92A13 13 0 0 0 22.3 18 10.5 10.5 0 0 0 19 40Z" fill="#E2E8F0"/>
      <g stroke="#7DD3FC" stroke-width="3.2" stroke-linecap="round">
        <line x1="23" y1="46" x2="21" y2="52"/>
        <line x1="33" y1="46" x2="31" y2="52"/>
        <line x1="43" y1="46" x2="41" y2="52"/>
      </g>
    </svg>
  `,
  rain: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M19 38h27a9.5 9.5 0 0 0 1.2-18.92A13 13 0 0 0 22.3 16 10.5 10.5 0 0 0 19 38Z" fill="#CBD5E1"/>
      <g stroke="#38BDF8" stroke-width="3.4" stroke-linecap="round">
        <line x1="22" y1="44" x2="18.5" y2="54"/>
        <line x1="32" y1="44" x2="28.5" y2="54"/>
        <line x1="42" y1="44" x2="38.5" y2="54"/>
      </g>
    </svg>
  `,
  snow: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M19 38h27a9.5 9.5 0 0 0 1.2-18.92A13 13 0 0 0 22.3 16 10.5 10.5 0 0 0 19 38Z" fill="#E2E8F0"/>
      <g fill="#E0F2FE">
        <circle cx="22" cy="47" r="2.7"/>
        <circle cx="32" cy="51" r="2.7"/>
        <circle cx="42" cy="47" r="2.7"/>
        <circle cx="27" cy="55" r="2.1"/>
        <circle cx="37" cy="55" r="2.1"/>
      </g>
    </svg>
  `,
  mist: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <g stroke="#E2E8F0" stroke-width="3.6" stroke-linecap="round">
        <line x1="14" y1="24" x2="50" y2="24"/>
        <line x1="10" y1="33" x2="54" y2="33"/>
        <line x1="16" y1="42" x2="48" y2="42"/>
      </g>
    </svg>
  `,
};

const THEME_CLASSES = [
  'theme-default',
  'theme-clear-day',
  'theme-clear-night',
  'theme-clouds',
  'theme-rain',
  'theme-thunderstorm',
  'theme-snow',
  'theme-mist',
];

const state = {
  city: CONFIG.DEFAULT_CITY,
  location: null,
  unit: loadSavedUnit(),
  currentObservation: null,
  recentDays: [],
  timezone: null,
  lastFetchedAt: null,
  clockTimerId: null,
  activeAbortController: null,
  activeBackdropIndex: 0,
  activeTheme: 'theme-default',
};

const dom = {
  body: document.body,
  backdropLayerA: document.getElementById('backdropLayerA'),
  backdropLayerB: document.getElementById('backdropLayerB'),
  searchForm: document.getElementById('searchForm'),
  cityInput: document.getElementById('cityInput'),
  searchBtn: document.getElementById('searchBtn'),

  unitToggle: document.querySelector('.unit-toggle'),
  unitCelsiusBtn: document.getElementById('unitCelsiusBtn'),
  unitFahrenheitBtn: document.getElementById('unitFahrenheitBtn'),
  refreshBtn: document.getElementById('refreshBtn'),

  feedbackBanner: document.getElementById('feedbackBanner'),
  feedbackMessage: document.getElementById('feedbackMessage'),
  dismissFeedbackBtn: document.getElementById('dismissFeedbackBtn'),

  loadingOverlay: document.getElementById('loadingOverlay'),
  loadingText: document.getElementById('loadingText'),

  currentGrid: document.getElementById('currentGrid'),

  cityName: document.getElementById('cityName'),
  countryCode: document.getElementById('countryCode'),
  currentDateTime: document.getElementById('currentDateTime'),
  lastUpdated: document.getElementById('lastUpdated'),
  currentTemp: document.getElementById('currentTemp'),
  weatherCondition: document.getElementById('weatherCondition'),
  weatherDescription: document.getElementById('weatherDescription'),
  weatherIcon: document.getElementById('weatherIcon'),

  feelsLikeValue: document.getElementById('feelsLikeValue'),
  minMaxValue: document.getElementById('minMaxValue'),
  humidityValue: document.getElementById('humidityValue'),
  humidityFill: document.getElementById('humidityFill'),
  windValue: document.getElementById('windValue'),
  windDirection: document.getElementById('windDirection'),
  pressureValue: document.getElementById('pressureValue'),
  precipValue: document.getElementById('precipValue'),

  forecastGrid: document.getElementById('forecastGrid'),
};

function init() {
  bindEvents();
  syncUnitToggleUI();
  startClockLoop();
  loadWeatherForCity(state.city);
}

function bindEvents() {
  dom.searchForm.addEventListener('submit', handleSearchSubmit);
  dom.unitCelsiusBtn.addEventListener('click', () => setUnit('metric'));
  dom.unitFahrenheitBtn.addEventListener('click', () => setUnit('imperial'));
  dom.refreshBtn.addEventListener('click', handleRefresh);
  dom.dismissFeedbackBtn.addEventListener('click', hideFeedback);
}

function loadSavedUnit() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.UNIT);
    return saved === 'imperial' || saved === 'metric' ? saved : CONFIG.DEFAULT_UNIT;
  } catch {
    return CONFIG.DEFAULT_UNIT;
  }
}

function saveUnitPreference(unit) {
  try {
    localStorage.setItem(STORAGE_KEYS.UNIT, unit);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

function handleSearchSubmit(event) {
  event.preventDefault();
  const query = dom.cityInput.value.trim();

  if (!query) {
    showFeedback('Please enter a city name to search.', 'error');
    dom.cityInput.focus();
    return;
  }

  loadWeatherForCity(query);
}

function handleRefresh() {
  const targetCity = state.location?.name || state.city || CONFIG.DEFAULT_CITY;
  loadWeatherForCity(targetCity, { isRefresh: true });
}

function setUnit(nextUnit) {
  if (state.unit === nextUnit) {
    return;
  }
  state.unit = nextUnit;
  saveUnitPreference(nextUnit);
  syncUnitToggleUI();

  if (state.currentObservation) {
    renderCurrentWeather(state.currentObservation);
  }
  if (state.recentDays.length > 0) {
    renderRecentDays(state.recentDays);
  }
}

function syncUnitToggleUI() {
  const isMetric = state.unit === 'metric';
  if (dom.unitToggle) {
    dom.unitToggle.dataset.unit = state.unit;
  }
  dom.unitCelsiusBtn.classList.toggle('active', isMetric);
  dom.unitCelsiusBtn.setAttribute('aria-pressed', String(isMetric));
  dom.unitFahrenheitBtn.classList.toggle('active', !isMetric);
  dom.unitFahrenheitBtn.setAttribute('aria-pressed', String(!isMetric));

  if (!state.currentObservation) {
    dom.currentTemp.textContent = formatTemperature(null);
  }
}

async function loadWeatherForCity(cityQuery, options = {}) {
  if (state.activeAbortController) {
    state.activeAbortController.abort();
  }
  const controller = new AbortController();
  state.activeAbortController = controller;

  setLoading(true, options.isRefresh ? `Refreshing ${cityQuery}...` : `Loading NASA POWER data for ${cityQuery}...`);
  if (options.isRefresh) {
    dom.refreshBtn.classList.add('is-spinning');
  }
  hideFeedback();

  try {
    const location = await geocodeCity(cityQuery, controller.signal);
    const powerPayload = await fetchNasaPowerData(location.latitude, location.longitude, controller.signal);
    const dailyObservations = parseNasaPowerDailySeries(powerPayload);

    if (dailyObservations.length === 0) {
      throw new Error(`No recent NASA POWER observations available for "${location.name}".`);
    }

    const latestObservation = dailyObservations[dailyObservations.length - 1];
    const recentFiveDays = dailyObservations.slice(-5);

    state.city = location.name;
    state.location = location;
    state.timezone = location.timezone || null;
    state.currentObservation = latestObservation;
    state.recentDays = recentFiveDays;
    state.lastFetchedAt = new Date();

    const isNight = isLocationNight(state.timezone);
    const summary = classifyObservation(latestObservation, { allowNight: isNight });

    applyWeatherTheme(summary.theme);
    renderCurrentWeather(latestObservation);
    renderRecentDays(recentFiveDays);
    updateClockDisplay();
    animateWeatherReveal();
    dom.cityInput.value = '';
  } catch (error) {
    if (error.name === 'AbortError') {
      return;
    }
    showFeedback(error.message || 'Unable to load NASA POWER weather data.', 'error');
  } finally {
    if (state.activeAbortController === controller) {
      state.activeAbortController = null;
      setLoading(false);
      dom.refreshBtn.classList.remove('is-spinning');
    }
  }
}

async function geocodeCity(cityQuery, signal) {
  const parts = cityQuery.split(',').map((part) => part.trim()).filter(Boolean);
  const cityName = parts[0] || cityQuery;
  const countryFilter = parts[1]?.toUpperCase() || '';

  const params = new URLSearchParams({
    name: cityName,
    count: countryFilter ? '5' : '1',
    language: 'en',
    format: 'json',
  });

  const payload = await fetchJson(
    `${CONFIG.GEOCODING_URL}?${params.toString()}`,
    signal,
    'location lookup service'
  );

  const results = Array.isArray(payload.results) ? payload.results : [];
  if (results.length === 0) {
    throw new Error(`City "${cityQuery}" was not found. Check spelling or try another nearby city.`);
  }

  const matched = countryFilter
    ? results.find((item) => item.country_code?.toUpperCase() === countryFilter) || results[0]
    : results[0];

  return {
    name: matched.name,
    countryCode: matched.country_code || '',
    latitude: matched.latitude,
    longitude: matched.longitude,
    timezone: matched.timezone || null,
  };
}

async function fetchNasaPowerData(latitude, longitude, signal) {
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - CONFIG.LOOKBACK_DAYS * 86400000);

  const params = new URLSearchParams({
    parameters: CONFIG.PARAMETERS.join(','),
    community: CONFIG.COMMUNITY,
    longitude: String(Number(longitude.toFixed(4))),
    latitude: String(Number(latitude.toFixed(4))),
    start: formatUtcYyyymmdd(startDate),
    end: formatUtcYyyymmdd(endDate),
    format: 'JSON',
  });

  return fetchJson(
    `${CONFIG.NASA_POWER_URL}?${params.toString()}`,
    signal,
    'NASA POWER API'
  );
}

async function fetchJson(url, signal, serviceName) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (networkError) {
    if (networkError.name === 'AbortError') {
      throw networkError;
    }
    throw new Error(`Unable to reach ${serviceName}. Check your connection and try again.`);
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = Array.isArray(payload.messages)
      ? payload.messages.join(' ')
      : payload.message || payload.detail || '';
    const message = detail
      ? `${serviceName} error: ${detail}`
      : `${serviceName} returned HTTP ${response.status}.`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload;
}

function parseNasaPowerDailySeries(payload) {
  const params = payload?.properties?.parameter || {};
  const fillValue = typeof payload?.header?.fill_value === 'number'
    ? payload.header.fill_value
    : CONFIG.FILL_VALUE;

  const t2mMap = params.T2M || {};
  const dateKeys = Object.keys(t2mMap).sort();

  const readMetric = (metricMap, key) => {
    const value = metricMap?.[key];
    if (typeof value !== 'number' || Number.isNaN(value) || value === fillValue || value <= -900) {
      return null;
    }
    return value;
  };

  const observations = [];
  for (const dateKey of dateKeys) {
    const tempC = readMetric(params.T2M, dateKey);
    if (tempC === null) {
      continue;
    }

    const humidity = readMetric(params.RH2M, dateKey);
    const windMs = readMetric(params.WS10M, dateKey);

    observations.push({
      dateKey,
      tempC,
      tempMaxC: readMetric(params.T2M_MAX, dateKey) ?? tempC,
      tempMinC: readMetric(params.T2M_MIN, dateKey) ?? tempC,
      dewPointC: readMetric(params.T2MDEW, dateKey),
      humidity,
      windMs,
      windDeg: readMetric(params.WD10M, dateKey),
      pressureHpa: (() => {
        const psKpa = readMetric(params.PS, dateKey);
        return psKpa !== null ? psKpa * 10 : null;
      })(),
      precipMm: readMetric(params.PRECTOTCORR, dateKey),
      feelsLikeC: computeApparentTempC(tempC, humidity, windMs),
    });
  }

  return observations;
}

function computeApparentTempC(tempC, humidity, windMs) {
  if (typeof tempC !== 'number' || Number.isNaN(tempC)) {
    return null;
  }
  const rh = typeof humidity === 'number' ? humidity : 50;
  const ws = typeof windMs === 'number' ? windMs : 2;
  const vaporPressure = (rh / 100) * 6.105 * Math.exp((17.27 * tempC) / (237.7 + tempC));
  return tempC + 0.33 * vaporPressure - 0.7 * ws - 4.0;
}

function classifyObservation(obs, options = {}) {
  const precip = obs.precipMm ?? 0;
  const humidity = obs.humidity ?? 50;
  const wind = obs.windMs ?? 0;
  const temp = obs.tempC ?? 15;
  const isNight = Boolean(options.allowNight);

  if (precip >= 10) {
    return temp <= 0
      ? { condition: 'Heavy Snow', description: `snowfall (${precip.toFixed(1)} mm/day)`, theme: 'theme-snow', iconKey: 'snow' }
      : { condition: 'Heavy Rain', description: `heavy rainfall (${precip.toFixed(1)} mm/day)`, theme: 'theme-rain', iconKey: 'rain' };
  }

  if (precip >= 2) {
    return temp <= 0
      ? { condition: 'Snow', description: `light snow (${precip.toFixed(1)} mm/day)`, theme: 'theme-snow', iconKey: 'snow' }
      : { condition: 'Rain', description: `moderate rain (${precip.toFixed(1)} mm/day)`, theme: 'theme-rain', iconKey: 'rain' };
  }

  if (precip >= 0.2) {
    return temp <= 0
      ? { condition: 'Flurries', description: `trace snow (${precip.toFixed(1)} mm/day)`, theme: 'theme-snow', iconKey: 'snow' }
      : { condition: 'Drizzle', description: `light rain (${precip.toFixed(1)} mm/day)`, theme: 'theme-rain', iconKey: 'drizzle' };
  }

  if (humidity >= 88 && wind < 3.5) {
    return { condition: 'Mist', description: 'humid, calm air', theme: 'theme-mist', iconKey: 'mist' };
  }

  if (humidity >= 75) {
    return { condition: 'Cloudy', description: 'mostly cloudy conditions', theme: 'theme-clouds', iconKey: 'clouds' };
  }

  return {
    condition: 'Clear',
    description: isNight ? 'clear night sky' : 'clear dry conditions',
    theme: isNight ? 'theme-clear-night' : 'theme-clear-day',
    iconKey: isNight ? 'moon' : 'sun',
  };
}

function getWeatherIconDataUri(iconKey) {
  const svg = (WEATHER_SVG_ICONS[iconKey] || WEATHER_SVG_ICONS.sun).trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function renderCurrentWeather(obs) {
  const isNight = isLocationNight(state.timezone);
  const summary = classifyObservation(obs, { allowNight: isNight });

  dom.cityName.textContent = state.location?.name || 'Unknown City';

  if (state.location?.countryCode) {
    dom.countryCode.textContent = state.location.countryCode;
    dom.countryCode.classList.remove('hidden');
  } else {
    dom.countryCode.classList.add('hidden');
  }

  dom.currentTemp.textContent = formatTemperature(obs.tempC);
  dom.weatherCondition.textContent = summary.condition;
  dom.weatherDescription.textContent = summary.description;

  dom.weatherIcon.src = getWeatherIconDataUri(summary.iconKey);
  dom.weatherIcon.alt = `${summary.condition} icon`;
  dom.weatherIcon.classList.remove('hidden');

  dom.feelsLikeValue.textContent = formatTemperature(obs.feelsLikeC);
  dom.minMaxValue.textContent = `${formatTemperature(obs.tempMinC)} / ${formatTemperature(obs.tempMaxC)}`;

  const humidity = typeof obs.humidity === 'number' ? Math.round(obs.humidity) : null;
  dom.humidityValue.textContent = humidity !== null ? `${humidity}%` : '--%';
  const humidityRatio = humidity !== null ? Math.min(1, Math.max(0, humidity / 100)) : 0;
  dom.humidityFill.style.transform = `scaleX(${humidityRatio})`;

  dom.windValue.textContent = formatWindSpeed(obs.windMs);
  if (typeof obs.windDeg === 'number') {
    const roundedDeg = Math.round(obs.windDeg);
    dom.windDirection.textContent = `${degreesToCompass(roundedDeg)} (${roundedDeg}°)`;
    dom.windDirection.classList.remove('hidden');
  } else {
    dom.windDirection.classList.add('hidden');
  }

  dom.pressureValue.textContent = typeof obs.pressureHpa === 'number'
    ? `${Math.round(obs.pressureHpa)} hPa`
    : '-- hPa';

  dom.precipValue.textContent = formatPrecipitation(obs.precipMm);

  const { shortDate } = formatObservationDate(obs.dateKey);
  dom.lastUpdated.textContent = `NASA POWER · ${shortDate}`;
}

function renderRecentDays(days) {
  dom.forecastGrid.replaceChildren();

  if (!days || days.length === 0) {
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const day of days) {
    const card = document.createElement('article');
    card.className = 'glass-card forecast-card';

    const { weekday, shortDate } = formatObservationDate(day.dateKey);
    const summary = classifyObservation(day);

    const dayEl = document.createElement('p');
    dayEl.className = 'forecast-day';
    dayEl.textContent = weekday;

    const dateEl = document.createElement('p');
    dateEl.className = 'forecast-date';
    dateEl.textContent = shortDate;

    const iconEl = document.createElement('img');
    iconEl.className = 'forecast-icon';
    iconEl.src = getWeatherIconDataUri(summary.iconKey);
    iconEl.alt = `${summary.condition} icon`;
    iconEl.width = 62;
    iconEl.height = 62;

    const conditionEl = document.createElement('p');
    conditionEl.className = 'forecast-condition';
    conditionEl.textContent = summary.condition;

    const tempWrap = document.createElement('div');
    const tempEl = document.createElement('p');
    tempEl.className = 'forecast-temp';
    tempEl.textContent = formatTemperature(day.tempC);

    const rangeEl = document.createElement('p');
    rangeEl.className = 'forecast-range';
    rangeEl.textContent = `${formatTemperature(day.tempMinC)} / ${formatTemperature(day.tempMaxC)}`;

    tempWrap.append(tempEl, rangeEl);
    card.append(dayEl, dateEl, iconEl, conditionEl, tempWrap);
    fragment.appendChild(card);
  }

  dom.forecastGrid.appendChild(fragment);
}

function applyWeatherTheme(themeClass) {
  const nextTheme = THEME_CLASSES.includes(themeClass) ? themeClass : 'theme-default';
  dom.body.classList.remove(...THEME_CLASSES);
  dom.body.classList.add(nextTheme);

  if (nextTheme === state.activeTheme || !dom.backdropLayerA || !dom.backdropLayerB) {
    return;
  }

  const incomingLayer = state.activeBackdropIndex === 0 ? dom.backdropLayerB : dom.backdropLayerA;
  const outgoingLayer = state.activeBackdropIndex === 0 ? dom.backdropLayerA : dom.backdropLayerB;

  incomingLayer.style.zIndex = '1';
  outgoingLayer.style.zIndex = '0';
  incomingLayer.className = `backdrop-layer ${nextTheme}`;
  void incomingLayer.offsetWidth;

  incomingLayer.classList.add('is-visible');
  outgoingLayer.classList.remove('is-visible');

  state.activeBackdropIndex = 1 - state.activeBackdropIndex;
  state.activeTheme = nextTheme;
}

function animateWeatherReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const targets = [dom.currentGrid, dom.forecastGrid].filter(Boolean);
  for (const el of targets) {
    if (typeof el.animate !== 'function') {
      continue;
    }
    el.animate(
      [
        { transform: 'translate3d(0, 8px, 0)' },
        { transform: 'translate3d(0, 0, 0)' },
      ],
      {
        duration: 280,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );
  }
}

function startClockLoop() {
  updateClockDisplay();
  if (state.clockTimerId) {
    clearInterval(state.clockTimerId);
  }
  state.clockTimerId = setInterval(updateClockDisplay, 1000);
}

function updateClockDisplay() {
  const now = new Date();
  const options = {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  };

  if (state.timezone) {
    try {
      dom.currentDateTime.textContent = new Intl.DateTimeFormat('en-US', {
        ...options,
        timeZone: state.timezone,
      }).format(now);
      return;
    } catch {
      // Fallback to local time if browser does not recognize timezone identifier.
    }
  }

  dom.currentDateTime.textContent = now.toLocaleString(undefined, options);
}

function isLocationNight(timezone) {
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: timezone || undefined,
    }).format(new Date());
    const hour = Number(hourStr);
    return hour < 6 || hour >= 19;
  } catch {
    const hour = new Date().getHours();
    return hour < 6 || hour >= 19;
  }
}

function formatUtcYyyymmdd(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function formatObservationDate(yyyymmdd) {
  const year = Number(yyyymmdd.slice(0, 4));
  const month = Number(yyyymmdd.slice(4, 6)) - 1;
  const day = Number(yyyymmdd.slice(6, 8));
  const d = new Date(Date.UTC(year, month, day));

  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short' }).format(d);
  const shortDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(d);
  return { weekday, shortDate };
}

function convertTemperature(celsius) {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    return null;
  }
  return state.unit === 'imperial' ? (celsius * 9) / 5 + 32 : celsius;
}

function formatTemperature(celsius) {
  const converted = convertTemperature(celsius);
  if (converted === null) {
    return state.unit === 'imperial' ? '--°F' : '--°C';
  }
  return `${Math.round(converted)}${state.unit === 'imperial' ? '°F' : '°C'}`;
}

function formatWindSpeed(metersPerSecond) {
  if (typeof metersPerSecond !== 'number' || Number.isNaN(metersPerSecond)) {
    return '--';
  }
  if (state.unit === 'imperial') {
    return `${(metersPerSecond * 2.23694).toFixed(1)} mph`;
  }
  return `${(metersPerSecond * 3.6).toFixed(1)} km/h`;
}

function formatPrecipitation(mmPerDay) {
  if (typeof mmPerDay !== 'number' || Number.isNaN(mmPerDay)) {
    return '--';
  }
  if (state.unit === 'imperial') {
    return `${(mmPerDay / 25.4).toFixed(2)} in/d`;
  }
  return `${mmPerDay.toFixed(1)} mm/d`;
}

function degreesToCompass(degrees) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return directions[index];
}

function setLoading(isLoading, message = 'Loading weather...') {
  dom.loadingText.textContent = message;
  dom.loadingOverlay.classList.toggle('is-active', isLoading);
  dom.loadingOverlay.setAttribute('aria-hidden', String(!isLoading));
  dom.searchBtn.disabled = isLoading;
}

function showFeedback(message, variant = 'error') {
  dom.feedbackMessage.textContent = message;
  dom.feedbackBanner.classList.toggle('is-info', variant === 'info');
  dom.feedbackBanner.classList.remove('hidden');
}

function hideFeedback() {
  dom.feedbackBanner.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', init);
