const fs = require("fs");
const path = require("path");

const API_KEY = process.env.STREAMING_API_KEY;
const COUNTRY = process.env.COUNTRY || "IN";
const MAX_RECORDS = Number(process.env.MAX_RECORDS || 10);

const INPUT = path.join(
  process.cwd(),
  "data",
  "tmdb-catalogue.json"
);

const TEMP_DIR = path.join(process.cwd(), ".tmp");
const OUTPUT = path.join(TEMP_DIR, "streaming-results.json");

async function fetchAvailability(item) {
  const type = item.type === "movie" ? "movie" : "tv";
  const url =
    `https://api.movieofthenight.com/v4/shows/` +
    `${type}/${item.tmdbId}?country=${COUNTRY.toLowerCase()}`;

  const response = await fetch(url, {
    headers: { "X-API-Key": API_KEY }
  });

  if (!response.ok) {
    throw new Error(`Streaming API HTTP ${response.status}`);
  }

  return response.json();
}

async function main() {
  if (!API_KEY) {
    throw new Error("STREAMING_API_KEY is missing");
  }

  if (!fs.existsSync(INPUT)) {
    throw new Error("TMDB catalogue file not found");
  }

  const catalogue = JSON.parse(
    fs.readFileSync(INPUT, "utf8")
  );

  const items = (catalogue.records || [])
    .filter(item =>
      item.tmdbId &&
      ["movie", "tv"].includes(item.type)
    )
    .slice(0, MAX_RECORDS);

  const results = [];

  console.log(`Checking ${items.length} titles for ${COUNTRY}...`);

  for (const item of items) {
    try {
      const data = await fetchAvailability(item);

      results.push({
        tmdbId: item.tmdbId,
        type: item.type,
        title: item.title,
        availability: data.streamingOptions?.[
          COUNTRY.toLowerCase()
        ] || []
      });

      await new Promise(resolve => setTimeout(resolve, 300));
    } catch (error) {
      console.error(
        `Failed for TMDB ID ${item.tmdbId}:`,
        error.message
      );
    }
  }

  fs.mkdirSync(TEMP_DIR, { recursive: true });

  fs.writeFileSync(
    OUTPUT,
    JSON.stringify({
      country: COUNTRY,
      lastUpdated: new Date().toISOString(),
      totalChecked: items.length,
      totalSuccessful: results.length,
      results
    }, null, 2)
  );

  console.log(`Successfully checked ${results.length} titles.`);
  console.log("Temporary results created.");
}

main().catch(error => {
  console.error("Collection failed:", error.message);
  process.exitCode = 1;
});
