import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { spawnSync } from "node:child_process";

const SCRIPT = path.join(process.cwd(), "scripts", "pre-deploy-backup.mjs");

describe("pre-deploy CMS backup guardrail", () => {
  it("writes a local snapshot before deploy", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "cms-backup-"));
    await mkdir(path.join(dir, "data"), { recursive: true });
    await mkdir(path.join(dir, "scripts"), { recursive: true });
    await writeFile(
      path.join(dir, "data", "overrides.json"),
      JSON.stringify({ updatedAt: "2026-12-23T10:52:05.446Z", texts: {}, images: {}, styles: {} }),
    );
    await writeFile(path.join(dir, "scripts", "pre-deploy-backup.mjs"), await readFile(SCRIPT));
    spawnSync("git", ["init"], { cwd: dir });
    spawnSync("git", ["config", "user.email", "backup@example.test"], { cwd: dir });
    spawnSync("git", ["config", "user.name", "Backup"], { cwd: dir });
    spawnSync("git", ["add", "."], { cwd: dir });
    spawnSync("git", ["commit", "-m", "seed"], { cwd: dir });

    const ok = spawnSync(process.execPath, ["scripts/pre-deploy-backup.mjs", "--dry-run", "--skip-tag"], {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, BLOB_READ_WRITE_TOKEN: "" },
    });
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /CMS backup written/);
    await rm(dir, { recursive: true, force: true });
  });
});
