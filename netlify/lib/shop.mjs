// Loads the shop settings (krynt-site/js/config.js) so the bot and the website
// always use the same prices, stock, delivery charges and payment numbers.
import vm from "node:vm";

let cache = { at: 0, shop: null };
const TTL = 60 * 1000; // re-read settings at most once a minute

export function parseConfig(source) {
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { timeout: 500 });
  if (!sandbox.window.KRYNT) throw new Error("config.js did not define window.KRYNT");
  return sandbox.window.KRYNT;
}

/** Fetch config.js from the live site (falls back to SITE_URL / thekrynt.me). */
export async function loadShop(siteUrl) {
  if (cache.shop && Date.now() - cache.at < TTL) return cache.shop;
  const base = (siteUrl || process.env.URL || process.env.SITE_URL || "https://www.thekrynt.me").replace(/\/$/, "");
  const res = await fetch(base + "/js/config.js", { headers: { "cache-control": "no-cache" } });
  if (!res.ok) throw new Error("Could not load config.js: HTTP " + res.status);
  const shop = parseConfig(await res.text());
  cache = { at: Date.now(), shop };
  return shop;
}

export const money = (shop, n) => shop.currency + Number(n).toLocaleString("en-IN");
