/* ==========================================================================
   Atmosphere Weather App — OpenWeather API Integration & UI Controller
   ========================================================================== */

'use strict';

/**
 * Application Configuration
 *
 * SECURITY NOTICE:
 * - Never commit a real private API key to a public GitHub repository.
 * - For static frontend deployments (e.g., GitHub Pages), any API key placed in
 *   client-side JavaScript is visible in browser developer tools and network
 *   requests. In production, use an HTTP-referrer restricted key or route API
 *   requests through a secure backend proxy.
 */
const CONFIG = {
  API_KEY: 'YOUR_OPENWEATHER_API_KEY',
  CURRENT_WEATHER_URL: 'https://api.openweathermap.org/data/2.5/weather',
  FORECAST_URL: 'https://api.openweathermap.org/data/2.5/forecast',
  ICON_BASE_URL: 'https://openweathermap.org/img/wn',
  DEFAULT_CITY: 'London',
  DEFAULT_UNIT: 'metric', // 'metric' (°C) or 'imperial' (°F)
};

const STORAGE_KEYS = {
  API_KEY: 'atmosphere_openweather_api_key',
  UNIT: 'atmosphere_temp_unit',
};

const PLACEHOLDER_KEY = 'YOUR_OPENWEATHER_API_KEY';

const state = {
  city: CONFIG.DEFAULT_CITY,
  unit: loadSavedUnit(),
  currentWeather: null,
  forecastDays: [],
  timezoneOffsetSeconds: null,
  lastFetchedAt: null,
  clockTimerId: null,
  activeAbortController: null,
};

/* ---------- DOM References ---------- */

const dom = {
  body: document.body,
  weatherFxLayer: document.getElementById('weatherFxLayer'),

  searchForm: document.getElementById('searchForm'),
  cityInput: document.getElementById('cityInput'),
  searchBtn: document.getElementById('searchBtn'),

  unitCelsiusBtn: document.getElementById('unitCelsiusBtn'),
  unitFahrenheitBtn: document.getElementById('unitFahrenheitBtn'),
  refreshBtn: document.getElementById('refreshBtn'),
  apiKeySettingsBtn: document.getElementById('apiKeySettingsBtn'),

  feedbackBanner: document.getElementById('feedbackBanner'),
  feedbackMessage: document.getElementById('feedbackMessage'),
  dismissFeedbackBtn: document.getElementById('dismissFeedbackBtn'),

  apiSetupCard: document.getElementById('apiSetupCard'),
  apiKeyForm: document.getElementById('apiKeyForm'),
  apiKeyInput: document.getElementById('apiKeyInput'),
  clearApiKeyBtn: document.getElementById('clearApiKeyBtn'),
  closeApiSetupBtn: document.getElementById('closeApiSetupBtn'),

  loadingOverlay: document.getElementById('loadingOverlay'),
  loadingText: document.getElementById('loadingText'),

  cityName: document.getElementById('cityName'),
  countryCode: document.getElementById('countryCode'),
  currentDateTime: document.getElementById('currentDateTime'),
  lastUpdated: document.getElementById('lastUpdated'),
  currentTemp: document.getElementById('currentTemp'),
  weatherCondition: document.getElementById('weatherCondition'),
  weatherDescription: document.getElementById('weatherDescription'),
  heroMinMax: document.getElementById('heroMinMax'),
  weatherIcon: document.getElementById('weatherIcon'),

  feelsLikeValue: document.getElementById('feelsLikeValue'),
  feelsLikeHint: document.getElementById('feelsLikeHint'),
  minMaxValue: document.getElementById('minMaxValue'),
  humidityValue: document.getElementById('humidityValue'),
  humidityFill: document.getElementById('humidityFill'),
  windValue: document.getElementById('windValue'),
  windDirection: document.getElementById('windDirection'),
  pressureValue: document.getElementById('pressureValue'),
  pressureHint: document.getElementById('pressureHint'),
  visibilityValue: document.getElementById('visibilityValue'),
  visibilityHint: document.getElementById('visibilityHint'),

  forecastGrid: document.getElementById('forecastGrid'),
  forecastSubtitle: document.getElementById('forecastSubtitle'),
};

