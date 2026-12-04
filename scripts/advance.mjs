// HWSE automatic episode schedule.
// Runs on GitHub Actions every 30 minutes. For each exchange in franchises.js it asks TVmaze
// which episodes of the current season have finished airing. When a newer episode has aired,
// it freezes the open episode's closing prices into results/ and opens the new episode.
import fs from "node:fs";
import vm from "node:vm";
import { advanceMarket } from "./market.mjs";

const OPEN_DELAY_MIN = Number(process.env.OPEN_DELAY_MINUTES || 0); // extra wait after an episode ends

function loadFranchises() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync("franchises.js", "utf8"), ctx);
  return ctx.window.SS_FRANCHISES || [];
}

async function airedEpisodes(f, now) {
  const res = await fetch(`https://api.tvmaze.com/shows/${f.tvmaze}/episodes`);
  if (!res.ok) throw new Error(`TVmaze answered ${res.status}`);
  const all = await res.json();
  return all
    .filter(e => e.season === f.season && Number.isInteger(e.number) && e.airstamp)
    .filter(e => Date.parse(e.airstamp) + ((e.runtime || 60) + OPEN_DELAY_MIN) * 60000 <= now)
    .map(e => e.number);
}

async function main() {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
    console.error("Missing the FIREBASE_SERVICE_ACCOUNT secret. Add it under GitHub repo Settings → Secrets and variables → Actions.");
    process.exit(1);
  }
  const { default: admin } = await import("firebase-admin");
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  const db = admin.firestore();

  const now = Date.now();
  const statusPath = "status.json";
  let status = {};
  try { status = JSON.parse(fs.readFileSync(statusPath, "utf8")); } catch {}
  status.markets = status.markets || {};
  let changed = false;

  for (const f of loadFranchises()) {
    if (!f.tvmaze) { console.log(`${f.short}: no tvmaze id, skipped`); continue; }
    try {
      const aired = await airedEpisodes(f, now);
      const result = await advanceMarket(db, f, aired);
      console.log(`${f.short}: ${result.note}`);
      if (result.opened) {
        status.markets[f.id] = { season: f.season, episode: result.opened, opened: new Date(now).toISOString() };
        changed = true;
      }
    } catch (err) {
      console.log(`${f.short}: skipped this run (${err.message})`);
    }
  }

  // Keep the repo active so GitHub never pauses the schedule (it pauses after 60 quiet days).
  const last = Date.parse(status.updated || 0);
  if (changed || !last || now - last > 25 * 86400000) {
    status.updated = new Date(now).toISOString();
    fs.writeFileSync(statusPath, JSON.stringify(status, null, 2) + "\n");
  }
}

main().catch(err => { console.error(err); process.exit(1); });
