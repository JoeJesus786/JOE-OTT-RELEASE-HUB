const fs = require("fs");
const path = require("path");

const FILE = path.join(
  process.cwd(),
  "data",
  "ott-releases.json"
);

function main() {
  if (!fs.existsSync(FILE)) {
    throw new Error("ott-releases.json not found");
  }

  const data = JSON.parse(fs.readFileSync(FILE, "utf8"));

  if (!Array.isArray(data.releases)) {
    throw new Error("Invalid data: releases must be an array");
  }

  const errors = [];
  const seen = new Set();

  data.releases.forEach((item, index) => {
    if (!item.tmdbId) {
      errors.push(`Record ${index}: Missing TMDB ID`);
    }

    if (!["movie", "tv"].includes(item.type)) {
      errors.push(`Record ${index}: Invalid type`);
    }

    if (!item.title) {
      errors.push(`Record ${index}: Missing title`);
    }

    if (!item.country) {
      errors.push(`Record ${index}: Missing country`);
    }

    if (!Array.isArray(item.availability)) {
      errors.push(`Record ${index}: Invalid availability`);
    }

    const key = `${item.country}-${item.type}-${item.tmdbId}`;

    if (seen.has(key)) {
      errors.push(`Record ${index}: Duplicate record ${key}`);
    }

    seen.add(key);
  });

  if (errors.length > 0) {
    console.error("DATA VALIDATION FAILED:");

    errors.forEach(error => console.error(error));

    throw new Error(`${errors.length} validation error(s)`);
  }

  console.log("DATA VALIDATION SUCCESS");
  console.log(`Total valid records: ${data.releases.length}`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
