# HWSE · Housewife Stock Exchange

Every wife is a stock. Fans rate each wife from −5 (sell) to +5 (buy) after every episode, hit Submit, and the board shows live whose stock is rising or falling. Each city is its own exchange: New York (RHONY), Salt Lake City (RHOSLC) and Potomac (RHOP).

- Home page: https://catmcd23.github.io/snowflake-standings/
- Direct links: add `#rhony`, `#rhoslc` or `#rhop` to the end of the address.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole site |
| `config.js` | Your Firebase settings and admin user ID |
| `franchises.js` | The exchanges and their casts (edit this when a cast changes) |
| `firestore.rules` | Security rules, pasted into Firebase → Firestore → Rules |

## Each week, per exchange

1. Open that exchange's page while signed in.
2. The first time each season, enter the latest aired episode and tap **Open voting**.
3. After every new episode, tap **New episode aired: lock Episode X, open Episode X+1**, then tap again. That freezes last week's closing prices (they drive RISING / FALLING) and opens the new episode.

Only your account sees these buttons, and the rules only accept these changes from your account.

## Changing a cast or adding an exchange

1. Edit `franchises.js` on GitHub (pencil icon, then **Commit changes**). Each person is `["short-id", "Full Name"]`. Add `, 1` at the end for a Friend. Their stock symbol is the short-id in capitals.
2. To add a new exchange (e.g. RHOBH), add a block to `franchises.js` **and** add its id to the `isMarket` list in `firestore.rules`, then re-publish the rules in Firebase.

## Testing with friends, then resetting

Test votes are real votes. To wipe them: Firebase → Firestore → **Data** → open the `f` collection → click an exchange (e.g. `rhony`) → delete its `ballots` (and `results`, if you locked an episode). Leave the exchange document itself alone.