/* ---------- Initialization ---------- */

function init() {
  bindEvents();
  syncUnitToggleUI();
  startClockLoop();

  const apiKey = getActiveApiKey();
  if (!apiKey) {
    openApiSetupPanel();
    showFeedback(
      'Enter your OpenWeather API key above or set CONFIG.API_KEY in script.js to load live weather data.',
      'info'
    );
    return;
  }

  loadWeatherForCity(state.city);
}

function bindEvents() {
  dom.searchForm.addEventListener('submit', handleSearchSubmit);
  dom.unitCelsiusBtn.addEventListener('click', () => setUnit('metric'));
  dom.unitFahrenheitBtn.addEventListener('click', () => setUnit('imperial'));
  dom.refreshBtn.addEventListener('click', handleRefresh);
  dom.dismissFeedbackBtn.addEventListener('click', hideFeedback);

  dom.apiKeySettingsBtn.addEventListener('click', toggleApiSetupPanel);
  dom.closeApiSetupBtn.addEventListener('click', closeApiSetupPanel);
  dom.apiKeyForm.addEventListener('submit', handleSaveApiKey);
  dom.clearApiKeyBtn.addEventListener('click', handleClearApiKey);
}

/* ---------- Configuration & Storage Helpers ---------- */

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
    // Ignore storage errors in restricted browsing contexts
  }
}

function getActiveApiKey() {
  const configuredKey = (CONFIG.API_KEY || '').trim();
  if (configuredKey && configuredKey !== PLACEHOLDER_KEY) {
    return configuredKey;
  }
  try {
    return (localStorage.getItem(STORAGE_KEYS.API_KEY) || '').trim();
  } catch {
    return '';
  }
}

function openApiSetupPanel() {
  dom.apiSetupCard.classList.remove('hidden');
  try {
    const savedKey = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
    dom.apiKeyInput.value = savedKey;
  } catch {
    dom.apiKeyInput.value = '';
  }
}

function closeApiSetupPanel() {
  dom.apiSetupCard.classList.add('hidden');
}

function toggleApiSetupPanel() {
  if (dom.apiSetupCard.classList.contains('hidden')) {
    openApiSetupPanel();
    dom.apiKeyInput.focus();
  } else {
    closeApiSetupPanel();
  }
}

function handleSaveApiKey(event) {
  event.preventDefault();
  const key = dom.apiKeyInput.value.trim();

  if (!key) {
    showFeedback('Please paste a valid OpenWeather API key.', 'error');
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.API_KEY, key);
  } catch {
    showFeedback('Unable to store API key in localStorage. Please set CONFIG.API_KEY in script.js.', 'error');
    return;
  }

  hideFeedback();
  closeApiSetupPanel();
  loadWeatherForCity(state.city || CONFIG.DEFAULT_CITY);
}

function handleClearApiKey() {
  try {
    localStorage.removeItem(STORAGE_KEYS.API_KEY);
  } catch {
    // Ignore
  }
  dom.apiKeyInput.value = '';
  showFeedback('Saved API key cleared from browser storage.', 'info');
}

/* ---------- Event Handlers ---------- */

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
  if (!getActiveApiKey()) {
    openApiSetupPanel();
    showFeedback('Please configure your OpenWeather API key before refreshing.', 'info');
    return;
  }
  const targetCity = state.currentWeather?.name || state.city || CONFIG.DEFAULT_CITY;
  loadWeatherForCity(targetCity, { isRefresh: true });
}

function setUnit(nextUnit) {
  if (state.unit === nextUnit) {
    return;
  }
  state.unit = nextUnit;
  saveUnitPreference(nextUnit);
  syncUnitToggleUI();

  if (state.currentWeather) {
    renderCurrentWeather(state.currentWeather);
  }
  if (state.forecastDays.length > 0) {
    renderForecast(state.forecastDays);
  }
}

