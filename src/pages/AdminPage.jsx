import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CircleGauge,
  Database,
  LayoutGrid,
  MapPinned,
  RadioTower,
  Route,
  Settings,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import UserMenu from "../components/UserMenu";
import { useAuth } from "../context/AuthContext";
import {
  getActiveAlerts,
  getDashboardReferenceData,
  getModelMetrics,
  getRecentRouteQueries,
  getSampleTrafficData,
} from "../services/api";

const railItems = [
  { icon: LayoutGrid, label: "Home", to: "/" },
  { icon: MapPinned, label: "Map", to: "/map" },
  { icon: BarChart3, label: "Dashboard", to: "/admin", active: true },
  { icon: Settings, label: "Settings", to: "/settings" },
];

const severityClass = {
  critical: "bg-rose-100 text-rose-700 border-rose-200",
  high: "bg-amber-100 text-amber-700 border-amber-200",
  medium: "bg-sky-100 text-sky-700 border-sky-200",
};

function formatBdTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function severityText(severity) {
  if (severity === "critical") return "Critical alert";
  if (severity === "high") return "High alert";
  return "Medium alert";
}

const fallbackBdLocations = [
  { name: "Gulshan 1, Dhaka", lat: 23.7806, lng: 90.4193 },
  { name: "Motijheel, Dhaka", lat: 23.7330, lng: 90.4172 },
  { name: "Uttara, Dhaka", lat: 23.8759, lng: 90.3795 },
  { name: "Dhanmondi 32, Dhaka", lat: 23.7516, lng: 90.3776 },
  { name: "Shahbagh, Dhaka", lat: 23.7383, lng: 90.3956 },
  { name: "Chattogram City Gate", lat: 22.3676, lng: 91.7827 },
  { name: "Sylhet Zindabazar", lat: 24.8949, lng: 91.8687 },
  { name: "Cumilla Kandirpar", lat: 23.4619, lng: 91.1850 },
  { name: "Rajshahi Shaheb Bazar", lat: 24.3745, lng: 88.6042 },
];

const fallbackAlertCorridors = [
  { from: fallbackBdLocations[0], to: fallbackBdLocations[1], corridor: "Gulshan 1 to Motijheel" },
  { from: fallbackBdLocations[2], to: fallbackBdLocations[4], corridor: "Uttara to Shahbagh" },
  { from: fallbackBdLocations[3], to: fallbackBdLocations[0], corridor: "Dhanmondi 32 to Gulshan 1" },
  { from: fallbackBdLocations[7], to: fallbackBdLocations[1], corridor: "Cumilla Kandirpar to Motijheel" },
  { from: fallbackBdLocations[5], to: fallbackBdLocations[7], corridor: "Chattogram City Gate to Cumilla" },
];

function distance(a, b) {
  return Math.hypot(a.lat - b.lat, a.lng - b.lng);
}

function namedLocationForPoint(point, locations, fallback = "Bangladesh route point") {
  if (!point || !Number.isFinite(Number(point.lat)) || !Number.isFinite(Number(point.lng))) {
    return fallback;
  }
  const referenceLocations = locations?.length ? locations : fallbackBdLocations;
  const nearest = referenceLocations.reduce((best, item) => {
    const score = distance(point, item);
    return score < best.score ? { item, score } : best;
  }, { item: fallbackBdLocations[0], score: Number.POSITIVE_INFINITY });
  return nearest.item.name;
}

function mapUrlForRoute(source, destination, sourceName, destinationName) {
  const params = new URLSearchParams({
    sourceLat: String(source.lat),
    sourceLng: String(source.lng),
    destinationLat: String(destination.lat),
    destinationLng: String(destination.lng),
    sourceName,
    destinationName,
  });
  return `/map?${params.toString()}`;
}

