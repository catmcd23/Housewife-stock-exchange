// Shared logic: freeze the open episode and open the newest aired one.
// db is a Firestore instance (firebase-admin), f is one entry of franchises.js,
// aired is the list of episode numbers of f.season that have finished airing.

const num = v => (Number.isInteger(v) && v >= -5 && v <= 5 ? v : null);

export async function freeze(db, f, k) {
  const ref = db.doc(`f/${f.id}/results/${k}`);
  if ((await ref.get()).exists) return false; // already frozen (by hand or an earlier run)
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

export async function advanceMarket(db, f, aired) {
  const latest = aired.length ? Math.max(...aired) : null;
  const ref = db.doc(`f/${f.id}`);
  const snap = await ref.get();
  const v = snap.exists ? snap.data() : {};
  const openEp = Number.isInteger(v.ep) ? v.ep : null;
  const openSeason = Number.isInteger(v.season) ? v.season : (openEp ? f.season : null);
  const openK = openEp ? (Number.isInteger(v.k) ? v.k : openSeason * 1000 + openEp) : null;
  const sameSeason = openSeason === f.season;

  if (!latest) return { note: `nothing aired yet in season ${f.season}` };
  if (sameSeason && openEp && latest <= openEp) return { note: `Episode ${openEp} still open` };

  let froze = false;
  if (openK) froze = await freeze(db, f, openK);
  const k = f.season * 1000 + latest;
  await ref.set({ season: f.season, ep: latest, k });
  return {
    opened: latest,
    note: `${openK ? `closed ${sameSeason ? "Episode " + openEp : "last season"}${froze ? " (prices frozen)" : ""}, ` : ""}opened Episode ${latest}`
  };
}
