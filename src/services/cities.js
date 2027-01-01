let loading = null;

const countryNames = () => {
  try {
    return new Intl.DisplayNames("en", { type: "region" });
  } catch {
    return { of: (code) => code }; // older browsers
  }
};

async function load() {
  const response = await fetch("/cities.json");
  if (!response.ok) throw new Error("The cities didn't load");
  const names = countryNames();
  return (await response.json()).map(([name, region, country, lat, lng, zone]) => ({
    id: `${name}-${region}-${country}`,
    name,
    region,
    country,
    countryName: country && names.of(country),
    lat,
    lng,
    zone,
  }));
}

// About 7,000 cities, from the largest to the smallest. Made from the city-timezones package (MIT).
export function fetchCities() {
  loading ??= load().catch((error) => {
    loading = null; // so it can be tried again
    throw error;
  });
  return loading;
}
