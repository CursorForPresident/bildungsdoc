#!/usr/bin/env node
/**
 * Snapshot CMS JSON before push/deploy and refuse silent overwrites of newer updatedAt stands.
 * Never prints secrets. Blob reads run only when BLOB_READ_WRITE_TOKEN is already in the environment.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_FILES = ["overrides.json", "faqs-extra.json", "overrides-prev.json", "overrides-draft.json"];
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupDir = path.join(ROOT, "backups", `pre-deploy-${stamp}`);
const dryRun = process.argv.includes("--dry-run");
const skipTag = process.argv.includes("--skip-tag");

function readJson(filePath) {
  try {
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function updatedAtOf(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  return typeof value.updatedAt === "string" ? value.updatedAt : "";
}

function sha256(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
}

async function readBlobJson(name) {
  const token = process.env.BLOB_READ_WRITE_TOKEN || "";
  if (!token) return { available: false, value: null, uploadedAt: "" };
  const { get, head } = await import("@vercel/blob");
  const pathname = `bildungsdoc/${name}`;
  try {
    const meta = await head(pathname, { token });
    const result = await get(pathname, { access: "public", token, useCache: false });
    if (!result?.stream) return { available: true, value: null, uploadedAt: meta?.uploadedAt ? new Date(meta.uploadedAt).toISOString() : "" };
    const raw = await new Response(result.stream).text();
    return {
      available: true,
      value: JSON.parse(raw),
      uploadedAt: meta?.uploadedAt ? new Date(meta.uploadedAt).toISOString() : "",
    };
  } catch {
    return { available: true, value: null, uploadedAt: "" };
  }
}

function compareStands(localName, localValue, remoteValue) {
  const localAt = updatedAtOf(localValue);
  const remoteAt = updatedAtOf(remoteValue);
  if (localAt && remoteAt && localAt < remoteAt) {
    return {
      name: localName,
      status: "local-older",
      message: `data/${localName} updatedAt ${localAt} is older than the live Blob stand ${remoteAt}. Do not copy data/ over Blob.`,
    };
  }
  if (localAt && remoteAt && localAt > remoteAt) {
    return {
      name: localName,
      status: "local-newer",
      message: `data/${localName} updatedAt ${localAt} is newer than Blob ${remoteAt}. Review before any import.`,
    };
  }
  return { name: localName, status: "aligned", localUpdatedAt: localAt, blobUpdatedAt: remoteAt };
}

async function main() {
  mkdirSync(path.join(backupDir, "data"), { recursive: true });
  const report = {
    createdAt: new Date().toISOString(),
    commit: git(["rev-parse", "HEAD"]),
    branch: git(["rev-parse", "--abbrev-ref", "HEAD"]),
    files: {},
    blobs: {},
    comparisons: [],
  };

  for (const name of DATA_FILES) {
    const localPath = path.join(ROOT, "data", name);
    if (!existsSync(localPath)) {
      report.files[name] = { present: false };
      continue;
    }
    const dest = path.join(backupDir, "data", name);
    cpSync(localPath, dest);
    const parsed = readJson(localPath);
    report.files[name] = {
      present: true,
      updatedAt: updatedAtOf(parsed),
      sha256: sha256(localPath),
    };
  }

  if (existsSync(path.join(ROOT, "Saves"))) {
    mkdirSync(path.join(backupDir, "Saves"), { recursive: true });
    cpSync(path.join(ROOT, "Saves"), path.join(backupDir, "Saves"), { recursive: true });
  }

  for (const name of ["overrides.json", "faqs-extra.json"]) {
    const remote = await readBlobJson(name);
    report.blobs[name] = {
      tokenPresent: remote.available,
      updatedAt: updatedAtOf(remote.value),
      uploadedAt: remote.uploadedAt,
    };
    if (remote.value) {
      writeFileSync(path.join(backupDir, `blob-${name}`), JSON.stringify(remote.value, null, 2));
    }
    const local = readJson(path.join(ROOT, "data", name));
    if (local && remote.value) {
      const comparison = compareStands(name, local, remote.value);
      report.comparisons.push(comparison);
      if (comparison.status === "local-older") {
        console.warn(comparison.message);
        if (process.argv.includes("--strict")) {
          throw new Error(`Refusing overwrite: ${comparison.message}`);
        }
      }
    }
  }

  writeFileSync(path.join(backupDir, "BACKUP.json"), JSON.stringify(report, null, 2));

  if (!dryRun && !skipTag) {
    const tag = `backup/pre-deploy-${stamp}`;
    try {
      git(["tag", "-a", tag, "-m", `CMS backup before deploy at ${report.createdAt}`]);
      report.tag = tag;
      writeFileSync(path.join(backupDir, "BACKUP.json"), JSON.stringify(report, null, 2));
    } catch (error) {
      report.tagError = error instanceof Error ? error.message : String(error);
      writeFileSync(path.join(backupDir, "BACKUP.json"), JSON.stringify(report, null, 2));
    }
  }

  console.log(`CMS backup written to ${path.relative(ROOT, backupDir)}`);
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.log("Blob token not in environment: compared local data only.");
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
