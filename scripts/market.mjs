// Shared logic for the automatic episode schedule.
// db: Firestore (firebase-admin). f: one entry of franchises.js.
// episodes: TVmaze episodes of f.season as [{number, airstamp, runtime}]. now: ms.
// Voting window: opens when an episode finishes airing, closes 11:59 PM Eastern
// the night before the next episode airs.

const num = v => (Number.isInteger(v) && v >= -5 && v <= 5 ? v : null);
const TZ = "America/New_York";

function etParts(ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(new Date(ms)).map(x => [x.type, +x.value]));
  return p;
}
// Eastern wall-clock time -> UTC ms
export function etToUtc(y, mo, d, h, mi, s) {
  const guess = Date.UTC(y, mo - 1, d, h, mi, s);
  const p = etParts(guess);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return guess + (guess - asUtc);
}
// 11:59:59 PM Eastern on the day before the given air time
export function closeBefore(airMs) {
  const p = etParts(airMs);
  const prev = new Date(Date.UTC(p.year, p.month - 1, p.day - 1));
  return etToUtc(prev.getUTCFullYear(), prev.getUTCMonth() + 1, prev.getUTCDate(), 23, 59, 59);
}

export async function freeze(db, f, k) {
  const ref = db.doc(`f/${f.id}/results/${k}`);
  if ((await ref.get()).exists) return false;
  const ids = new Set(f.cast.map(c => c[0]));
  const sums = {}, counts = {};
  let fans = 0;
  const snap = await db.collection(`f/${f.id}/ballots`).get();
  for (const d of snap.docs) {
    const v = d.data() || {};
    const bk = Number.isInteger(v.k) ? v.k : (Number.isInteger(v.ep) ? Math.floor(k / 1000) * 1000 + v.ep : null);
    if (bk !== k || v.submitted !== true || !v.s || typeof v.s !== "object") continue;
    let any = false;
    for (const [id, raw] of Object.entries(v.s)) {
      const val = num(raw);
      if (!ids.has(id) || val == null) continue;
      sums[id] = (sums[id] || 0) + val; counts[id] = (counts[id] || 0) + 1; any = true;
    }
    if (any) fans++;
  }
  const avg = {}, n = {};
  for (const id of Object.keys(sums)) { avg[id] = Math.round((sums[id] / counts[id]) * 100) / 100; n[id] = counts[id]; }
  await ref.set({ avg, n, fans, season: Math.floor(k / 1000), ep: k % 1000, frozenAt: new Date().toISOString() });
  return true;
}

export async function advanceMarket(db, f, episodes, now = Date.now(), delayMin = 0) {
  const eps = episodes.filter(e => Number.isInteger(e.number) && e.airstamp);
  const ended = e => Date.parse(e.airstamp) + ((e.runtime || 60) + delayMin) * 60000 <= now;
  const aired = eps.filter(ended).map(e => e.number);
  const latest = aired.length ? Math.max(...aired) : null;
  const closesFor = ep => { const nx = eps.find(e => e.number === ep + 1); return nx ? closeBefore(Date.parse(nx.airstamp)) : null; };

  const ref = db.doc(`f/${f.id}`);
  const snap = await ref.get();
  const v = snap.exists ? snap.data() : {};
  const openEp = Number.isInteger(v.ep) ? v.ep : null;
  const openSeason = Number.isInteger(v.season) ? v.season : (openEp ? f.season : null);
  const openK = openEp ? (Number.isInteger(v.k) ? v.k : openSeason * 1000 + openEp) : null;
  const sameSeason = openSeason === f.season;

  // A newer episode has finished airing: close the old one (if still open) and open the new one.
  if (latest && !(sameSeason && openEp && latest <= openEp)) {
    let froze = false;
    if (openK) froze = await freeze(db, f, openK);
    const k = f.season * 1000 + latest, closes = closesFor(latest);
    await ref.set({ season: f.season, ep: latest, k, ...(closes ? { closes } : {}) });
    return { opened: latest, note: `${openK ? `closed ${sameSeason ? "Episode " + openEp : "last season"}${froze ? " (prices frozen)" : ""}, ` : ""}opened Episode ${latest}${closes ? ", voting closes " + new Date(closes).toISOString() : ""}` };
  }
  if (!openEp || !sameSeason) return { note: latest ? "waiting" : `nothing aired yet in season ${f.season}` };

  // Same episode still current: learn its closing time once the next episode is scheduled.
  const closes = Number.isFinite(v.closes) ? v.closes : closesFor(openEp);
  if (closes && !Number.isFinite(v.closes)) await ref.set({ ...v, closes });
  if (closes && now >= closes && !v.frozen) {
    const froze = await freeze(db, f, openK);
    await ref.set({ ...v, closes, frozen: true });
    return { closed: openEp, note: `voting for Episode ${openEp} closed${froze ? " (prices frozen)" : ""}` };
  }
  return { note: `Episode ${openEp} open${closes ? " until " + new Date(closes).toISOString() : " (closing time set once the next episode is scheduled)"}${v.frozen ? " (already closed)" : ""}` };
}
