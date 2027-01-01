const express = require("express");
const path = require("path");
const { normalizeLedger } = require("./normalize");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(express.static(path.join(__dirname, "client", "dist")));

async function retry(fn) {
  try {
    return await fn();
  } catch (e) {
    await new Promise((r) => setTimeout(r, 3000));
    return await fn();
  }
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
    timeout: 20000,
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
      }));
  });

 await section("ledger", () =>
  retry(() => kraken.fetchLedger())
);

  out.transactions = normalizeLedger(out.ledger);
  if (out.errors.ledger) out.errors.transactions = out.errors.ledger;

  res.set("Cache-Control", "no-store").json(out);
});

app.listen(PORT, () => console.log(`Running on port ${PORT}`));