function syncUnitToggleUI() {
  const isMetric = state.unit === 'metric';
  dom.unitCelsiusBtn.classList.toggle('active', isMetric);
  dom.unitCelsiusBtn.setAttribute('aria-pressed', String(isMetric));
  dom.unitFahrenheitBtn.classList.toggle('active', !isMetric);
  dom.unitFahrenheitBtn.setAttribute('aria-pressed', String(!isMetric));

  if (!state.currentWeather) {
    dom.currentTemp.textContent = formatTemperature(null);
  }
}

/* ---------- OpenWeather API Requests ---------- */

async function loadWeatherForCity(cityQuery, options = {}) {
  const apiKey = getActiveApiKey();
  if (!apiKey) {
    openApiSetupPanel();
    showFeedback('OpenWeather API key is missing. Add your key to fetch live weather.', 'error');
    return;
  }

  if (state.activeAbortController) {
    state.activeAbortController.abort();
  }
  const controller = new AbortController();
  state.activeAbortController = controller;

  setLoading(true, options.isRefresh ? `Refreshing ${cityQuery}...` : `Fetching weather for ${cityQuery}...`);
  if (options.isRefresh) {
    dom.refreshBtn.classList.add('is-spinning');
  }
  hideFeedback();

  try {
    const encodedCity = encodeURIComponent(cityQuery);
    const currentUrl = `${CONFIG.CURRENT_WEATHER_URL}?q=${encodedCity}&units=metric&appid=${encodeURIComponent(apiKey)}`;
    const forecastUrl = `${CONFIG.FORECAST_URL}?q=${encodedCity}&units=metric&appid=${encodeURIComponent(apiKey)}`;

    const [currentData, forecastData] = await Promise.all([
      fetchJson(currentUrl, controller.signal, cityQuery),
      fetchJson(forecastUrl, controller.signal, cityQuery),
    ]);

    state.city = currentData.name;
    state.currentWeather = currentData;
    state.timezoneOffsetSeconds = currentData.timezone ?? 0;
    state.forecastDays = buildDailyForecast(forecastData);
    state.lastFetchedAt = new Date();

    applyWeatherTheme(currentData.weather?.[0]);
    renderCurrentWeather(currentData);
    renderForecast(state.forecastDays);
    updateClockDisplay();
    dom.cityInput.value = '';
  } catch (error) {
    if (error.name === 'AbortError') {
      return;
    }
    handleApiError(error);
  } finally {
    if (state.activeAbortController === controller) {
      state.activeAbortController = null;
      setLoading(false);
      dom.refreshBtn.classList.remove('is-spinning');
    }
  }
}

async function fetchJson(url, signal, cityQuery) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (networkError) {
    if (networkError.name === 'AbortError') {
      throw networkError;
    }
    const err = new Error('Unable to reach OpenWeather. Check your internet connection and try again.');
    err.code = 'NETWORK_ERROR';
    throw err;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(mapHttpErrorMessage(response.status, cityQuery, payload.message));
    err.status = response.status;
    throw err;
  }

  return payload;
}

function mapHttpErrorMessage(status, cityQuery, apiMessage) {
  switch (status) {
    case 400:
      return 'Invalid city query. Please enter a valid city name.';
    case 401:
      return 'Invalid or inactive OpenWeather API key. Note that newly created keys may take a few minutes to activate.';
    case 404:
      return `City "${cityQuery}" was not found. Check the spelling or include a country code (e.g., "London, GB").`;
    case 429:
      return 'OpenWeather API rate limit reached. Please wait a moment before trying again.';
    default:
      return apiMessage ? `Weather service error: ${apiMessage}` : `Weather service returned HTTP ${status}.`;
  }
}

function handleApiError(error) {
  showFeedback(error.message || 'An unexpected error occurred while loading weather data.', 'error');
  if (error.status === 401) {
    openApiSetupPanel();
  }
}

/* ---------- 5-Day Forecast Grouping & Selection ---------- */

