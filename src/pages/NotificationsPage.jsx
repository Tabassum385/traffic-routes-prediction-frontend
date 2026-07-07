import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Bell,
  KeyRound,
  MapPinned,
  MonitorSmartphone,
  RadioTower,
  UserCheck,
} from "lucide-react";
import AppSidebar from "../components/AppSidebar";
import { useAuth } from "../context/AuthContext";
import { getActiveAlerts, getDashboardReferenceData } from "../services/api";

const severityClass = {
  critical: "bg-rose-100 text-rose-700 border-rose-200",
  high: "bg-amber-100 text-amber-700 border-amber-200",
  medium: "bg-sky-100 text-sky-700 border-sky-200",
};

const accountTone = {
  login: "bg-sky-50 text-[#0ea5e9] border-sky-100",
  password: "bg-amber-50 text-amber-600 border-amber-100",
  profile: "bg-emerald-50 text-[#10b981] border-emerald-100",
};

const accountIcons = {
  login: MonitorSmartphone,
  password: KeyRound,
  profile: UserCheck,
};

const fallbackBdLocations = [
  { name: "Gulshan 1, Dhaka", lat: 23.7806, lng: 90.4193 },
  { name: "Motijheel, Dhaka", lat: 23.7330, lng: 90.4172 },
  { name: "Uttara, Dhaka", lat: 23.8759, lng: 90.3795 },
  { name: "Dhanmondi 32, Dhaka", lat: 23.7516, lng: 90.3776 },
  { name: "Shahbagh, Dhaka", lat: 23.7383, lng: 90.3956 },
  { name: "Chattogram City Gate", lat: 22.3676, lng: 91.7827 },
  { name: "Cumilla Kandirpar", lat: 23.4619, lng: 91.1850 },
];

const fallbackAlertCorridors = [
  { from: fallbackBdLocations[0], to: fallbackBdLocations[1], corridor: "Gulshan 1 to Motijheel" },
  { from: fallbackBdLocations[2], to: fallbackBdLocations[4], corridor: "Uttara to Shahbagh" },
  { from: fallbackBdLocations[3], to: fallbackBdLocations[0], corridor: "Dhanmondi 32 to Gulshan 1" },
  { from: fallbackBdLocations[6], to: fallbackBdLocations[1], corridor: "Cumilla Kandirpar to Motijheel" },
  { from: fallbackBdLocations[5], to: fallbackBdLocations[6], corridor: "Chattogram City Gate to Cumilla" },
];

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

function corridorForAlert(index, corridors) {
  const referenceCorridors = corridors?.length ? corridors : fallbackAlertCorridors;
  const corridor = referenceCorridors[index % referenceCorridors.length];
  return {
    ...corridor,
    mapUrl: mapUrlForRoute(corridor.from, corridor.to, corridor.from.name, corridor.to.name),
  };
}

function defaultUserNotifications(user) {
  const now = new Date().toISOString();
  return [
    {
      id: "seed-login",
      type: "login",
      title: "New device login",
      message: `A browser session is active for ${user.email}.`,
      created_at: now,
    },
    {
      id: "seed-password",
      type: "password",
      title: "Password change",
      message: "Password changes from Settings will be shown here.",
      created_at: now,
    },
    {
      id: "seed-profile",
      type: "profile",
      title: "Profile updated",
      message: "Profile photo, name, and email updates will be tracked here.",
      created_at: now,
    },
  ];
}

function AccountNotification({ notification }) {
  const Icon = accountIcons[notification.type] || Bell;
  return (
    <article className="rounded-lg border border-[#d9edf5] bg-white/92 p-4">
      <div className="flex items-start gap-3">
        <span className={`mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-lg border ${accountTone[notification.type] || accountTone.login}`}>
          <Icon size={18} />
        </span>
        <div>
          <p className="text-sm font-semibold text-[#123247]">{notification.title}</p>
          <p className="mt-1 text-sm leading-5 text-[#63818f]">{notification.message}</p>
          <p className="mt-3 text-xs text-[#7b929d]">{formatBdTime(notification.created_at)} BD</p>
        </div>
      </div>
    </article>
  );
}

