// the notice that a newer version of the game was published, so the player knows to reload (the player decides when)
//  - GAME_BUILD ({ hash, date, title }) comes from version.js, written by .github/workflows/pages.yml only in the published
//    site: it is the build this page was loaded with. Opened from file:// (or from a local server) there is none, and
//    nothing here does anything: no check, no network.
//  - The published version.json (the same data, for the latest build) is fetched once the world is ready, every
//    VERSION_CHECK_MS and whenever the tab becomes visible again; if its hash differs, a card says so, once per new build.
//    It never reloads by itself: reloading loses the game.
//  - The version itself is shown only in the footer of the element map (hexaworld.html), not in the game.
//  - It only reads the network: never the world or the seeded random numbers.
const VERSION_CHECK_MS = 5 * 60 * 1000, VERSION_CARD_MS = 12000;
const loadedBuild = typeof GAME_BUILD === "object" && GAME_BUILD && GAME_BUILD.hash ? GAME_BUILD : null;
// production: the published site (served over http(s) with a GAME_BUILD). There the options (O) and population (P)
// popups are off (src/ui/input.js); opened from a file (even next to a stray version.js) everything is there, for testing.
const SERVED = /^https?:$/.test(location.protocol), PRODUCTION = !!loadedBuild && SERVED;
let newerBuild = null;                               // the hash of the newest build already announced

async function checkVersion() {
  if (document.hidden) return;
  let latest;
  try {
    const res = await fetch(`version.json?t=${Date.now()}`, { cache: "no-store" });   // the query string gets past the CDN
    if (!res.ok) return;
    latest = await res.json();
  } catch (e) { return; }                            // offline or not published: stay silent
  if (!latest || !latest.hash || latest.hash === loadedBuild.hash || latest.hash === newerBuild) return;
  newerBuild = latest.hash;
  notifyCard({ icon: "🔄", label: "New version available", title: "Reload the page to play it", ms: VERSION_CARD_MS });
}

function startVersionCheck() {                       // called once the world is ready (src/main.js)
  if (!PRODUCTION) return;
  checkVersion();                                    // a page served from a cache may already be old
  setInterval(checkVersion, VERSION_CHECK_MS);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkVersion(); });
}
