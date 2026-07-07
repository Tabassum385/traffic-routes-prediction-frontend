import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  CloudSun,
  Compass,
  LayoutGrid,
  MapPinned,
  Navigation,
  RadioTower,
  Route,
  Settings,
  Zap,
} from "lucide-react";
import UserMenu from "../components/UserMenu";
import { useAuth } from "../context/AuthContext";

const railItems = [
  { icon: LayoutGrid, label: "Home", to: "/" },
  { icon: MapPinned, label: "Map", to: "/map", active: true },
  { icon: BarChart3, label: "Dashboard", to: "/admin" },
  { icon: Settings, label: "Settings", to: "/settings" },
];

const mapPins = [
  { icon: Route, color: "bg-[#10b981]", x: "49%", y: "49%", pulse: "bg-emerald-400/20" },
  { icon: Zap, color: "bg-[#0ea5e9]", x: "66%", y: "37%", pulse: "bg-sky-400/20" },
  { icon: CloudSun, color: "bg-[#f43f5e]", x: "83%", y: "43%", pulse: "bg-rose-400/18" },
  { icon: Navigation, color: "bg-[#f59e0b]", x: "62%", y: "70%", pulse: "bg-amber-400/18" },
  { icon: Zap, color: "bg-[#06b6d4]", x: "78%", y: "64%", pulse: "bg-cyan-400/20" },
];

