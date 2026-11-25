#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const lock = JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8"));

const MIN_NODE = [22, 12, 0];
const EXPECTED_ELECTRON = "44.2.0";

function tuple(version) {
  return String(version || "")
    .replace(/^v/, "")
    .split(".")
    .slice(0, 3)
    .map((value) => Number.parseInt(value, 10) || 0);
}

function gte(actual, minimum) {
  for (let i = 0; i < 3; i += 1) {
    if (actual[i] > minimum[i]) return true;
    if (actual[i] < minimum[i]) return false;
  }
  return true;
}

const actualNode = tuple(process.versions.node);
const electronTarget = pkg.devDependencies && pkg.devDependencies.electron;
const lockElectron = lock.packages && lock.packages["node_modules/electron"];
const rootLock = lock.packages && lock.packages[""];

const errors = [];
const warnings = [];

if (!gte(actualNode, MIN_NODE)) {
  errors.push(`Node ${process.versions.node} is too old. Electron 44 requires Node >= 22.12.0 for its npm tooling.`);
}
if (electronTarget !== EXPECTED_ELECTRON) {
  errors.push(`package.json Electron target must be ${EXPECTED_ELECTRON}; found ${electronTarget || "missing"}.`);
}
if (!lockElectron || lockElectron.version !== EXPECTED_ELECTRON) {
  errors.push(`package-lock Electron entry must be ${EXPECTED_ELECTRON}.`);
}
if (!rootLock || rootLock.version !== pkg.version || lock.version !== pkg.version) {
  errors.push("package.json and package-lock project versions are not synchronized.");
}
if (process.platform === "win32" && process.arch === "ia32") {
  errors.push("Electron 44 no longer ships Windows ia32 binaries. Use Windows x64 or arm64.");
}
if (process.platform === "linux" && process.arch === "arm") {
  errors.push("Electron 44 no longer ships Linux armv7l binaries.");
}
if (!pkg.scripts || pkg.scripts["electron:install"] !== "install-electron") {
  errors.push("The explicit Electron 42+ on-demand binary install command is missing.");
}
if (process.platform !== "win32") {
  warnings.push("Rush ID Maker production acceptance remains Windows-targeted; this preflight is only structural on non-Windows hosts.");
}

const result = {
  ok: errors.length === 0,
  projectVersion: pkg.version,
  node: process.versions.node,
  platform: process.platform,
  arch: process.arch,
  electronTarget,
  electronLocked: lockElectron && lockElectron.version,
  minNode: MIN_NODE.join("."),
  errors,
  warnings
};

if (process.argv.includes("--json")) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else {
  console.log(`Rush ID Maker runtime compatibility preflight — v${pkg.version}`);
  console.log(`Node: ${process.versions.node} | Platform: ${process.platform}/${process.arch}`);
  console.log(`Electron target: ${electronTarget} | lock: ${lockElectron ? lockElectron.version : "missing"}`);
  for (const warning of warnings) console.log(`WARN: ${warning}`);
  if (errors.length === 0) console.log("PASS: Electron 44 toolchain compatibility preflight");
  for (const error of errors) console.error(`ERROR: ${error}`);
}

process.exitCode = errors.length === 0 ? 0 : 1;
