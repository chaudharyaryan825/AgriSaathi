// Offline demo only: same shape as GET /api/weather, with a 7-day forecast starting today.
const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const DEMO_DAYS = [
  [12, 27, 0, 5, 0], [13, 28, 0, 10, 1], [14, 27, 2.4, 55, 61], [12, 24, 6.1, 70, 63],
  [10, 25, 0, 20, 2], [9, 26, 0, 5, 0], [10, 27, 0, 0, 0],
];

export const mockWeather = {
  location: "Bareilly, UP",
  tempC: 24,
  condition: "Clear sky",
  feelsLikeC: 24,
  humidityPct: 58,
  windKph: 9,
  precipitationMm: 0,
  precipitationProbabilityPct: 5,
  observedAt: `${day(0)}T11:00`,
  sowingWindow: {
    active: true,
    message: "Rabi sowing period: check local soil moisture before irrigation.",
  },
  forecast: DEMO_DAYS.map(([minC, maxC, precipitationMm, precipitationProbabilityPct, weatherCode], i) => ({
    date: day(i), minC, maxC, precipitationMm, precipitationProbabilityPct, weatherCode,
  })),
};

export const mockNotifications = [
  {
    id: "n1",
    type: "price_alert",
    message: "Wheat price up 4% at Rampur mandi",
    createdAt: "2026-09-08T09:00:00Z",
    read: false,
  },
  {
    id: "n2",
    type: "sowing_window",
    message: "Rabi sowing window opens in 5 days for your zone",
    createdAt: "2026-09-07T09:00:00Z",
    read: false,
  },
];
