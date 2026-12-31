import { useState } from "react";
import { TABLES } from "../tables.js";

export default function AccountTable({ name, data }) {
  const [search, setSearch] = useState("");
  const { columns, toRow } = TABLES[name];

  const rows = data[name]
    .map((item) => toRow(item).map((value) => value ?? ""))
    .filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase()));

  // Transactions are built from the ledger, so they share its limit
  const source = name === "transactions" ? "ledger" : name;

  return (
    <section className="rounded-xl bg-white p-4 shadow">
      <div className="mb-3 flex gap-2">
        <input placeholder="Search..." value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2" />
      </div>

      {data.errors[name] && <p className="text-red-900">Kraken could not load this</p>}
      {data.more.includes(source) && <p>Showing the latest 500 records only.</p>}
      {!data.errors[name] && rows.length === 0 && <p>No records found.</p>}

      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm tabular-nums">
          <thead>
            <tr>{columns.map((c) => <th key={c} className="border-b p-2">{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="even:bg-slate-50">
                {row.map((value, j) => <td key={j} className="border-b border-slate-200 p-2">{value}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
