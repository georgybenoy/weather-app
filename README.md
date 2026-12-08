# Atmosphere — Modern Weather App

A responsive, glassmorphism weather application built with semantic HTML5, modern CSS3, and Vanilla JavaScript, powered by live data from the [OpenWeather API](https://openweathermap.org/api).

## Features

- **Live Current Weather**: Displays city name, country badge, local date and time, current temperature, weather condition & description, OpenWeather condition icon, feels-like temperature, min/max range, humidity percentage (with visual indicator), wind speed & compass direction, atmospheric pressure, and visibility.
- **5-Day Weather Forecast**: Fetches 3-hour forecast slots from OpenWeather, groups entries by the destination city's local calendar day, and picks a midday representative forecast per day along with daily min/max temperatures.
- **Dynamic Weather Backgrounds**: Smoothly adapts the sky gradient, ambient lighting orbs, and subtle weather effects (stars at night, rain streaks, drifting snow) to match live weather conditions (`Clear`, `Clouds`, `Rain`, `Drizzle`, `Thunderstorm`, `Snow`, `Mist/Fog`).
- **Interactive Controls**:
  - Search by city name via the **Search** button or **Enter** key.
  - Instant **°C / °F** unit toggle (persisted in `localStorage`).
  - **Refresh** button to re-fetch live conditions.
  - Default city (`London`) loaded automatically on startup when an API key is configured.
  - Friendly error messages for invalid city names, missing/invalid API keys, rate limits, and network issues.
- **Responsive Glassmorphism Design**: Adapts cleanly across desktop, tablet, and mobile screens, with keyboard focus indicators and `prefers-reduced-motion` support.

## Project Structure

```text
weather-app/
├── index.html   # Semantic HTML5 structure and weather dashboard layout
├── style.css    # Glassmorphism styling, dynamic weather themes, responsive grid
├── script.js    # OpenWeather API integration, forecast grouping, UI state
└── README.md    # Setup, security notes, and GitHub Pages deployment guide
```

## Setup Instructions

### 1. Get an OpenWeather API Key
1. Sign up or log in at [OpenWeather](https://openweathermap.org/).
2. Navigate to **API keys** in your account dashboard and generate a key.
3. Note: Newly created OpenWeather API keys can take a few minutes (up to ~15–30 minutes) to become active.

### 2. Configure the API Key
You have two options:

- **Option A — In-browser configuration (recommended for public repos / GitHub Pages)**:
  Leave `CONFIG.API_KEY` in `script.js` set to `'YOUR_OPENWEATHER_API_KEY'`. When you open the app, use the built-in API Key prompt (or the key icon in the top-right toolbar) to paste your key. It is saved only in your browser's `localStorage`.

- **Option B — Configuration variable (`script.js`)**:
  Open `script.js` and update `CONFIG.API_KEY`:
  ```js
  const CONFIG = {
    API_KEY: 'YOUR_OPENWEATHER_API_KEY',
    // ...
  };
  ```

### 3. Run Locally
Because this project uses pure HTML, CSS, and Vanilla JS with no build step, you can serve it with any static server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## API Security Notice (Important)

- **Never commit a real private API key to a public GitHub repository.** Keep `CONFIG.API_KEY` as `'YOUR_OPENWEATHER_API_KEY'` before pushing to GitHub.
- **Static Frontend Deployments (GitHub Pages, Netlify, etc.)**: Any API key embedded in client-side JavaScript or sent directly from browser `fetch()` calls is visible to users in browser DevTools and network requests.
- **Production Recommendation**: For production apps, either use a domain/HTTP-referrer restricted key where supported or route OpenWeather requests through a lightweight backend proxy (e.g., a serverless function or Cloudflare Worker) that keeps your API key secret on the server.

## Deploying to GitHub Pages

1. Push the project files (`index.html`, `style.css`, `script.js`, `README.md`) to a GitHub repository — ensuring `CONFIG.API_KEY` remains `'YOUR_OPENWEATHER_API_KEY'`.
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select your main branch (e.g., `main`) and `/ (root)` folder, then click **Save**.
5. Once published, visit your GitHub Pages URL and enter your OpenWeather API key using the key icon in the top toolbar to test live weather data.

## APIs Used

- Current Weather Data: `https://api.openweathermap.org/data/2.5/weather`
- 5 Day / 3 Hour Forecast: `https://api.openweathermap.org/data/2.5/forecast`
