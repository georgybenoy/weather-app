# Weather App

A responsive glassmorphism weather application built with HTML, CSS, and Vanilla JavaScript using the OpenWeather API.

## Features

- City search with button and `Enter` key support, country display, and error handling
- Current weather: temperature, condition, description, icon, feels-like, min/max, humidity, wind speed and direction, pressure, and visibility
- 5-day forecast grouped by local calendar day with a midday representative entry per day
- Dynamic background themes based on weather conditions and day/night state
- Live local date and time, `°C` / `°F` toggle, refresh button, loading overlay, and default city (`London`)

## Project Structure

```text
weather-app/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript (Fetch API)
- [OpenWeather API](https://openweathermap.org/api)

## Setup

1. Create an API key at [OpenWeather](https://openweathermap.org/api).
2. Configure your key using one of these options:
   - Paste your key in the app's API key prompt (saved in browser `localStorage`), or
   - Update `CONFIG.API_KEY` in `script.js` for local testing.
3. Start a local static server:
   ```bash
   python -m http.server 8080
   ```
4. Open `http://localhost:8080` in your browser.

## API Key Security

- Never commit a real private API key to a public repository. Keep `CONFIG.API_KEY` set to `'YOUR_OPENWEATHER_API_KEY'` in git.
- On static deployments such as GitHub Pages, any client-side key is visible in browser network requests. Use a restricted key or a backend proxy in production.

## GitHub Pages Deployment

1. Push `index.html`, `style.css`, `script.js`, and `README.md` to `main`.
2. In the GitHub repository, open **Settings -> Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.

## API Endpoints

- Current Weather: `https://api.openweathermap.org/data/2.5/weather`
- 5-Day / 3-Hour Forecast: `https://api.openweathermap.org/data/2.5/forecast`
