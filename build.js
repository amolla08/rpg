"use strict";

// Build the Bedrock runtime entry point from ordered feature sections.
// The fragments intentionally share one module scope; do not add imports/exports here.
const fs = require("node:fs");
const path = require("node:path");

const sourceFiles = [
  "src/00-bootstrap-and-config.js",
  "src/01-job-progression.js",
  "src/02-storage.js",
  "src/03-catalog-and-job-selection.js",
  "src/04-starter-dungeon-and-admin.js",
  "src/05-job-passives.js",
  "src/06-job-events-and-professions.js",
  "src/07-special-minerals.js",
  "src/08-volcano-terrain.js",
  "src/09-volcano-shrine-forge.js",
  "src/10-volcano-auto-door.js",
  "src/11-volcano-dungeon-and-repair.js",
  "src/12-fatigue.js",
  "src/13-town.js"
];
const output = sourceFiles
  .map((file) => fs.readFileSync(path.join(__dirname, file), "utf8"))
  .join("");

fs.writeFileSync(path.join(__dirname, "main.js"), output, "utf8");
console.log(`Built main.js from ${sourceFiles.length} feature files (${output.split("\n").length} lines).`);
