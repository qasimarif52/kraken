const express = require("express");
const path = require("path");
const { normalizeLedger } = require("./normalize");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "client", "dist")));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function retry(fn) {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= 3 || !/rate limit|timed out|timeout/i.test(e.message)) throw e;
      await sleep(6000);
    }
  }
}

// Kraken returns 50 records per page; stop after 10 pages (500 records)
async function allPages(fetchPage) {
  const rows = [];
  for (let page = 0; page < 10; page++) {
    const batch = await retry(() => fetchPage({ ofs: page * 50 }));
    rows.push(...batch);
    if (batch.length < 50) return { rows, more: false };
  }
  return { rows, more: true };
}

app.post("/api/account", async (req, res) => {
  const { apiKey, secret } = req.body || {};
  if (!apiKey || !secret) {
    return res.status(400).json({ error: "Enter both the API key and secret." });
  }
 const { default: ccxt } = await import("ccxt");
  let last = 0;
  const kraken = new ccxt.kraken({
    apiKey,
    secret,
    timeout: 30000,
    nonce: () => (last = Math.max(last + 1, Date.now() * 4000)),
  });

  const out = { errors: {}, more: [] };

  async function section(name, job) {
    try {
      out[name] = await job();
    } catch (e) {
      out[name] = [];
      out.errors[name] = e.message;
    }
  }

  await section("balances", async () => {
    const b = await retry(() => kraken.fetchBalance());
    return Object.keys(b.total)
      .filter((t) => b.total[t] > 0)
      .map((t) => ({
        ticker: t,
        total: b.total[t],
        available: b.free[t] ?? null,
        locked: b.used[t] ?? null,
      }));
  });

  await section("ledger", async () => {
    const { rows, more } = await allPages((p) =>
      kraken.fetchLedger(undefined, undefined, undefined, p)
    );
    if (more) out.more.push("ledger");
    return rows;
  });

  out.transactions = normalizeLedger(out.ledger);
  if (out.errors.ledger) out.errors.transactions = out.errors.ledger;

  res.set("Cache-Control", "no-store").json(out);
});

app.listen(PORT, "0.0.0.0", () => console.log(`Running on port ${PORT}`));