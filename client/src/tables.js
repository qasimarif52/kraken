import { formatDate, formatFee, formatMoves } from "./utils/format.js";

export const TABLES = {
  balances: {
    title: "Balances",
    columns: ["Asset", "Total", "Available"],
    toRow: (b) => [b.ticker, b.total, b.available],
  },
  transactions: {
    title: "Transactions",
    columns: ["Date", "Movements", "Fees", "ID"],
    toRow: (t) => [formatDate(t.date), formatMoves(t.parts), formatMoves(t.fees), t.id],
  },
  ledger: {
    title: "Ledger",
    columns: ["Date", "Type", "Asset", "Direction", "Amount", "Fee", "Balance after"],
    toRow: (l) => [formatDate(l.timestamp), l.type, l.currency, l.direction, l.amount, formatFee(l.fee), l.after],
  },
};
