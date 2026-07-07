export default function TrafficLegend() {
  return (
    <div className="soft-section p-3 text-xs">
      <h4 className="mb-2 text-sm font-semibold text-slate-800">Traffic Legend</h4>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-lime-400" />
          <span className="text-slate-600">Low</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="text-slate-600">Medium</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          <span className="text-slate-600">High</span>
        </div>
      </div>
    </div>
  );
}
