
const STREAMING_API_KEY = process.env.STREAMING_API_KEY;
const TMDB_API_KEY = process.env.TMDB_API_KEY;

async function testTMDB() {
  if (!TMDB_API_KEY) {
    throw new Error("TMDB_API_KEY is missing");
  }

  const response = await fetch(
    "https://api.themoviedb.org/3/movie/550",
    {
      headers: {
        Authorization: `Bearer ${TMDB_API_KEY}`,
        accept: "application/json"
      }
    }
  );

  if (!response.ok) {
    throw new Error(`TMDB HTTP ${response.status}`);
  }

  const data = await response.json();
  console.log("TMDB SUCCESS:", data.title);
}

async function testStreamingAPI() {
  if (!STREAMING_API_KEY) {
    throw new Error("STREAMING_API_KEY is missing");
  }

  const response = await fetch(
    "https://api.movieofthenight.com/v4/shows/tt0068646",
    {
      headers: {
        "X-API-Key": STREAMING_API_KEY
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Streaming API HTTP ${response.status}`);
  }

  const data = await response.json();
  console.log("STREAMING API SUCCESS:", data.title);
}

async function main() {
  console.log("JOE OTT RELEASE HUB API TEST");

  await testTMDB();
  await testStreamingAPI();

  console.log("ALL TESTS COMPLETED");
}

main().catch(error => {
  console.error("ERROR:", error.message);
  process.exitCode = 1;
});
