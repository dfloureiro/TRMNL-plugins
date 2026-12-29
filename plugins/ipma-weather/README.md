# IPMA Weather

A TRMNL plugin that shows the daily weather forecast for any of the 400+ towns and beaches in Portugal covered by [IPMA](https://api.ipma.pt/) (Instituto Português do Mar e da Atmosfera — the Portuguese national weather service).

## What it shows

- **Today:** weather icon and description, max/min temperature, probability of rain, and wind direction and strength
- **Next days:** a short forecast with icon, max/min temperature and rain probability

The amount of detail depends on the layout:

| Layout | Content |
| --- | --- |
| Full | Today in detail + next 4 days |
| Half horizontal | Today + next 3 days, side by side |
| Half vertical | Today + next 3 days, stacked |
| Quadrant | Today + tomorrow |

On smaller displays some secondary details are hidden, such as wind in the half horizontal layout and rain/wind in the quadrant.

Labels, weekday names and weather descriptions are available in **English** and **Portuguese**.

## Configuration

| Field | Required | Description |
| --- | --- | --- |
| IPMA Location ID | Yes | Numeric ID (`globalIdLocal`) of the IPMA forecast location. Default: `1110600` (Lisbon). See [Finding your location](#finding-your-location). |
| Display name | No | Custom name shown on screen. Defaults to `IPMA`. |
| Language | Yes | `en` for English or `pt` for Portuguese. Default: `en`. |

### Finding your location

Some common location IDs:

| Location | ID |
| --- | --- |
| Lisbon | `1110600` |
| Porto | `1131200` |
| Faro | `1080500` |
| Coimbra | `1060300` |
| Braga | `1030300` |
| Aveiro | `1010500` |
| Setúbal | `1151200` |
| Funchal | `2310300` |
| Praia do Meco | `1151122` |

For anywhere else, use the **[location finder](https://dfloureiro.github.io/TRMNL-plugins/ipma-weather/)**: search for your town or beach, tap its ID to copy it, and paste it into the plugin's settings. It has over 400 places, including most municipalities and many beaches, and is available in English and Portuguese (it follows your browser's language).

The finder searches [IPMA's list of locations](https://api.ipma.pt/public-data/forecast/locations.json) in your browser. What you type isn't sent anywhere.

## How it works

The plugin uses TRMNL's **polling** strategy and refreshes every 15 minutes, fetching:

```
https://api.ipma.pt/public-data/forecast/aggregate/{IPMA Location ID}.json
```

The response mixes hourly, 3-hourly and daily forecasts. [`src/transform.js`](src/transform.js) keeps the daily ones, from today onwards. IPMA weather type codes are then mapped to TRMNL's built-in weather icons, and wind speed classes to text labels.

If IPMA has no forecast for the location ID, the screen shows a message asking you to check it.

This is the endpoint behind IPMA's own website. It isn't part of the documented [open data API](https://api.ipma.pt/), which only covers 35 locations, so it could change without notice.

## Local preview

```bash
cd plugins/ipma-weather
trmnlp serve
```

To preview with a different location or language, set values under `custom_fields` in [`.trmnlp.yml`](.trmnlp.yml), e.g.:

```yaml
custom_fields:
  global_id_local: "1131200"
  location_name: Porto
  language: pt
```

The location finder is a single HTML file in [`app/`](app). To try it locally:

```bash
python3 -m http.server 8080 --directory app
```

`.github/workflows/pages.yml` publishes it to GitHub Pages on every push to `main` that changes it.

## Credits

Weather data provided by [IPMA](https://www.ipma.pt/).

## Support

If you find this useful, you can support my work on Liberapay:

<a href="https://liberapay.com/dfloureiro/donate"><img alt="Donate using Liberapay" src="https://liberapay.com/assets/widgets/donate.svg"></a>
