const { spawnSync } = require("child_process");

const steps = [
  {
    name: "Collect streaming availability",
    file: "scripts/collect-streaming.js"
  },
  {
    name: "Merge OTT data",
    file: "scripts/merge-data.js"
  },
  {
    name: "Validate OTT data",
    file: "scripts/validate-data.js"
  }
];

function runStep(step) {
  console.log(`\n========== ${step.name} ==========`);

  const result = spawnSync(
    process.execPath,
    [step.file],
    {
      cwd: process.cwd(),
      env: process.env,
      encoding: "utf8",
      stdio: "inherit"
    }
  );

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`${step.name} failed`);
  }

  console.log(`${step.name}: SUCCESS`);
}

function main() {
  if (!process.env.TMDB_API_KEY) {
    throw new Error("TMDB_API_KEY is missing");
  }

  if (!process.env.STREAMING_API_KEY) {
    throw new Error("STREAMING_API_KEY is missing");
  }

  for (const step of steps) {
    runStep(step);
  }

  console.log("\nJOE OTT RELEASE HUB update completed.");
}

try {
  main();
} catch (error) {
  console.error("\nUPDATE FAILED:", error.message);
  process.exitCode = 1;
}
