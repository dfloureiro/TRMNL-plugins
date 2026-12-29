// IPMA's aggregate endpoint mixes daily, 3-hourly and hourly entries in one array, which
// TRMNL hands over as input.data. Only the daily ones are kept, renamed to the field names
// of IPMA's open-data API.
const DAILY_PERIOD = 24;

function run(input) {
  const fields = input?.trmnl?.plugin_settings?.custom_fields_values || {};
  const portuguese = /pt|portug/i.test(String(fields.language || ""));
  const locationId = String(fields.global_id_local || "").trim();

  // The Azores (IDs starting with 34) are one hour behind the mainland and Madeira.
  const timeZone = locationId.startsWith("34") ? "Atlantic/Azores" : "Europe/Lisbon";
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const part = (type) => parts.find((p) => p.type === type).value;
  const today = `${part("year")}-${part("month")}-${part("day")}`;

  // An unknown ID redirects to IPMA's website, so data can also be a string of HTML.
  const entries = Array.isArray(input?.data) ? input.data : [];
  const days = entries
    .filter((entry) => Number(entry?.idPeriodo) === DAILY_PERIOD && entry.dataPrev)
    .map((entry) => ({
      forecastDate: String(entry.dataPrev).slice(0, 10),
      tMin: entry.tMin,
      tMax: entry.tMax,
      precipitaProb: entry.probabilidadePrecipita,
      idWeatherType: Number(entry.idTipoTempo),
      predWindDir: entry.ddVento,
      classWindSpeed: Number(entry.idFfxVento)
    }))
    // After midnight, yesterday stays in the response until IPMA's next update.
    .filter((day) => day.forecastDate >= today)
    .sort((a, b) => a.forecastDate.localeCompare(b.forecastDate))
    .slice(0, 5);

  if (days.length === 0) {
    return {
      plugin_ok: false,
      error_message: portuguese
        ? "Sem previsão do IPMA para esta localidade. Verifique o ID nas definições do plugin."
        : "No IPMA forecast for this location. Check the location ID in the plugin settings.",
      data: []
    };
  }

  return { plugin_ok: true, error_message: "", data: days };
}