function corridorForAlert(alert, index, corridors) {
  const referenceCorridors = corridors?.length ? corridors : fallbackAlertCorridors;
  const corridor = referenceCorridors[index % referenceCorridors.length];
  return {
    ...corridor,
    mapUrl: mapUrlForRoute(corridor.from, corridor.to, corridor.from.name, corridor.to.name),
  };
}

function Sidebar() {
  const { isAdmin } = useAuth();

  return (
    <aside className="hidden w-[92px] shrink-0 flex-col items-center border-r border-[#d9edf5] bg-white/72 py-7 lg:flex">
      <Link to="/" className="mb-20 grid h-12 w-12 place-items-center">
        <img src="/favicon.svg" alt="Traffic Maps" className="h-12 w-12 drop-shadow-[0_16px_22px_rgba(14,165,233,0.18)]" />
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-7">
        {railItems.filter((item) => item.label !== "Dashboard" || isAdmin).map(({ icon: Icon, label, to, active }) => (
          <Link
            key={label}
            to={to}
            aria-label={label}
            title={label}
            className={`relative grid h-10 w-10 place-items-center rounded-lg transition ${
              active ? "text-[#0ea5e9]" : "text-[#9aaeb8] hover:bg-[#ecf9fd] hover:text-[#10b981]"
            }`}
          >
            {active && <span className="absolute -left-[27px] h-11 w-1 rounded-r bg-[#0ea5e9]" />}
            <Icon size={22} strokeWidth={2.1} />
          </Link>
        ))}
      </nav>

      <div className="flex flex-col items-center gap-7">
        <Link
          to="/notifications"
          aria-label="Notifications"
          title="Notifications"
          className="relative grid h-10 w-10 place-items-center rounded-lg text-[#9aaeb8] hover:bg-[#ecf9fd] hover:text-[#0ea5e9]"
        >
          <Bell size={22} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#f43f5e]" />
        </Link>
        <UserMenu />
      </div>
    </aside>
  );
}

