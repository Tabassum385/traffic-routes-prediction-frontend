export default function MetricCard({ label, value, accent = "text-cyan-300" }) {
  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-900/80 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-2 text-xl font-semibold ${accent}`}>{value}</p>
    </div>
  );
}

