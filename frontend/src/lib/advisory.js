// Turns the live 7-day forecast into plain-language farm advisories.
// Thresholds are common agronomy rules of thumb (not crop-specific prescriptions) - the UI labels them "advisory".

// English text is the i18n key; pass i18next's t (and hi-IN) for Hindi. Default: English with {{var}} filled in.
const plain = (s, v = {}) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => (v[k] ?? ""));

export function buildAdvisories(weather, { t = plain, locale = "en-IN", td = (s) => s } = {}) {
  const dayName = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale, { weekday: "long" });
  if (!weather || weather.error) return [];
  const out = [];
  const days = (weather.forecast || []).slice(0, 7);
  const next3 = days.slice(0, 3);
  const next2 = days.slice(0, 2);

  const wet = next3.find((d) => (d.precipitationProbabilityPct ?? 0) >= 60 || (d.precipitationMm ?? 0) >= 10);
  if (wet) {
    out.push({
      id: "rain", tone: "warn", icon: "rain",
      title: t("Rain likely {{day}} ({{pct}}% chance)", { day: dayName(wet.date), pct: wet.precipitationProbabilityPct ?? 0 }),
      body: t("Hold irrigation, fertiliser and pesticide sprays until it passes. Move harvested produce under cover."),
    });
  }

  const cold = days.find((d) => d.minC != null && d.minC <= 4);
  if (cold) {
    out.push({
      id: "frost", tone: "warn", icon: "cold",
      title: t("Cold night ahead: {{deg}}°C on {{day}}", { deg: Math.round(cold.minC), day: dayName(cold.date) }),
      body: t("Frost can hurt nurseries and young vegetables. Cover seedlings and consider a light evening irrigation."),
    });
  }

  const hot = days.find((d) => d.maxC != null && d.maxC >= 40);
  if (hot) {
    out.push({
      id: "heat", tone: "warn", icon: "heat",
      title: t("Heat stress risk: {{deg}}°C on {{day}}", { deg: Math.round(hot.maxC), day: dayName(hot.date) }),
      body: t("Irrigate in the early morning or evening and avoid spraying in the midday heat."),
    });
  }

  if (weather.humidityPct != null && weather.humidityPct >= 85 && weather.tempC != null && weather.tempC >= 10 && weather.tempC <= 25) {
    out.push({
      id: "fungal", tone: "info", icon: "humid",
      title: t("High humidity ({{pct}}%)", { pct: weather.humidityPct }),
      body: t("Cool and humid conditions favour fungal disease. Scout potato, wheat and mustard fields for blight, rust or mildew."),
    });
  }

  const calm = next2.length > 0 && next2.every((d) => (d.precipitationProbabilityPct ?? 0) <= 20) && (weather.windKph ?? 0) <= 15;
  if (calm && !wet) {
    out.push({
      id: "window", tone: "good", icon: "ok",
      title: t("Good window for field work"),
      body: t("Dry and calm for the next two days, which suits spraying, sowing and fertiliser application."),
    });
  } else if ((weather.windKph ?? 0) >= 25) {
    out.push({
      id: "wind", tone: "info", icon: "wind",
      title: t("Windy today ({{kph}} km/h)", { kph: weather.windKph }),
      body: t("Spray drift is likely. Postpone pesticide spraying until the wind drops."),
    });
  }

  if (weather.sowingWindow?.active) {
    out.push({ id: "sow", tone: "good", icon: "sow", title: t("Rabi sowing period"), body: td(weather.sowingWindow.message) });
  }

  if (out.length === 0) {
    out.push({ id: "steady", tone: "info", icon: "ok", title: t("Stable weather this week"), body: t("No rain, frost or heat alerts in the forecast.") });
  }
  return out;
}
