"use strict";
const fs = require("node:fs");
const path = require("node:path");
const AdmZip = require("adm-zip");
const { execFileSync } = require("node:child_process");

const root = __dirname;
const dist = path.join(root, "dist");
const behaviorPackName = "직업 생존 RPG.mcpack";
const resourcePackName = "Volcano RPG - 광석 텍스처.mcpack";
const addonName = "직업 생존 RPG.mcaddon";
const behaviorPackPath = path.join(dist, behaviorPackName);
const resourcePackPath = path.join(dist, resourcePackName);
const addonPath = path.join(dist, addonName);
const resourceArchivePath = path.join(root, "resource_pack", "Volcano_RPG_Resource_Pack_Icons_v1.0.2.zip");
const expectedOreIds = [
  "rpg:abyss_crystal_ore", "rpg:ancient_ore", "rpg:demon_ore",
  "rpg:flame_stone_ore", "rpg:magic_crystal_ore", "rpg:sunstone_ore"
];
const expectedItemTextures = [
  "abyss_crystal", "ancient_metal", "demon_metal", "flame_stone",
  "geothermal_crystal", "ash_crystal", "magic_crystal", "sunstone"
];

function ensureFile(file) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    throw new Error("필수 파일을 찾을 수 없습니다: " + path.relative(root, file));
  }
}
function parseJson(data, label) {
  try { return JSON.parse(data.toString("utf8")); }
  catch (error) { throw new Error(label + " JSON을 읽을 수 없습니다: " + error.message); }
}
function addDirectory(zip, localPath, archivePath) {
  if (!fs.existsSync(localPath)) throw new Error("필수 폴더를 찾을 수 없습니다: " + path.relative(root, localPath));
  zip.addLocalFolder(localPath, archivePath);
}
function buildResourcePack() {
  ensureFile(resourceArchivePath);
  const sourceZip = new AdmZip(resourceArchivePath);
  const entries = sourceZip.getEntries();
  const manifestEntry = entries.find((entry) =>
    !entry.isDirectory && entry.entryName.replace(/\\/g, "/").endsWith("/manifest.json")
  );
  if (!manifestEntry) throw new Error("리소스팩 ZIP 안에서 manifest.json을 찾을 수 없습니다.");

  const normalizedManifestPath = manifestEntry.entryName.replace(/\\/g, "/");
  const rootPrefix = normalizedManifestPath.slice(0, -"manifest.json".length);
  const resourcePack = new AdmZip();
  for (const entry of entries) {
    const entryName = entry.entryName.replace(/\\/g, "/");
    if (entry.isDirectory || !entryName.startsWith(rootPrefix)) continue;
    const relativePath = entryName.slice(rootPrefix.length);
    if (!relativePath || relativePath.startsWith("../")) continue;
    resourcePack.addFile(relativePath, entry.getData());
  }

  const rpManifest = parseJson(resourcePack.getEntry("manifest.json").getData(), "리소스팩 manifest.json");
  const rpBlocks = parseJson(resourcePack.getEntry("blocks.json").getData(), "리소스팩 blocks.json");
  parseJson(resourcePack.getEntry("textures/terrain_texture.json").getData(), "리소스팩 terrain_texture.json");
  const itemTextureJson = parseJson(resourcePack.getEntry("textures/item_texture.json").getData(), "리소스팩 item_texture.json");
  const itemTextureData = itemTextureJson.texture_data || {};
  for (const texture of expectedItemTextures) {
    if (!Object.prototype.hasOwnProperty.call(itemTextureData, texture)) {
      throw new Error("리소스팩 item_texture.json에 " + texture + " 아이콘 연결이 없습니다.");
    }
  }

  for (const id of expectedOreIds) {
    if (!Object.prototype.hasOwnProperty.call(rpBlocks, id)) {
      throw new Error("리소스팩 blocks.json에 " + id + " 항목이 없습니다.");
    }
  }
  if (!rpManifest.header || !rpManifest.header.uuid || !Array.isArray(rpManifest.header.version)) {
    throw new Error("리소스팩 manifest.json의 header UUID/version이 올바르지 않습니다.");
  }
  // Overlay the project-owned UI JSON files on top of the base resource pack.
  const customUiDir = path.join(root, "resource_pack", "ui");
  if (fs.existsSync(customUiDir)) resourcePack.addLocalFolder(customUiDir, "ui");
  return { resourcePack, rpManifest };
}
function verifyMcpack(filePath, requiredEntries) {
  const zip = new AdmZip(filePath);
  const names = new Set(zip.getEntries().map((entry) => entry.entryName.replace(/\\/g, "/")));
  for (const name of requiredEntries) {
    if (!names.has(name)) throw new Error(path.basename(filePath) + " 내부에 " + name + " 파일이 없습니다.");
  }
  return zip;
}