/**
 * Groups 3-hour forecast entries by the destination city's local calendar day
 * and selects one representative forecast entry per day (closest to 12:00 local).
 */
function buildDailyForecast(forecastPayload) {
  const list = Array.isArray(forecastPayload?.list) ? forecastPayload.list : [];
  if (list.length === 0) {
    return [];
  }

  const tzOffsetSeconds = forecastPayload.city?.timezone ?? 0;
  const todayKey = toCityDateKey(Math.floor(Date.now() / 1000), tzOffsetSeconds);
  const groupedByDay = new Map();

  for (const entry of list) {
    const dayKey = toCityDateKey(entry.dt, tzOffsetSeconds);
    if (!groupedByDay.has(dayKey)) {
      groupedByDay.set(dayKey, []);
    }
    groupedByDay.get(dayKey).push(entry);
  }

  const allKeys = Array.from(groupedByDay.keys());
  const upcomingKeys = allKeys.filter((key) => key !== todayKey);
  const selectedKeys = (upcomingKeys.length >= 5 ? upcomingKeys : allKeys).slice(0, 5);

  return selectedKeys.map((dayKey) => {
    const entries = groupedByDay.get(dayKey);
    const representative = pickRepresentativeEntry(entries, tzOffsetSeconds);

    let minCelsius = Infinity;
    let maxCelsius = -Infinity;
    for (const item of entries) {
      const low = item.main?.temp_min ?? item.main?.temp;
      const high = item.main?.temp_max ?? item.main?.temp;
      if (typeof low === 'number' && low < minCelsius) minCelsius = low;
      if (typeof high === 'number' && high > maxCelsius) maxCelsius = high;
    }

    return {
      dayKey,
      dt: representative.dt,
      timezoneOffsetSeconds: tzOffsetSeconds,
      tempCelsius: representative.main?.temp ?? 0,
      minCelsius: Number.isFinite(minCelsius) ? minCelsius : representative.main?.temp ?? 0,
      maxCelsius: Number.isFinite(maxCelsius) ? maxCelsius : representative.main?.temp ?? 0,
      condition: representative.weather?.[0]?.main || 'Clear',
      description: representative.weather?.[0]?.description || '',
      icon: representative.weather?.[0]?.icon || '01d',
    };
  });
}

