import { Link } from "react-router-dom";
import {
  BarChart3,
  Bell,
  LayoutGrid,
  MapPinned,
  Settings,
} from "lucide-react";
import UserMenu from "./UserMenu";
import { useAuth } from "../context/AuthContext";

const railItems = [
  { icon: LayoutGrid, label: "Home", to: "/" },
  { icon: MapPinned, label: "Map", to: "/map" },
  { icon: BarChart3, label: "Dashboard", to: "/admin" },
  { icon: Settings, label: "Settings", to: "/settings" },
];

export default function AppSidebar({ active }) {
  const { isAdmin } = useAuth();

  return (
    <aside className="hidden w-[92px] shrink-0 flex-col items-center border-r border-[#d9edf5] bg-white/72 py-7 lg:flex">
      <Link to="/" className="mb-20 grid h-12 w-12 place-items-center">
        <img src="/favicon.svg" alt="Traffic Maps" className="h-12 w-12 drop-shadow-[0_16px_22px_rgba(14,165,233,0.18)]" />
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-7">
        {railItems.filter((item) => item.label !== "Dashboard" || isAdmin).map(({ icon: Icon, label, to }) => {
          const isActive = active === label.toLowerCase();
          return (
            <Link
              key={label}
              to={to}
              aria-label={label}
              title={label}
              className={`relative grid h-10 w-10 place-items-center rounded-lg transition ${
                isActive ? "text-[#0ea5e9]" : "text-[#9aaeb8] hover:bg-[#ecf9fd] hover:text-[#10b981]"
              }`}
            >
              {isActive && <span className="absolute -left-[27px] h-11 w-1 rounded-r bg-[#0ea5e9]" />}
              <Icon size={22} strokeWidth={2.1} />
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col items-center gap-7">
        <Link
          to="/notifications"
          aria-label="Notifications"
          title="Notifications"
          className={`relative grid h-10 w-10 place-items-center rounded-lg transition ${
            active === "notifications" ? "text-[#0ea5e9]" : "text-[#9aaeb8] hover:bg-[#ecf9fd] hover:text-[#0ea5e9]"
          }`}
        >
          {active === "notifications" && <span className="absolute -left-[27px] h-11 w-1 rounded-r bg-[#0ea5e9]" />}
          <Bell size={22} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#f43f5e]" />
        </Link>
        <UserMenu />
      </div>
    </aside>
  );
}
