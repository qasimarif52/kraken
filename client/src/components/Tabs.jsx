import { TABLES } from "../tables.js";

export default function Tabs({ data, active, onChange }) {
  return (
    <nav className="mb-3 flex flex-wrap gap-2">
      {Object.entries(TABLES).map(([name, table]) => (
        <button key={name} onClick={() => onChange(name)} aria-pressed={name === active}
          className={`rounded-md px-3 py-2 ${name === active ? "bg-violet-800 text-white" : "bg-white"}`}>
          {table.title} ({data[name].length})
        </button>
      ))}
    </nav>
  );
}