function AlertNotification({ alert, corridor }) {
  return (
    <article className="rounded-lg border border-[#d9edf5] bg-white/92 p-4">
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
            {severityText(alert.severity)}
          </span>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#7b929d]">
        <span>{formatBdTime(alert.created_at)} BD</span>
        {alert.context?.segment_id && <span>Segment {alert.context.segment_id}</span>}
        {alert.context?.traffic_level && <span>{alert.context.traffic_level} traffic</span>}
      </div>
    </article>
  );
}

export default function NotificationsPage() {
  const { user, isAdmin, accountNotifications } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [corridors, setCorridors] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    const run = async () => {
      try {
        const [alertData, referenceData] = await Promise.all([
          getActiveAlerts(),
          getDashboardReferenceData(),
        ]);
        setAlerts(alertData.records || []);
        setCorridors(referenceData.corridors || []);
      } catch (err) {
        setError(err?.message || "Unable to load notifications.");
      }
    };
    run();
  }, [isAdmin]);

  const userNotifications = user && !isAdmin
    ? accountNotifications.length
      ? accountNotifications
      : defaultUserNotifications(user)
    : [];

  return (
    <main className="h-screen overflow-hidden bg-[#d8eef7] text-[#123247]">
      <section className="relative flex h-screen w-screen overflow-hidden bg-[#f6fbfe]">
        <AppSidebar active="notifications" />

        <div className="relative flex-1 overflow-hidden">
          <div className="admin-glow" aria-hidden="true" />
          <div className="relative z-10 h-full overflow-y-auto px-5 py-6 sm:px-8 lg:px-12">
            <header className="flex flex-col gap-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#0ea5e9]">
                <RadioTower size={16} /> Notification center
              </p>
              <h1 className="text-4xl font-semibold leading-tight text-[#123247] md:text-5xl">
                {isAdmin ? "Emergency Alerts" : "Notifications"}
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-[#63818f] md:text-base">
                {isAdmin
                  ? "Active traffic signals and congestion alerts generated by route and prediction activity."
                  : "Account security and profile activity for your Traffic Maps workspace."}
              </p>
            </header>

            {error && (
              <p className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
                {error}
              </p>
            )}

            {!user ? (
              <section className="mt-6 max-w-2xl rounded-lg border border-[#d9edf5] bg-white/92 p-6 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
                <h2 className="text-2xl font-semibold text-[#123247]">Notifications unavailable</h2>
                <p className="mt-2 text-sm leading-6 text-[#63818f]">Login or create an account to see account notifications.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/login" className="rounded-lg bg-[#0ea5e9] px-5 py-3 text-sm font-semibold text-white">
                    Login
                  </Link>
                  <Link to="/signup" className="rounded-lg border border-[#cde7ef] bg-white px-5 py-3 text-sm font-semibold text-[#0f3f58]">
                    Signup
                  </Link>
                </div>
              </section>
            ) : isAdmin ? (
              <section className="mt-6 rounded-lg border border-[#d9edf5] bg-white/92 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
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
                  <div className="mt-5 space-y-3">
                    {alerts.map((alert, index) => (
                      <AlertNotification
                        key={`notification-${alert.id}`}
                        alert={alert}
                        corridor={corridorForAlert(index, corridors)}
                      />
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <section className="mt-6 max-w-4xl rounded-lg border border-[#d9edf5] bg-white/92 p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.45)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#63818f]">Account Activity</p>
                    <h2 className="mt-1 text-2xl font-semibold text-[#123247]">Security notifications</h2>
                  </div>
                  <span className="rounded-full border border-[#b7eadc] bg-[#e8f8f4] px-3 py-1 text-xs font-semibold text-[#10b981]">
                    {userNotifications.length} updates
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {userNotifications.map((notification) => (
                    <AccountNotification key={notification.id} notification={notification} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
