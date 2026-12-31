import { useState } from "react";
import KeyForm from "./components/KeyForm.jsx";
import Tabs from "./components/Tabs.jsx";
import AccountTable from "./components/AccountTable.jsx";

// Fetch account data from the backend
async function fetchAccount(apiKey, secret) {
  const response = await fetch("/api/account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey, secret }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Is the backend server running?");
  return body;
}

export default function App() {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("balances");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadAccount(apiKey, secret) {
    setLoading(true);
    setError("");
    setData(null);
    try {
      setData(await fetchAccount(apiKey, secret));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function clearData() {
    setData(null);
    setError("");
  }

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-8">
      <h1 className="mb-4 text-2xl font-bold">Kraken</h1>
      <KeyForm loading={loading} onSubmit={loadAccount} onClear={clearData} />

      {loading && <p role="status">Loading please wait ...</p>}
      {error && <p role="alert" className="text-red-700">Could not load: {error}</p>}

      {data && (
        <>
          <Tabs data={data} active={activeTab} onChange={setActiveTab} />
          {/* key resets the search box when the tab changes */}
          <AccountTable key={activeTab} name={activeTab} data={data} />
        </>
      )}
    </main>
  );
}