function pickRepresentativeEntry(entries, tzOffsetSeconds) {
  let bestEntry = entries[0];
  let bestScore = Infinity;

  for (const entry of entries) {
    const localHour = getCityLocalHour(entry.dt, tzOffsetSeconds);
    const distanceFromNoon = Math.abs(localHour - 12);
    const isNightIcon = entry.weather?.[0]?.icon?.endsWith('n') ? 0.25 : 0;
    const score = distanceFromNoon + isNightIcon;

    if (score < bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestEntry;
}

/* ---------- Rendering Functions ---------- */

function renderCurrentWeather(data) {
  const weather = data.weather?.[0] || {};
  const main = data.main || {};
  const wind = data.wind || {};

  dom.cityName.textContent = data.name || 'Unknown City';

  if (data.sys?.country) {
    dom.countryCode.textContent = data.sys.country;
    dom.countryCode.classList.remove('hidden');
  } else {
    dom.countryCode.classList.add('hidden');
  }

  dom.currentTemp.textContent = formatTemperature(main.temp);
  dom.weatherCondition.textContent = weather.main || 'Clear';
  dom.weatherDescription.textContent = weather.description || '';
  dom.heroMinMax.textContent = `H: ${formatTemperature(main.temp_max)} · L: ${formatTemperature(main.temp_min)}`;

  if (weather.icon) {
    dom.weatherIcon.src = `${CONFIG.ICON_BASE_URL}/${weather.icon}@4x.png`;
    dom.weatherIcon.alt = weather.description ? `${weather.description} icon` : 'Weather condition icon';
    dom.weatherIcon.classList.remove('hidden');
  } else {
    dom.weatherIcon.classList.add('hidden');
  }

  dom.feelsLikeValue.textContent = formatTemperature(main.feels_like);
  dom.feelsLikeHint.textContent = describeFeelsLikeDelta(main.temp, main.feels_like);

  dom.minMaxValue.textContent = `${formatTemperature(main.temp_min)} / ${formatTemperature(main.temp_max)}`;

  const humidity = typeof main.humidity === 'number' ? main.humidity : null;
  dom.humidityValue.textContent = humidity !== null ? `${humidity}%` : '--%';
  dom.humidityFill.style.width = humidity !== null ? `${Math.min(100, Math.max(0, humidity))}%` : '0%';

  dom.windValue.textContent = formatWindSpeed(wind.speed);
  dom.windDirection.textContent =
    typeof wind.deg === 'number' ? `Direction: ${degreesToCompass(wind.deg)} (${wind.deg}°)` : 'Direction: --';

  dom.pressureValue.textContent = typeof main.pressure === 'number' ? `${main.pressure} hPa` : '-- hPa';
  dom.pressureHint.textContent = describePressure(main.pressure);

  dom.visibilityValue.textContent = formatVisibility(data.visibility);
  dom.visibilityHint.textContent = describeVisibility(data.visibility);

  if (state.lastFetchedAt) {
    dom.lastUpdated.textContent = `Updated ${state.lastFetchedAt.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
}

function renderForecast(days) {
  dom.forecastGrid.replaceChildren();

  if (!days || days.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'section-note';
    emptyMessage.textContent = 'No forecast entries available.';
    dom.forecastGrid.appendChild(emptyMessage);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const day of days) {
    const card = document.createElement('article');
    card.className = 'glass-card forecast-card';

    const { weekday, shortDate } = formatForecastDate(day.dt, day.timezoneOffsetSeconds);

    const dayEl = document.createElement('p');
    dayEl.className = 'forecast-day';
    dayEl.textContent = weekday;

    const dateEl = document.createElement('p');
    dateEl.className = 'forecast-date';
    dateEl.textContent = shortDate;

    const iconEl = document.createElement('img');
    iconEl.className = 'forecast-icon';
    iconEl.src = `${CONFIG.ICON_BASE_URL}/${day.icon}@2x.png`;
    iconEl.alt = day.description ? `${day.description} icon` : `${day.condition} icon`;
    iconEl.width = 62;
    iconEl.height = 62;
    iconEl.loading = 'lazy';

    const conditionEl = document.createElement('p');
    conditionEl.className = 'forecast-condition';
    conditionEl.textContent = day.description || day.condition;

    const tempWrap = document.createElement('div');
    const tempEl = document.createElement('p');
    tempEl.className = 'forecast-temp';
    tempEl.textContent = formatTemperature(day.tempCelsius);

    const rangeEl = document.createElement('p');
    rangeEl.className = 'forecast-range';
    rangeEl.textContent = `${formatTemperature(day.minCelsius)} / ${formatTemperature(day.maxCelsius)}`;

    tempWrap.append(tempEl, rangeEl);
    card.append(dayEl, dateEl, iconEl, conditionEl, tempWrap);
    fragment.appendChild(card);
  }

  dom.forecastGrid.appendChild(fragment);
  dom.forecastSubtitle.textContent = `${days.length}-day outlook (midday representative)`;
}

/* ---------- Dynamic Theme & Effects ---------- */

function applyWeatherTheme(weather) {
  const themeClasses = [
    'theme-default',
    'theme-clear-day',
    'theme-clear-night',
    'theme-clouds',
    'theme-rain',
    'theme-thunderstorm',
    'theme-snow',
    'theme-mist',
  ];
  dom.body.classList.remove(...themeClasses);
  dom.weatherFxLayer.className = 'weather-fx-layer';

  const id = weather?.id ?? 800;
  const icon = weather?.icon ?? '01d';
  const isNight = icon.endsWith('n');

  if (id >= 200 && id < 300) {
    dom.body.classList.add('theme-thunderstorm');
    dom.weatherFxLayer.classList.add('fx-rain');
  } else if (id >= 300 && id < 600) {
    dom.body.classList.add('theme-rain');
    dom.weatherFxLayer.classList.add('fx-rain');
  } else if (id >= 600 && id < 700) {
    dom.body.classList.add('theme-snow');
    dom.weatherFxLayer.classList.add('fx-snow');
  } else if (id >= 700 && id < 800) {
    dom.body.classList.add('theme-mist');
  } else if (id === 800) {
    dom.body.classList.add(isNight ? 'theme-clear-night' : 'theme-clear-day');
    if (isNight) {
      dom.weatherFxLayer.classList.add('fx-stars');
    }
  } else {
    dom.body.classList.add('theme-clouds');
  }
}

/* ---------- Date, Time & Formatting Helpers ---------- */

function startClockLoop() {
  updateClockDisplay();
  if (state.clockTimerId) {
    clearInterval(state.clockTimerId);
  }
  state.clockTimerId = setInterval(updateClockDisplay, 1000);
}

function updateClockDisplay() {
  if (state.timezoneOffsetSeconds === null) {
    const now = new Date();
    dom.currentDateTime.textContent = now.toLocaleString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return;
  }

  const shifted = new Date(Date.now() + state.timezoneOffsetSeconds * 1000);
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(shifted);

  dom.currentDateTime.textContent = `${formatted} (Local time)`;
}

function toCityDateKey(unixSeconds, tzOffsetSeconds) {
  const d = new Date((unixSeconds + tzOffsetSeconds) * 1000);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCityLocalHour(unixSeconds, tzOffsetSeconds) {
  const d = new Date((unixSeconds + tzOffsetSeconds) * 1000);
  return d.getUTCHours();
}

function formatForecastDate(unixSeconds, tzOffsetSeconds) {
  const d = new Date((unixSeconds + tzOffsetSeconds) * 1000);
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
  const suffix = state.unit === 'imperial' ? '°F' : '°C';
  return `${Math.round(converted)}${suffix}`;
}

function formatWindSpeed(metersPerSecond) {
  if (typeof metersPerSecond !== 'number' || Number.isNaN(metersPerSecond)) {
    return '--';
  }
  if (state.unit === 'imperial') {
    const mph = metersPerSecond * 2.23694;
    return `${mph.toFixed(1)} mph`;
  }
  const kmh = metersPerSecond * 3.6;
  return `${kmh.toFixed(1)} km/h`;
}

function formatVisibility(meters) {
  if (typeof meters !== 'number' || Number.isNaN(meters)) {
    return '--';
  }
  if (state.unit === 'imperial') {
    const miles = meters / 1609.344;
    return `${miles.toFixed(1)} mi`;
  }
  const km = meters / 1000;
  return `${km.toFixed(1)} km`;
}

function degreesToCompass(degrees) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return directions[index];
}

function describeFeelsLikeDelta(actualC, feelsLikeC) {
  if (typeof actualC !== 'number' || typeof feelsLikeC !== 'number') {
    return 'Apparent temperature';
  }
  const diff = feelsLikeC - actualC;
  if (Math.abs(diff) < 1.5) {
    return 'Similar to actual temperature';
  }
  return diff > 0 ? 'Feels warmer than actual' : 'Feels cooler due to wind';
}

function describePressure(pressure) {
  if (typeof pressure !== 'number') return 'Atmospheric';
  if (pressure >= 1020) return 'High pressure';
  if (pressure <= 1005) return 'Low pressure';
  return 'Normal range';
}

function describeVisibility(meters) {
  if (typeof meters !== 'number') return 'Sightline';
  if (meters >= 10000) return 'Clear sightline';
  if (meters >= 4000) return 'Moderate visibility';
  return 'Reduced visibility';
}

/* ---------- UI Feedback & Loading Helpers ---------- */

function setLoading(isLoading, message = 'Fetching live weather...') {
  dom.loadingText.textContent = message;
  dom.loadingOverlay.classList.toggle('hidden', !isLoading);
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