export default function HomePage() {
  const { isAdmin } = useAuth();

  return (
    <main className="h-screen overflow-hidden bg-[#d8eef7] text-[#123247]">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="relative flex h-screen w-screen overflow-hidden bg-[#f6fbfe]"
      >
        <aside className="hidden w-[92px] shrink-0 flex-col items-center border-r border-[#d9edf5] bg-white/72 py-7 lg:flex">
          <Link to="/" className="mb-24 grid h-12 w-12 place-items-center">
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
              aria-label="Alerts"
              title="Alerts"
              className="relative grid h-10 w-10 place-items-center rounded-lg text-[#9aaeb8] hover:bg-[#ecf9fd] hover:text-[#0ea5e9]"
            >
              <Bell size={22} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#f43f5e]" />
            </Link>
            <UserMenu />
          </div>
        </aside>

        <div className="relative h-screen flex-1 overflow-hidden px-5 py-7 sm:px-8 lg:px-14">
          <div className="traffic-globe" aria-hidden="true">
            <div className="traffic-globe__surface" />
          </div>

          <div className="relative z-10 grid h-full grid-cols-1 gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div className="pt-2 md:pt-6 lg:pt-8">
              <Link to="/" className="mb-8 inline-flex items-center gap-3 lg:hidden">
                <img src="/traffic-maps-logo.svg" alt="Traffic Maps" className="h-10 w-auto max-w-[190px]" />
              </Link>

              <p className="mb-3 flex max-w-full items-center gap-2 text-sm font-semibold text-[#0ea5e9]">
                <RadioTower size={16} /> Live traffic intelligence
              </p>
              <h1 className="max-w-[13ch] text-4xl font-semibold leading-tight text-[#123247] sm:text-5xl">
                Traffic Route Finder
              </h1>

              <div className="mt-8">
                <p className="text-sm font-semibold text-[#123247]">AI route requests</p>
                <div className="mt-2 text-5xl font-semibold leading-none text-[#0f3f58] sm:text-6xl">7,541</div>
              </div>

              <div className="mt-12 space-y-5 xl:mt-16 xl:space-y-6">
                <div className="flex items-center gap-5">
                  <span className="grid h-16 w-16 place-items-center rounded-lg bg-[#10b981] text-white shadow-[0_18px_35px_-22px_rgba(16,185,129,0.9)]">
                    <Activity size={28} />
                  </span>
                  <div>
                    <p className="text-lg font-medium text-[#123247]">Route ETA</p>
                    <p className="mt-1 text-xl font-semibold text-[#123247]">28.6 min</p>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <span className="grid h-16 w-16 place-items-center rounded-lg bg-[#0ea5e9] text-white shadow-[0_18px_35px_-22px_rgba(14,165,233,0.9)]">
                    <Compass size={29} />
                  </span>
                  <div>
                    <p className="text-lg font-medium text-[#123247]">Distance scanned</p>
                    <p className="mt-1 text-xl font-semibold text-[#123247]">1,205 km</p>
                  </div>
                </div>
              </div>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  to="/map"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0ea5e9] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_34px_-22px_rgba(14,165,233,0.9)] transition hover:translate-y-[-1px] hover:bg-[#0284c7]"
                >
                  Open Map <ArrowRight size={16} />
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#cde7ef] bg-white px-5 py-3 text-sm font-semibold text-[#0f3f58] shadow-[0_16px_28px_-24px_rgba(14,165,233,0.45)] transition hover:border-[#10b981]"
                  >
                    Dashboard
                  </Link>
                )}
              </div>
            </div>

            <div className="relative min-h-0">
              {mapPins.map(({ icon: Icon, color, x, y, pulse }, index) => (
                <motion.div
                  key={`${x}-${y}`}
                  initial={{ opacity: 0, scale: 0.86, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.18 + index * 0.08, ease: "easeOut" }}
                  className="absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 md:block"
                  style={{ left: x, top: y }}
                >
                  <span className={`absolute left-1/2 top-9 h-20 w-20 -translate-x-1/2 rounded-full ${pulse} blur-[1px]`} />
                  <span className="absolute left-1/2 top-[62px] h-7 w-7 -translate-x-1/2 rounded-full border-[5px] border-white bg-[#0ea5e9] shadow-[0_12px_24px_-14px_rgba(14,165,233,0.9)]" />
                  <span className={`relative grid h-12 w-12 place-items-center rounded-lg border-[7px] border-white ${color} text-white shadow-[0_18px_30px_-20px_rgba(45,47,117,0.9)]`}>
                    <Icon size={18} />
                  </span>
                </motion.div>
              ))}

              <div className="absolute bottom-4 left-0 right-0 z-30 grid gap-5 md:grid-cols-[280px_280px] lg:left-[-18px] lg:right-auto">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.32, ease: "easeOut" }}
                  className="rounded-lg border border-[#d9edf5] bg-white/92 p-6 shadow-[0_24px_52px_-34px_rgba(14,165,233,0.45)] backdrop-blur"
                >
                  <p className="text-base text-[#37606f]">Congestion reduced</p>
                  <p className="mt-2 text-3xl font-medium text-[#123247]">34%</p>
                  <p className="mt-1 text-sm text-[#7b929d]">Compared to standard routing</p>
                  <div className="mt-6 space-y-4">
                    {[
                      ["Morning", "78%", "bg-[#7561f2]"],
                      ["Midday", "61%", "bg-[#ff5b8a]"],
                      ["Evening", "84%", "bg-[#ffbd59]"],
                    ].map(([label, width, color]) => (
                      <div key={label}>
                        <div className="mb-1 flex justify-between text-sm text-[#245064]">
                          <span>{label}</span>
                          <span>{width}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#dcecf2]">
                          <div className={`h-full rounded-full ${color}`} style={{ width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.42, ease: "easeOut" }}
                  className="rounded-lg border border-[#d9edf5] bg-white/92 p-6 shadow-[0_24px_52px_-34px_rgba(14,165,233,0.45)] backdrop-blur"
                >
                  <p className="text-base text-[#37606f]">Total activity</p>
                  <p className="mt-2 text-3xl font-medium text-[#123247]">3,412</p>
                  <p className="mt-1 text-sm text-[#7b929d]">Routes evaluated this month</p>
                  <div className="traffic-bars mt-6" aria-hidden="true">
                    {Array.from({ length: 72 }).map((_, index) => (
                      <span key={index} className={`traffic-bars__cell traffic-bars__cell--${index % 9}`} />
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