ensureFile(path.join(root, "manifest.json"));
ensureFile(path.join(root, "build.js"));
execFileSync(process.execPath, [path.join(root, "build.js")], { stdio: "inherit" });
ensureFile(path.join(root, "main.js"));

const { resourcePack, rpManifest } = buildResourcePack();
const behaviorManifest = parseJson(fs.readFileSync(path.join(root, "manifest.json")), "행동팩 manifest.json");
behaviorManifest.dependencies = behaviorManifest.dependencies || [];
const resourceDependency = { uuid: rpManifest.header.uuid, version: rpManifest.header.version };
const existingDependencyIndex = behaviorManifest.dependencies.findIndex((dependency) => dependency.uuid === resourceDependency.uuid);
if (existingDependencyIndex >= 0) behaviorManifest.dependencies[existingDependencyIndex] = resourceDependency;
else behaviorManifest.dependencies.push(resourceDependency);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const behaviorPack = new AdmZip();
behaviorPack.addFile("manifest.json", Buffer.from(JSON.stringify(behaviorManifest, null, 2) + "\n"));
behaviorPack.addLocalFile(path.join(root, "main.js"), "scripts");
addDirectory(behaviorPack, path.join(root, "blocks"), "blocks");
addDirectory(behaviorPack, path.join(root, "items"), "items");
addDirectory(behaviorPack, path.join(root, "structures", "rpg"), "structures/rpg");
addDirectory(behaviorPack, path.join(root, "loot_tables"), "loot_tables");
behaviorPack.writeZip(behaviorPackPath);

resourcePack.writeZip(resourcePackPath);
verifyMcpack(behaviorPackPath, [
  "manifest.json", "scripts/main.js",
  "blocks/abyss_crystal_ore.json", "blocks/ancient_ore.json", "blocks/demon_ore.json",
  "blocks/flame_stone_ore.json", "blocks/magic_crystal_ore.json", "blocks/sunstone_ore.json",
  "items/abyss_crystal.json", "items/ancient_metal.json", "items/demon_metal.json",
  "items/flame_stone.json", "items/geothermal_crystal.json", "items/ash_crystal.json",
  "items/magic_crystal.json", "items/sunstone.json",
  "structures/rpg/market_square.mcstructure",
  "structures/rpg/guildhall.mcstructure",
  "structures/rpg/corner_tavern.mcstructure",
  "structures/rpg/bakery.mcstructure",
  "structures/rpg/blacksmith_forge.mcstructure",
  "structures/rpg/greenhouse.mcstructure",
  "loot_tables/blocks/no_drop.json"
]);
verifyMcpack(resourcePackPath, ["manifest.json", "blocks.json", "textures/terrain_texture.json", "textures/item_texture.json", "ui/_ui_defs.json", "ui/server_form.json"]);

// A .mcaddon is a ZIP containing the two .mcpack archives.
const addon = new AdmZip();
addon.addLocalFile(behaviorPackPath);
addon.addLocalFile(resourcePackPath);
addon.writeZip(addonPath);

// Verify the add-on contains both complete .mcpack archives, then verify
// the behavior pack archive itself has main.js at its root.
const addonCheck = new AdmZip(addonPath);
const addonEntries = new Set(addonCheck.getEntries().map((entry) => entry.entryName.replace(/\\/g, "/")));
for (const required of [behaviorPackName, resourcePackName]) {
  if (!addonEntries.has(required)) {
    throw new Error(".mcaddon 내부에 " + required + " 파일이 없습니다.");
  }
}
const behaviorPackCheck = new AdmZip(addonCheck.getEntry(behaviorPackName).getData());
const behaviorEntries = new Set(behaviorPackCheck.getEntries().map((entry) => entry.entryName.replace(/\\/g, "/")));
for (const required of ["manifest.json", "scripts/main.js"]) {
  if (!behaviorEntries.has(required)) {
    throw new Error(behaviorPackName + " 내부에 루트 " + required + " 파일이 없습니다.");
  }
}
const packagedManifest = parseJson(behaviorPackCheck.getEntry("manifest.json").getData(), "패키징된 행동팩 manifest.json");
const scriptModule = (packagedManifest.modules || []).find((module) => module.type === "script");
if (!scriptModule || scriptModule.entry !== "scripts/main.js") {
  throw new Error("행동팩 manifest.json의 스크립트 진입점이 main.js와 일치하지 않습니다.");
}

console.log("설치 파일 생성 및 내부 구조 검사 완료:");
console.log(path.relative(root, behaviorPackPath));
console.log(path.relative(root, resourcePackPath));
console.log(path.relative(root, addonPath));