function StatCard({ icon: Icon, label, value, detail, tone = "sky" }) {
  const tones = {
    sky: "bg-[#0ea5e9] shadow-[0_18px_35px_-22px_rgba(14,165,233,0.9)]",
    green: "bg-[#10b981] shadow-[0_18px_35px_-22px_rgba(16,185,129,0.9)]",
    amber: "bg-[#f59e0b] shadow-[0_18px_35px_-22px_rgba(245,158,11,0.9)]",
    rose: "bg-[#f43f5e] shadow-[0_18px_35px_-22px_rgba(244,63,94,0.9)]",
  };

  return (
    <div className="rounded-lg border border-[#d9edf5] bg-white/86 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#63818f]">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-[#123247]">{value}</p>
          {detail && <p className="mt-1 text-sm text-[#7b929d]">{detail}</p>}
        </div>
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg text-white ${tones[tone]}`}>
          <Icon size={22} />
        </span>
      </div>
    </div>
  );
}

function buildLinePath(values, width = 360, height = 170, padding = 26) {
  if (!values.length) return { line: "", area: "", points: [] };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = values.length > 1 ? (width - padding * 2) / (values.length - 1) : 0;
  const points = values.map((value, index) => {
    const x = padding + index * step;
    const y = height - padding - ((value - min) / span) * (height - padding * 2);
    return [x, y];
  });
  const line = points.map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L ${points[points.length - 1][0].toFixed(1)} ${height - padding} L ${points[0][0].toFixed(1)} ${height - padding} Z`;
  return { line, area, points };
}

function SmoothLineChart({ records }) {
  const sourceRows = records.slice(0, 18);
  const values = sourceRows.map((row) => Number(row.predicted_speed || 0)).filter(Boolean);
  const fallback = [28, 31, 29, 24, 21, 26, 30, 27, 22, 19, 23, 25];
  const chartValues = values.length > 2 ? values : fallback;
  const xLabels = values.length > 2 ? sourceRows.map((row) => `H${row.hour}`) : chartValues.map((_, index) => `T${index + 1}`);
  const minSpeed = Math.min(...chartValues);
  const maxSpeed = Math.max(...chartValues);
  const midSpeed = (minSpeed + maxSpeed) / 2;
  const { line, area, points } = buildLinePath(chartValues, 520, 220, 58);
  const latest = chartValues[chartValues.length - 1];
  const peak = maxSpeed;

  return (
    <div className="rounded-lg border border-[#d9edf5] bg-white/88 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#63818f]">Prediction Trend</p>
          <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Traffic speed curve</h2>
        </div>
        <div className="text-right">
          <p className="text-sm text-[#7b929d]">Latest</p>
          <p className="text-2xl font-semibold text-[#0ea5e9]">{latest.toFixed(1)}</p>
        </div>
      </div>

      <svg className="mt-2 h-[320px] w-full overflow-visible" viewBox="0 0 520 230" role="img" aria-label="Predicted speed line chart">
        <defs>
          <linearGradient id="speedFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.03" />
          </linearGradient>
          <linearGradient id="speedStroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="54%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#7561f2" />
          </linearGradient>
        </defs>
        {[
          [44, maxSpeed],
          [110, midSpeed],
          [176, minSpeed],
        ].map(([y, value]) => (
          <g key={y}>
            <line x1="70" x2="492" y1={y} y2={y} stroke="#d9edf5" strokeDasharray="4 5" />
            <text x="34" y={y + 4} fill="#7b929d" fontSize="10" fontWeight="600">
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {points.map(([x], index) => (
          <line key={index} x1={x} x2={x} y1="28" y2="184" stroke="#edf7fb" strokeWidth="1" />
        ))}
        <path d={area} fill="url(#speedFill)" />
        <path d={line} fill="none" stroke="url(#speedStroke)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.map(([x, y], index) => (
          index % 4 === 0 ? <circle key={index} cx={x} cy={y} r="3.5" fill="#fff" stroke="#0ea5e9" strokeWidth="2" /> : null
        ))}
        <circle cx={points[points.length - 1][0]} cy={points[points.length - 1][1]} r="6" fill="#fff" stroke="#7561f2" strokeWidth="3" />
        <text
          x="-135"
          y="10"
          fill="#63818f"
          fontSize="11"
          fontWeight="700"
          transform="rotate(-90)"
        >
          Speed (km/h)
        </text>
        <text x="416" y="216" fill="#63818f" fontSize="10" fontWeight="700">
          Hour / sample
        </text>
        {points.map(([x], index) =>
          index % 4 === 0 || index === points.length - 1 ? (
            <text key={`label-${index}`} x={x} y="206" textAnchor="middle" fill="#7b929d" fontSize="9" fontWeight="600">
              {xLabels[index]}
            </text>
          ) : null
        )}
      </svg>

      <div className="mt-4 grid gap-3 border-t border-[#d9edf5] pt-5 text-center sm:grid-cols-3 sm:place-items-center">
        <div className="w-full">
          <p className="text-xs text-[#7b929d]">Peak speed</p>
          <p className="text-lg font-semibold text-[#10b981]">{peak.toFixed(1)} km/h</p>
        </div>
        <div className="w-full">
          <p className="text-xs text-[#7b929d]">Samples</p>
          <p className="text-lg font-semibold text-[#123247]">{chartValues.length}</p>
        </div>
        <div className="w-full">
          <p className="text-xs text-[#7b929d]">Status</p>
          <p className="text-lg font-semibold text-[#0ea5e9]">Stable</p>
        </div>
      </div>
    </div>
  );
}

function MiniWaveCard({ metrics }) {
  const values = [
    Number(metrics?.mae || 1.1) * 20,
    Number(metrics?.rmse || 1.4) * 18,
    Number(metrics?.r2_score || 0.9) * 42,
    Number(metrics?.mae || 1.1) * 16,
    Number(metrics?.rmse || 1.4) * 22,
    Number(metrics?.r2_score || 0.9) * 48,
  ];
  const { line, area } = buildLinePath(values, 260, 120, 12);

  return (
    <div className="rounded-lg border border-[#d9edf5] bg-white/88 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
      <p className="text-sm font-medium text-[#63818f]">Model Quality</p>
      <div className="mt-1 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#123247]">Learning signal</h2>
          <p className="mt-2 text-4xl font-semibold text-[#123247]">{metrics?.r2_score ?? "--"}</p>
          <p className="mt-1 text-sm font-semibold text-[#10b981]">+2.5% fit quality</p>
        </div>
        <svg className="h-28 w-44" viewBox="0 0 260 120" aria-hidden="true">
          <defs>
            <linearGradient id="miniFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#miniFill)" />
          <path d={line} fill="none" stroke="#10b981" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

function RouteActivityChart({ queries }) {
  const values = queries.slice(0, 8).map((query) => Number(query.eta_minutes || 0)).filter(Boolean);
  const chartValues = values.length ? values : [22, 34, 28, 46, 39, 31, 43, 36];
  const max = Math.max(...chartValues, 1);

  return (
    <div className="rounded-lg border border-[#d9edf5] bg-white/88 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
      <p className="text-sm font-medium text-[#63818f]">Route Activity</p>
      <h2 className="mt-1 text-2xl font-semibold text-[#123247]">ETA distribution</h2>
      <div className="mt-5 grid grid-cols-[22px_34px_minmax(0,1fr)] gap-1 pb-7">
        <div className="relative h-[180px]">
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-[11px] font-bold text-[#63818f]">
            ETA minutes
          </span>
        </div>
        <div className="flex h-[180px] flex-col justify-between pb-7 text-right text-[10px] font-semibold text-[#7b929d]">
          <span>{Math.ceil(max)}m</span>
          <span>{Math.ceil(max / 2)}m</span>
          <span>0m</span>
        </div>
        <div className="relative flex h-[180px] items-end gap-3 border-b border-[#d9edf5] px-2">
          <span className="absolute bottom-[-38px] right-1 text-[11px] font-bold text-[#63818f]">
            Route query
          </span>
          <div className="pointer-events-none absolute inset-x-2 top-0 border-t border-dashed border-[#d9edf5]" />
          <div className="pointer-events-none absolute inset-x-2 top-1/2 border-t border-dashed border-[#d9edf5]" />
        {chartValues.map((value, index) => {
          const height = Math.max(18, (value / max) * 150);
          const colors = ["#0ea5e9", "#10b981", "#7561f2", "#ff5b8a", "#ffbd59"];
          return (
            <div key={`${value}-${index}`} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full rounded-t-lg shadow-[0_16px_28px_-22px_rgba(14,165,233,0.9)]"
                style={{
                  height,
                  background: `linear-gradient(180deg, ${colors[index % colors.length]}, rgba(255,255,255,0.24))`,
                }}
              />
              <span className="text-[10px] font-medium text-[#7b929d]">R{index + 1}</span>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [metrics, setMetrics] = useState(null);
  const [records, setRecords] = useState([]);
  const [queries, setQueries] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [locations, setLocations] = useState([]);
  const [corridors, setCorridors] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        const [m, r, q, a, ref] = await Promise.all([
          getModelMetrics(),
          getSampleTrafficData(),
          getRecentRouteQueries(),
          getActiveAlerts(),
          getDashboardReferenceData(),
        ]);
        setMetrics(m);
        setRecords(r.records || []);
        setQueries(q.records || []);
        setAlerts(a.records || []);
        setLocations(ref.locations || []);
        setCorridors(ref.corridors || []);
      } catch (err) {
        setError(err?.message || "Unable to load admin data.");
      }
    };
    run();
  }, []);

  const avgSpeed = useMemo(() => {
    if (!records.length) return "--";
    const total = records.reduce((sum, row) => sum + Number(row.predicted_speed || 0), 0);
    return (total / records.length).toFixed(1);
  }, [records]);

  const latestQuery = queries[0];
  const latestSourceName = latestQuery ? namedLocationForPoint(latestQuery.source, locations, "Dhaka") : "";
  const latestDestinationName = latestQuery ? namedLocationForPoint(latestQuery.destination, locations, "Bangladesh") : "";

  return (
    <main className="h-screen overflow-hidden bg-[#d8eef7] text-[#123247]">
      <section className="relative flex h-screen w-screen overflow-hidden bg-[#f6fbfe]">
        <Sidebar />

        <div className="relative flex-1 overflow-hidden">
          <div className="admin-glow" aria-hidden="true" />
          <div className="relative z-10 h-full overflow-y-auto px-5 py-6 sm:px-8 lg:px-12">
            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <Link to="/" className="mb-6 inline-flex lg:hidden">
                  <img src="/traffic-maps-logo.svg" alt="Traffic Maps" className="h-10 w-auto max-w-[190px]" />
                </Link>
                <p className="flex items-center gap-2 text-sm font-semibold text-[#0ea5e9]">
                  <RadioTower size={16} /> Operations dashboard
                </p>
                <h1 className="mt-3 text-4xl font-semibold leading-tight text-[#123247] md:text-5xl">
                  Admin and Data Insights
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#63818f] md:text-base">
                  Model quality, active traffic alerts, route query history, and sample prediction data in one control view.
                </p>
              </div>

            </header>

            {error && (
              <p className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
                {error}
              </p>
            )}

            <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard icon={TrendingUp} label="MAE" value={metrics?.mae ?? "--"} detail={metrics?.model || "Model metric"} tone="green" />
              <StatCard icon={BarChart3} label="RMSE" value={metrics?.rmse ?? "--"} detail={`${metrics?.test_size ?? "--"} test samples`} tone="sky" />
              <StatCard icon={CircleGauge} label="R2 Score" value={metrics?.r2_score ?? "--"} detail="Prediction fit" tone="amber" />
              <StatCard icon={ShieldAlert} label="Active Alerts" value={alerts.length} detail="Live incident signals" tone={alerts.length ? "rose" : "green"} />
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
              <SmoothLineChart records={records} />
              <div className="grid gap-5">
                <MiniWaveCard metrics={metrics} />
                <RouteActivityChart queries={queries} />
              </div>
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
              <div className="rounded-lg border border-[#d9edf5] bg-white/86 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#63818f]">Emergency Alerts</p>
                    <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Active signal queue</h2>
                  </div>
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                    {alerts.length} active
                  </span>
                </div>

                {alerts.length === 0 ? (
                  <p className="mt-5 rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-4 text-sm text-[#63818f]">
                    No active emergency alerts at the moment.
                  </p>
                ) : (
                  <div className="mt-5 max-h-[420px] space-y-3 overflow-y-auto pr-1">
                    {alerts.slice(0, 8).map((alert, index) => {
                      const corridor = corridorForAlert(alert, index, corridors);
                      const levelText = severityText(alert.severity);
                      return (
                      <div key={`alert-${alert.id}`} className="rounded-lg border border-[#d9edf5] bg-white/88 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex gap-3">
                            <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-rose-50 text-rose-600">
                              <AlertTriangle size={18} />
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-[#123247]">{alert.title}</p>
                              <p className="mt-1 text-sm leading-5 text-[#63818f]">{alert.message}</p>
                              <p className="mt-2 text-sm font-semibold text-[#0f3f58]">{corridor.corridor}</p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <Link
                              to={corridor.mapUrl}
                              aria-label={`Open ${corridor.corridor} on map`}
                              title="Open route on map. Live route congestion may differ from this stored alert."
                              className="grid h-8 w-8 place-items-center rounded-full border border-[#cde7ef] bg-white text-[#0ea5e9] transition hover:border-[#0ea5e9] hover:bg-[#ecf9fd]"
                            >
                              <MapPinned size={16} />
                            </Link>
                            <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${severityClass[alert.severity] || severityClass.medium}`}>
                              {levelText}
                            </span>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#7b929d]">
                          <span>{formatBdTime(alert.created_at)} BD</span>
                          {alert.context?.segment_id && <span>Segment {alert.context.segment_id}</span>}
                        </div>
                      </div>
                    );
                    })}
                  </div>
                )}
              </div>

              <div className="grid gap-5">
                <div className="rounded-lg border border-[#d9edf5] bg-white/86 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
                  <p className="text-sm font-medium text-[#63818f]">Prediction Trend</p>
                  <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Quick speed view</h2>
                  <div className="mt-5 grid grid-cols-6 gap-2">
                    {records.slice(0, 18).map((row, idx) => (
                      <div key={`${idx}-${row.hour}`} className="rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-2 text-center text-xs">
                        <p className="text-[#7b929d]">H{row.hour}</p>
                        <p className="mt-1 font-semibold text-[#0ea5e9]">{row.predicted_speed}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-[#d9edf5] bg-white/86 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
                  <p className="text-sm font-medium text-[#63818f]">Recent Route Query</p>
                  <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Latest trip summary</h2>
                  {latestQuery ? (
                    <div className="mt-5 space-y-3">
                      <div className="flex items-center justify-between gap-3 rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-4">
                        <div>
                          <p className="text-xs font-medium text-[#63818f]">Bangladesh corridor</p>
                          <p className="mt-1 text-sm font-semibold text-[#0f3f58]">
                            {latestSourceName} to {latestDestinationName}
                          </p>
                        </div>
                        <Link
                          to={mapUrlForRoute(
                            latestQuery.source,
                            latestQuery.destination,
                            latestSourceName,
                            latestDestinationName
                          )}
                          aria-label="Open latest route on map"
                          title="Open route on map"
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#cde7ef] bg-white text-[#0ea5e9] transition hover:border-[#0ea5e9] hover:bg-[#ecf9fd]"
                        >
                          <MapPinned size={17} />
                        </Link>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-lg bg-[#e8f8f4] p-4">
                          <p className="text-xs font-medium text-[#63818f]">ETA</p>
                          <p className="mt-1 text-xl font-semibold text-[#10b981]">{latestQuery.eta_minutes}m</p>
                        </div>
                        <div className="rounded-lg bg-[#ecf9fd] p-4">
                          <p className="text-xs font-medium text-[#63818f]">Distance</p>
                          <p className="mt-1 text-xl font-semibold text-[#0ea5e9]">{latestQuery.distance_km}km</p>
                        </div>
                        <div className="rounded-lg bg-amber-50 p-4">
                          <p className="text-xs font-medium text-[#63818f]">Traffic</p>
                          <p className="mt-1 text-xl font-semibold text-amber-600">{latestQuery.traffic_level}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-5 rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-4 text-sm text-[#63818f]">
                      No route queries yet. Generate routes from the map page.
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-[0.78fr_1.22fr]">
              <div className="rounded-lg border border-[#d9edf5] bg-white/86 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#63818f]">Model Data</p>
                    <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Dataset snapshot</h2>
                  </div>
                  <Database className="text-[#0ea5e9]" size={24} />
                </div>
                <div className="mt-5 space-y-3">
                  <div className="rounded-lg bg-[#ecf9fd] p-4">
                    <p className="text-sm text-[#63818f]">Average predicted speed</p>
                    <p className="mt-1 text-3xl font-semibold text-[#0f3f58]">{avgSpeed} km/h</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-[#e8f8f4] p-4">
                      <p className="text-xs text-[#63818f]">Train size</p>
                      <p className="mt-1 text-xl font-semibold text-[#10b981]">{metrics?.train_size ?? "--"}</p>
                    </div>
                    <div className="rounded-lg bg-[#f6fbfe] p-4">
                      <p className="text-xs text-[#63818f]">Records loaded</p>
                      <p className="mt-1 text-xl font-semibold text-[#0ea5e9]">{records.length}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#d9edf5] bg-white/86 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#63818f]">Real PeMS Traffic Dataset Records</p>
                    <h2 className="mt-1 text-2xl font-semibold text-[#123247]">15-minute forecast training data</h2>
                  </div>
                  <Route className="text-[#10b981]" size={24} />
                </div>
                <div className="mt-5 overflow-x-auto rounded-lg border border-[#d9edf5]">
                  <table className="w-full min-w-[880px] text-left text-sm">
                    <thead>
                      <tr className="bg-[#ecf9fd] text-xs uppercase text-[#63818f]">
                        <th className="px-3 py-3">hour</th>
                        <th className="px-3 py-3">day</th>
                        <th className="px-3 py-3">weekend</th>
                        <th className="px-3 py-3">previous speed (km/h)</th>
                        <th className="px-3 py-3">segment</th>
                        <th className="px-3 py-3">weather</th>
                        <th className="px-3 py-3">+15 min speed (km/h)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.slice(0, 18).map((row, idx) => (
                        <tr key={`${row.road_segment_id}-${idx}`} className="border-t border-[#d9edf5] bg-white/70 text-[#245064]">
                          <td className="px-3 py-3">{row.hour}</td>
                          <td className="px-3 py-3">{row.day_of_week}</td>
                          <td className="px-3 py-3">{row.is_weekend}</td>
                          <td className="px-3 py-3">{row.previous_speed}</td>
                          <td className="px-3 py-3 font-semibold text-[#123247]">{row.road_segment_id}</td>
                          <td className="px-3 py-3">{row.weather_condition}</td>
                          <td className="px-3 py-3 font-semibold text-[#0ea5e9]">{row.predicted_speed}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section className="mt-5 rounded-lg border border-[#d9edf5] bg-white/86 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)] backdrop-blur">
              <p className="text-sm font-medium text-[#63818f]">Recent Route Queries</p>
              <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Route history</h2>
              {queries.length === 0 ? (
                <p className="mt-5 rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-4 text-sm text-[#63818f]">
                  No route queries yet. Generate routes from map page.
                </p>
              ) : (
                <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {queries.slice(0, 9).map((q, idx) => {
                    const sourceName = namedLocationForPoint(q.source, locations, "Dhaka");
                    const destinationName = namedLocationForPoint(q.destination, locations, "Bangladesh");
                    const mapUrl = mapUrlForRoute(q.source, q.destination, sourceName, destinationName);
                    return (
                      <div key={`q-${idx}`} className="rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm text-[#63818f]">Query #{idx + 1}</p>
                            <p className="mt-2 text-sm font-semibold text-[#0f3f58]">
                              {sourceName} to {destinationName}
                            </p>
                          </div>
                          <Link
                            to={mapUrl}
                            aria-label={`Open route from ${sourceName} to ${destinationName} on map`}
                            title="Open route on map"
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#cde7ef] bg-white text-[#0ea5e9] transition hover:border-[#0ea5e9] hover:bg-[#ecf9fd]"
                          >
                            <MapPinned size={17} />
                          </Link>
                        </div>
                        <p className="mt-3 text-sm text-[#245064]">
                          ETA <span className="font-semibold text-[#10b981]">{q.eta_minutes} min</span>, Distance{" "}
                          <span className="font-semibold text-[#0ea5e9]">{q.distance_km} km</span>
                        </p>
                        <p className="mt-1 text-sm font-semibold text-amber-600">{q.traffic_level} traffic</p>
                      <p className="mt-3 text-xs text-[#7b929d]">{formatBdTime(q.created_at)} BD</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
