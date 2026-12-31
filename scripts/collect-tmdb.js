const fs = require("fs");
const path = require("path");

const API_KEY = process.env.TMDB_API_KEY;

if (!API_KEY) {
  throw new Error("TMDB_API_KEY secret is missing");
}

const BASE_URL = "https://api.themoviedb.org/3";

async function fetchTrending(page) {
  const url = `${BASE_URL}/trending/all/week?language=en-US&page=${page}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`TMDB error: HTTP ${response.status}`);
  }

  return response.json();
}

async function main() {
  console.log("Starting TMDB collection...");

  const records = new Map();

  for (let page = 1; page <= 5; page++) {
    console.log(`Collecting page ${page}...`);

    const data = await fetchTrending(page);

    for (const item of data.results || []) {
      if (!["movie", "tv"].includes(item.media_type)) continue;

      const key = `${item.media_type}-${item.id}`;

      records.set(key, {
        tmdbId: item.id,
        type: item.media_type,
        title: item.title || item.name || "",
        originalTitle: item.original_title || item.original_name || "",
        overview: item.overview || "",
        releaseDate: item.release_date || item.first_air_date || null,
        originalLanguage: item.original_language || "",
        posterPath: item.poster_path || null,
        backdropPath: item.backdrop_path || null,
        popularity: item.popularity || 0,
        voteAverage: item.vote_average || 0,
        voteCount: item.vote_count || 0
      });
    }
  }

  const output = {
    lastUpdated: new Date().toISOString(),
    source: "TMDB",
    totalRecords: records.size,
    records: [...records.values()]
  };

  const outputPath = path.join(
    process.cwd(),
    "data",
    "tmdb-catalogue.json"
  );

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  fs.writeFileSync(
    outputPath,
    JSON.stringify(output, null, 2)
  );

  console.log(`TMDB collection successful: ${records.size} records`);
  console.log("Saved data/tmdb-catalogue.json");
}

main().catch(error => {
  console.error("TMDB collection failed:", error.message);
  process.exitCode = 1;
});
