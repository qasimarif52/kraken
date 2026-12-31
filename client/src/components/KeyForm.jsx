import { useState } from "react";

const inputStyle = "w-full rounded-md border border-slate-300 px-3 py-2";

export default function KeyForm({ loading, onSubmit, onClear }) {
  const [apiKey, setApiKey] = useState("");
  const [secret, setSecret] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(apiKey.trim(), secret.trim());
  }

  function handleClear() {
    setApiKey("");
    setSecret("");
    onClear();
  }

  return (
    <form onSubmit={handleSubmit} className="mb-4 grid gap-3 rounded-xl bg-white p-4 shadow sm:grid-cols-2">
      <label>
        API key
        <input type="password" required autoComplete="off" className={inputStyle}
          value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
      </label>
      <label>
        API secret
        <input type="password" required autoComplete="off" className={inputStyle}
          value={secret} onChange={(e) => setSecret(e.target.value)} />
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button disabled={loading} className="rounded-md bg-violet-900 px-4 py-2 text-white disabled:opacity-50">
          {loading ? "Loading..." : "Show my account"}
        </button>
        <button type="button" disabled={loading} onClick={handleClear} className="rounded-md border border-slate-300 px-4 py-2">
          Clear
        </button>
      </div>
    </form>
  );
}
