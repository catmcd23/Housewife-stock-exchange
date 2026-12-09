# HWSE · Housewife Stock Exchange

Every Housewife is a stock. Fans rate each Housewife from −5 (sell) to +5 (buy) after every episode, hit Submit, and the board shows live whose stock is rising or falling. Each city is its own exchange: New York (RHONY), Salt Lake City (RHOSLC) and Potomac (RHOP).

- Home page: https://catmcd23.github.io/snowflake-standings/
- Direct links: add `#rhony`, `#rhoslc` or `#rhop` to the end of the address.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole site |
| `config.js` | Your Firebase settings and admin user ID |
| `franchises.js` | The exchanges and their casts (edit this when a cast changes) |
| `firestore.rules` | Security rules, pasted into Firebase → Firestore → Rules |

## Episodes open automatically

`.github/workflows/episodes.yml` runs every 30 minutes. It checks TVmaze for episodes of each exchange's current season (set in `franchises.js`). When a new episode has finished airing, it freezes the open episode's closing prices and opens the new one. `status.json` records the last change.

- Needs the `FIREBASE_SERVICE_ACCOUNT` secret (Firebase → Project settings → Service accounts → Generate new private key; paste the file's contents into GitHub → Settings → Secrets and variables → Actions).
- To run it right away: GitHub → **Actions** → **Open new episodes automatically** → **Run workflow**.
- New season: change `season` (and the cast) in `franchises.js`. Episode 1 opens by itself when it starts airing.
- The admin buttons on each exchange page are a manual backup if TVmaze is ever late.

## Changing a cast or adding an exchange

1. Edit `franchises.js` on GitHub (pencil icon, then **Commit changes**). Each person is `["short-id", "Full Name"]`. Add `, 1` at the end for a Friend. Their stock symbol is the short-id in capitals.
2. To add a new exchange (e.g. RHOBH), add a block to `franchises.js` **and** add its id to the `isMarket` list in `firestore.rules`, then re-publish the rules in Firebase.

## Testing with friends, then resetting

Test votes are real votes. To wipe them: Firebase → Firestore → **Data** → open the `f` collection → click an exchange (e.g. `rhony`) → delete its `ballots` (and `results`, if you locked an episode). Leave the exchange document itself alone. Ballots and results are keyed by season and episode, e.g. `16012` = Season 16, Episode 12.
