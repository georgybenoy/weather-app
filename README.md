# Weather App

A responsive weather application built with HTML, CSS, and Vanilla JavaScript using the OpenWeather API.

## Features

- City search with Enter key and button support, country display, and error handling
- Current weather: temperature, condition, description, icon, feels-like, min/max, humidity, wind speed, pressure, and visibility
- 5-day forecast grouped by calendar day with a midday representative entry per day
- Dynamic background themes based on weather conditions and day/night state
- Live local date and time, `°C` / `°F` toggle, refresh button, loading state, and default city (`London`)

## Setup

1. Create a free API key at [OpenWeather](https://openweathermap.org/api).
2. Either:
   - Set `CONFIG.API_KEY` in `script.js` for local testing, or
   - Leave `CONFIG.API_KEY` as `'YOUR_OPENWEATHER_API_KEY'` and paste your key in the app's API key prompt (stored in `localStorage`).
3. Serve the folder over HTTP:
   ```bash
   python -m http.server 8080
   ```
   Open `http://localhost:8080`.

## API Key Security

- Do not commit a private API key to a public repository. Keep `CONFIG.API_KEY` set to `'YOUR_OPENWEATHER_API_KEY'` in git.
- On static hosts such as GitHub Pages, any client-side key is visible in browser network requests. Use a restricted key or a backend proxy in production.

## GitHub Pages Deployment

1. Push `index.html`, `style.css`, `script.js`, and `README.md` to GitHub.
2. Open **Settings -> Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.

## Endpoints

- `https://api.openweathermap.org/data/2.5/weather`
- `https://api.openweathermap.org/data/2.5/forecast`
