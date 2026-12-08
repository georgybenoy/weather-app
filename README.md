# Weather App (NASA POWER)

A responsive glassmorphism weather application built with HTML, CSS, and Vanilla JavaScript using the **NASA POWER API** for meteorological observations and **Open-Meteo Geocoding** for city coordinate lookup.

## Features

- City search with button and `Enter` key support, country display, and error handling
- Latest NASA POWER daily meteorological observation: mean temperature (`T2M`), derived condition and SVG weather icon, apparent temperature, min/max (`T2M_MIN` / `T2M_MAX`), relative humidity (`RH2M`), wind speed & direction (`WS10M` / `WD10M`), surface pressure (`PS`), and precipitation (`PRECTOTCORR`)
- Recent 5-day observation cards (filtering out NASA POWER `-999` fill values for unreleased days)
- Dynamic background themes based on weather conditions and local day/night state
- Live local date and time using the geocoded city's IANA timezone, `°C` / `°F` toggle, refresh button, loading overlay, and default city (`London`)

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
- [NASA POWER API](https://power.larc.nasa.gov/docs/services/api/) (no API key required)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) (no API key required)

## Setup

1. No API key is required. You can adjust `CONFIG` in `script.js` (such as `COMMUNITY`, `LOOKBACK_DAYS`, or `DEFAULT_CITY`) if needed.
2. Start a local static server:
   ```bash
   python -m http.server 8080
   ```
3. Open `http://localhost:8080` in your browser.

## API Endpoints

- NASA POWER Daily Point Data: `https://power.larc.nasa.gov/api/temporal/daily/point`
- City Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
