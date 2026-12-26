"use strict";

const fs = require("node:fs");
const path = require("node:path");
const AdmZip = require("adm-zip");
const { execFileSync } = require("node:child_process");

const root = __dirname;
const dist = path.join(root, "dist");
const packName = "직업 생존 RPG.mcpack";
const addonName = "직업 생존 RPG.mcaddon";
const packPath = path.join(dist, packName);
const addonPath = path.join(dist, addonName);

function ensureFile(file) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    throw new Error(`필수 파일을 찾을 수 없습니다: ${path.relative(root, file)}`);
  }
}

ensureFile(path.join(root, "manifest.json"));
execFileSync(process.execPath, [path.join(root, "build.js")], { stdio: "inherit" });
ensureFile(path.join(root, "main.js"));

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// A .mcpack is a ZIP whose root contains manifest.json and main.js.
const pack = new AdmZip();
pack.addLocalFile(path.join(root, "manifest.json"));
pack.addLocalFile(path.join(root, "main.js"));
pack.writeZip(packPath);

// A .mcaddon is a ZIP containing installable .mcpack files.
const addon = new AdmZip();
addon.addLocalFile(packPath);
addon.writeZip(addonPath);

console.log("설치 파일 생성 완료:");
console.log(path.relative(root, packPath));
console.log(path.relative(root, addonPath));
