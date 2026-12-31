const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(process.cwd(), "data");
const TEMP_FILE = path.join(
  process.cwd(),
  ".tmp",
  "streaming-results.json"
);
const OUTPUT_FILE = path.join(DATA_DIR, "ott-releases.json");

function readJSON(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function main() {
  if (!fs.existsSync(TEMP_FILE)) {
    throw new Error("Streaming results not found. Run collector first.");
  }

  const streaming = readJSON(TEMP_FILE);
  const existing = fs.existsSync(OUTPUT_FILE)
    ? readJSON(OUTPUT_FILE)
    : { releases: [] };

  const existingMap = new Map(
    (existing.releases || []).map(item => [
      `${item.country}-${item.type}-${item.tmdbId}`,
      item
    ])
  );

  for (const item of streaming.results || []) {
    const key = `${streaming.country}-${item.type}-${item.tmdbId}`;

    existingMap.set(key, {
      tmdbId: item.tmdbId,
      type: item.type,
      title: item.title,
      country: streaming.country,
      availability: item.availability
    });
  }

  const releases = [...existingMap.values()];

  const output = {
    lastUpdated: new Date().toISOString(),
    totalRecords: releases.length,
    releases
  };

  fs.writeFileSync(
    OUTPUT_FILE,
    JSON.stringify(output, null, 2)
  );

  console.log(`Merged ${streaming.results.length} streaming records.`);
  console.log(`Total records: ${releases.length}`);
}

try {
  main();
} catch (error) {
  console.error("Merge failed:", error.message);
  process.exitCode = 1;
}
