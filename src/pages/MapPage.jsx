import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpDown,
  BarChart3,
  Bell,
  LayoutGrid,
  Loader2,
  MapPinned,
  RadioTower,
  Route,
  Settings,
  X,
} from "lucide-react";
import RouteMap from "../components/RouteMap";
import UserMenu from "../components/UserMenu";
import { useAuth } from "../context/AuthContext";
import { geocodeSearch, getRoute, reverseGeocode } from "../services/api";

const initialSource = { lat: 23.8103, lng: 90.4125 };
const initialDestination = { lat: 23.7806, lng: 90.2794 };

const railItems = [
  { icon: LayoutGrid, label: "Home", to: "/" },
  { icon: MapPinned, label: "Map", to: "/map", active: true },
  { icon: BarChart3, label: "Dashboard", to: "/admin" },
  { icon: Settings, label: "Settings", to: "/settings" },
];

const bangladeshPlaceReferences = [
  { name: "Gulshan 1", lat: 23.7806, lng: 90.4193 },
  { name: "Banani", lat: 23.7937, lng: 90.4043 },
  { name: "Uttara", lat: 23.8759, lng: 90.3795 },
  { name: "Airport", lat: 23.8430, lng: 90.3978 },
  { name: "Mirpur", lat: 23.8223, lng: 90.3654 },
  { name: "Dhanmondi 32", lat: 23.7516, lng: 90.3776 },
  { name: "Shahbagh", lat: 23.7383, lng: 90.3956 },
  { name: "Motijheel", lat: 23.7330, lng: 90.4172 },
  { name: "Jatrabari", lat: 23.7104, lng: 90.4349 },
  { name: "Savar", lat: 23.8583, lng: 90.2667 },
  { name: "Ashulia", lat: 23.8979, lng: 90.3226 },
  { name: "Hemayetpur", lat: 23.7932, lng: 90.2715 },
  { name: "Tongi", lat: 23.8915, lng: 90.4023 },
  { name: "Gazipur", lat: 23.9999, lng: 90.4203 },
  { name: "Joydebpur", lat: 24.0017, lng: 90.4206 },
  { name: "Chowrasta", lat: 23.9889, lng: 90.3810 },
  { name: "Board Bazar", lat: 23.9568, lng: 90.3819 },
  { name: "Konabari", lat: 24.0035, lng: 90.3219 },
  { name: "Kashimpur", lat: 23.9707, lng: 90.3306 },
  { name: "Narsinghapur Kashimpur Road", lat: 23.9511, lng: 90.3092 },
  { name: "Narsinghapur", lat: 23.9479, lng: 90.3118 },
  { name: "Chandra", lat: 24.0470, lng: 90.2382 },
  { name: "Narayanganj", lat: 23.6238, lng: 90.5000 },
  { name: "Kanchpur", lat: 23.7054, lng: 90.5248 },
  { name: "Meghna Bridge", lat: 23.6073, lng: 90.6158 },
  { name: "Daudkandi", lat: 23.5325, lng: 90.7208 },
  { name: "Cumilla Kandirpar", lat: 23.4619, lng: 91.1850 },
  { name: "Feni", lat: 23.0159, lng: 91.3976 },
  { name: "Mirsarai", lat: 22.7728, lng: 91.5745 },
  { name: "Sitakunda", lat: 22.6206, lng: 91.6578 },
  { name: "Chattogram City Gate", lat: 22.3676, lng: 91.7827 },
  { name: "Chattogram", lat: 22.3569, lng: 91.7832 },
];

function routePointFromUrl(prefix, fallback) {
  const params = new URLSearchParams(window.location.search);
  const lat = Number(params.get(`${prefix}Lat`));
  const lng = Number(params.get(`${prefix}Lng`));
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return { lat, lng };
  }
  return fallback;
}

function routeLabelFromUrl(key, fallback) {
  const params = new URLSearchParams(window.location.search);
  return params.get(key) || fallback;
}

function formatTime(min) {
  const total = Math.max(Math.round(min), 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} min`;
  return `${h}h ${m}m`;
}

function pointFromRouteCoordinate(coordinate) {
  if (Array.isArray(coordinate) && coordinate.length >= 2) {
    const lng = Number(coordinate[0]);
    const lat = Number(coordinate[1]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
  }
  if (coordinate && Number.isFinite(Number(coordinate.lat)) && Number.isFinite(Number(coordinate.lng))) {
    return { lat: Number(coordinate.lat), lng: Number(coordinate.lng) };
  }
  return null;
}

function distanceKm(a, b) {
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

function nearestReferencePlace(point) {
  if (!point) return "";
  const nearest = bangladeshPlaceReferences.reduce(
    (best, item) => {
      const score = distanceKm(point, item);
      return score < best.score ? { item, score } : best;
    },
    { item: null, score: Number.POSITIVE_INFINITY }
  );
  return nearest.item?.name || "";
}

function cleanRouteNodeName(value) {
  const cleaned = String(value || "")
    .replace(/\s*\((start|end)\)\s*$/i, "")
    .trim();
  if (!cleaned || /^(step\s*\d+|route|osrm route|src|dst)$/i.test(cleaned)) return "";
  return cleaned;
}

function concisePlaceName(value) {
  const cleaned = String(value || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned || /^(selected\s+(source|destination)|nearby\s+(source|destination)\s+location|route\s+(start|end))$/i.test(cleaned)) return "";
  const parts = cleaned.split(",").map((part) => part.trim()).filter(Boolean);
  return parts.slice(0, 2).join(", ") || cleaned;
}

function fallbackSegmentLabel(segment) {
  const from = cleanRouteNodeName(segment?.from_node);
  const to = cleanRouteNodeName(segment?.to_node);
  if (from && to && from !== to) return `${from} to ${to}`;
  if (from) return `${from} area`;
  if (to) return `${to} area`;
  return "Route segment";
}

function routeGeometryLabel(segment) {
  const coordinates = segment?.coordinates || [];
  const start = pointFromRouteCoordinate(coordinates[0]);
  const end = pointFromRouteCoordinate(coordinates[coordinates.length - 1]);
  const from = nearestReferencePlace(start);
  const to = nearestReferencePlace(end);
  if (from && to && from !== to) return `${from} to ${to}`;
  return from || to || fallbackSegmentLabel(segment);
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
  );
}

export default function MapPage() {
  const hasRouteParams = new URLSearchParams(window.location.search).has("sourceLat");
  const [source, setSource] = useState(() => routePointFromUrl("source", initialSource));
  const [destination, setDestination] = useState(() => routePointFromUrl("destination", initialDestination));
  const [sourceInput, setSourceInput] = useState(() => routeLabelFromUrl("sourceName", ""));
  const [destinationInput, setDestinationInput] = useState(() => routeLabelFromUrl("destinationName", ""));
  const [sourceSuggestions, setSourceSuggestions] = useState([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState([]);
  const [activeField, setActiveField] = useState(null);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState("");
  const [routeData, setRouteData] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [showRouteDetails, setShowRouteDetails] = useState(true);
  const [activePickField, setActivePickField] = useState("destination");
  const [segmentLabels, setSegmentLabels] = useState({});
  const [sourceDirty, setSourceDirty] = useState(false);
  const [destinationDirty, setDestinationDirty] = useState(false);

  useEffect(() => {
    const sourceTimer = setTimeout(async () => {
      if (activeField !== "source" || sourceInput.length < 2) return;
      try {
        const data = await geocodeSearch(sourceInput);
        setSourceSuggestions(data.records || []);
      } catch {
        setSourceSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(sourceTimer);
  }, [sourceInput, activeField]);

  useEffect(() => {
    const destinationTimer = setTimeout(async () => {
      if (activeField !== "destination" || destinationInput.length < 2) return;
      try {
        const data = await geocodeSearch(destinationInput);
        setDestinationSuggestions(data.records || []);
      } catch {
        setDestinationSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(destinationTimer);
  }, [destinationInput, activeField]);

  const alternatives = routeData?.alternatives || [];
  const selectedRoute = useMemo(() => {
    if (!alternatives.length) return null;
    return (
      alternatives.find((r) => r.route_id === selectedRouteId) ||
      alternatives.find((r) => r.is_ai_optimal) ||
      alternatives[0]
    );
  }, [alternatives, selectedRouteId]);

  const selectedSegments = useMemo(() => selectedRoute?.segments || [], [selectedRoute]);
  const nextBestRoute = selectedRoute
    ? alternatives
        .filter((r) => r.route_id !== selectedRoute.route_id)
        .sort((a, b) => a.total_time_min - b.total_time_min)[0] || null
    : null;
  const aiOptimalRoute = alternatives.find((r) => r.is_ai_optimal) || null;
  const shortestRoute = alternatives.find((r) => r.is_shortest) || null;
  const aiOptimalCount = aiOptimalRoute?.segments?.length || selectedSegments.length || 0;
  const shortestCount = shortestRoute?.segments?.length || routeData?.shortest_route?.length || 0;

  const topEvents = selectedSegments.map((s, idx) => ({
    id: `${s.segment_id}-${idx}`,
    road: segmentLabels[`${s.segment_id}-${idx}`] || routeGeometryLabel(s),
    congestion: s.congestion_level,
    eta: s.predicted_travel_time_min,
  }));

  const resolveTypedLocation = async (value, currentPoint) => {
    const query = value.trim();
    if (!query || /^(nearby|current|selected)\b/i.test(query)) return { point: currentPoint, label: value };
    const data = await geocodeSearch(query);
    const match = data.records?.[0];
    if (!match) return { point: currentPoint, label: value };
    return {
      point: { lat: match.lat, lng: match.lng },
      label: match.name || value,
    };
  };

  const handleGenerateRoute = async () => {
    setError("");
    setLoading(true);
    try {
      let routeSource = source;
      let routeDestination = destination;

      if (sourceDirty) {
        const resolved = await resolveTypedLocation(sourceInput, source);
        routeSource = resolved.point;
        setSource(resolved.point);
        setSourceInput(resolved.label);
        setSourceDirty(false);
      }

      if (destinationDirty) {
        const resolved = await resolveTypedLocation(destinationInput, destination);
        routeDestination = resolved.point;
        setDestination(resolved.point);
        setDestinationInput(resolved.label);
        setDestinationDirty(false);
      }

      const data = await getRoute({ source: routeSource, destination: routeDestination, travel_mode: "DRIVE" });
      setRouteData(data);
      const defaultRoute = data?.alternatives?.find((r) => r.is_ai_optimal) || data?.alternatives?.[0];
      setSelectedRouteId(defaultRoute?.route_id || null);
      setShowRouteDetails(true);
    } catch (err) {
      if (err?.code === "ECONNABORTED") {
        setError("Route generation timed out. Please try again.");
      } else if (!err?.response) {
        setError("Could not connect to the routing server. Make sure the backend is running.");
      } else {
        setError(err.response.data?.detail || "Failed to generate route.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasRouteParams) return;
    handleGenerateRoute();
    // Run once on route-link entry so dashboard map buttons open the requested route.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const placeNameForPoint = async (point, fallback) => {
    try {
      const data = await reverseGeocode(point);
      const name = data?.record?.name || data?.record?.display_name;
      if (name && !/^selected\s+(source|destination)$/i.test(name)) {
        return name;
      }
      return concisePlaceName(fallback) || nearestReferencePlace(point) || fallback;
    } catch {
      return concisePlaceName(fallback) || nearestReferencePlace(point) || fallback;
    }
  };

  useEffect(() => {
    let cancelled = false;
    const visibleSegments = selectedSegments;
    setSegmentLabels({});

    const resolveSegmentLabels = async () => {
      const entries = await Promise.all(
        visibleSegments.map(async (segment, index) => {
          const key = `${segment.segment_id}-${index}`;
          const coordinates = segment.coordinates || [];
          const start = pointFromRouteCoordinate(coordinates[0]);
          const end = pointFromRouteCoordinate(coordinates[coordinates.length - 1]);
          if (!start || !end) return [key, routeGeometryLabel(segment)];

          const [startName, endName] = await Promise.all([
            placeNameForPoint(start, nearestReferencePlace(start) || cleanRouteNodeName(segment.from_node) || ""),
            placeNameForPoint(end, nearestReferencePlace(end) || cleanRouteNodeName(segment.to_node) || ""),
          ]);
          const from = concisePlaceName(startName) || nearestReferencePlace(start) || cleanRouteNodeName(segment.from_node);
          const to = concisePlaceName(endName) || nearestReferencePlace(end) || cleanRouteNodeName(segment.to_node);
          if (from && to && from !== to) return [key, `${from} to ${to}`];
          if (from || to) return [key, from || to];
          return [key, routeGeometryLabel(segment)];
        })
      );

      if (!cancelled) setSegmentLabels(Object.fromEntries(entries));
    };

    if (visibleSegments.length) resolveSegmentLabels();
    return () => {
      cancelled = true;
    };
    // placeNameForPoint intentionally stays outside dependencies; it uses current services only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRouteId, selectedSegments]);

  const setSourceFromPoint = async (point, fallback = "Nearby source location") => {
    setSource(point);
    setSourceInput(await placeNameForPoint(point, fallback));
    setSourceDirty(false);
  };

  const setDestinationFromPoint = async (point, fallback = "Nearby destination location") => {
    setDestination(point);
    setDestinationInput(await placeNameForPoint(point, fallback));
    setDestinationDirty(false);
  };

  const handleUseLiveGps = () => {
    setError("");
    if (!navigator.geolocation) {
      setError("Live GPS is not supported in this browser.");
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setSourceFromPoint(point, "Current location").finally(() => {
          setGpsLoading(false);
        });
      },
      () => {
        setError("Could not access live GPS. Please allow location permission and try again.");
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  const handleSwapLocations = () => {
    setError("");
    setSource(destination);
    setDestination(source);
    setSourceInput(destinationInput);
    setDestinationInput(sourceInput);
    setSourceDirty(destinationDirty);
    setDestinationDirty(sourceDirty);
    setSourceSuggestions([]);
    setDestinationSuggestions([]);
    setActiveField(null);
    setRouteData(null);
    setSelectedRouteId(null);
    setShowRouteDetails(false);
  };

  useEffect(() => {
    setError("");
  }, [source, destination]);

  return (
    <main className="h-screen overflow-hidden bg-[#d8eef7] text-[#123247]">
      <section className="relative flex h-screen w-screen overflow-hidden bg-[#f6fbfe]">
        <Sidebar />

        <div className="relative h-screen flex-1 overflow-hidden">
          <section className="absolute inset-0 z-0">
            <RouteMap
              source={source}
              destination={destination}
              setSource={(point) => {
                setSourceFromPoint(point);
              }}
              setDestination={(point) => {
                setDestinationFromPoint(point);
              }}
              optimalRoute={selectedSegments}
              shortestRoute={routeData?.shortest_route || []}
              alternatives={alternatives}
              selectedRouteId={selectedRoute?.route_id}
              onUseLiveGps={handleUseLiveGps}
              gpsLoading={gpsLoading}
              activePickField={activePickField}
            />
          </section>

          <div className="pointer-events-none absolute inset-0 z-[480] bg-[linear-gradient(90deg,rgba(246,251,254,0.92)_0%,rgba(246,251,254,0.5)_26%,rgba(246,251,254,0.06)_54%,rgba(246,251,254,0.16)_100%)]" />

          <aside className="scrollbar-hidden absolute bottom-5 left-5 top-5 z-[520] w-[min(390px,calc(100vw-40px))] overflow-auto rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.55)] lg:left-8">
            <Link to="/" className="mb-6 inline-flex items-center gap-3 lg:hidden">
              <img src="/traffic-maps-logo.svg" alt="Traffic Maps" className="h-10 w-auto max-w-[190px]" />
            </Link>

            <p className="flex items-center gap-2 text-sm font-semibold text-[#0ea5e9]">
              <RadioTower size={16} /> Live route planner
            </p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight text-[#123247]">Map intelligence</h1>

            <div className="mt-6 grid grid-cols-[26px_1fr_34px] items-center gap-3 rounded-lg border border-[#d9edf5] bg-white p-4">
              <div className="row-span-2 flex h-[104px] flex-col items-center justify-center">
                <span className="h-3.5 w-3.5 rounded-full bg-[#10b981]" />
                <span className="h-16 w-0.5 bg-[#cde7ef]" />
                <span className="h-3.5 w-3.5 rounded-full border-2 border-[#0ea5e9] bg-white" />
              </div>

              <div className="relative">
                <div className="flex h-11 items-center rounded-lg border border-[#d9edf5] bg-white pl-4 pr-2 shadow-[0_12px_24px_-22px_rgba(14,165,233,0.8)] transition focus-within:border-[#0ea5e9]">
                  <input
                    className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-[#123247] outline-none placeholder:text-[#7b929d]"
                    value={sourceInput}
                    placeholder="Search source"
                    onFocus={() => {
                      setActiveField("source");
                      setActivePickField("source");
                    }}
                    onChange={(e) => {
                      setSourceInput(e.target.value);
                      setSourceDirty(true);
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Pick source from map"
                    title="Pick source from map"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setActivePickField("source")}
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
                      activePickField === "source"
                        ? "bg-[#e8f8f4] text-[#10b981]"
                        : "text-[#9aaeb8] hover:bg-[#ecf9fd] hover:text-[#0ea5e9]"
                    }`}
                  >
                    <MapPinned size={17} />
                  </button>
                </div>
                {activeField === "source" && sourceSuggestions.length > 0 && (
                  <div className="absolute z-[700] mt-2 max-h-48 w-full overflow-auto rounded-lg border border-[#d9edf5] bg-white shadow-xl shadow-sky-900/10">
                    {sourceSuggestions.map((item, idx) => (
                      <button
                        key={`${item.lat}-${item.lng}-${idx}`}
                        className="w-full border-b border-[#ecf4f7] px-3 py-2.5 text-left text-xs text-[#245064] transition hover:bg-[#ecf9fd]"
                        onMouseDown={() => {
                          setSource({ lat: item.lat, lng: item.lng });
                          setSourceInput(item.name);
                          setSourceDirty(false);
                          setSourceSuggestions([]);
                          setActiveField(null);
                        }}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleSwapLocations}
                disabled={loading}
                aria-label="Swap source and destination"
                title="Swap source and destination"
                className="row-span-2 grid h-9 w-9 place-items-center rounded-lg border border-[#d9edf5] bg-white text-[#63818f] transition hover:border-[#0ea5e9] hover:text-[#0ea5e9] disabled:opacity-70"
              >
                <ArrowUpDown size={19} />
              </button>

              <div className="relative col-start-2">
                <div className="flex h-11 items-center rounded-lg border border-[#d9edf5] bg-white pl-4 pr-2 shadow-[0_12px_24px_-22px_rgba(14,165,233,0.8)] transition focus-within:border-[#0ea5e9]">
                  <input
                    className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-[#123247] outline-none placeholder:text-[#7b929d]"
                    value={destinationInput}
                    placeholder="Search destination"
                    onFocus={() => {
                      setActiveField("destination");
                      setActivePickField("destination");
                    }}
                    onChange={(e) => {
                      setDestinationInput(e.target.value);
                      setDestinationDirty(true);
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Pick destination from map"
                    title="Pick destination from map"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setActivePickField("destination")}
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
                      activePickField === "destination"
                        ? "bg-[#ecf9fd] text-[#0ea5e9]"
                        : "text-[#9aaeb8] hover:bg-[#ecf9fd] hover:text-[#0ea5e9]"
                    }`}
                  >
                    <MapPinned size={17} />
                  </button>
                </div>
                {activeField === "destination" && destinationSuggestions.length > 0 && (
                  <div className="absolute z-[700] mt-2 max-h-48 w-full overflow-auto rounded-lg border border-[#d9edf5] bg-white shadow-xl shadow-sky-900/10">
                    {destinationSuggestions.map((item, idx) => (
                      <button
                        key={`${item.lat}-${item.lng}-${idx}`}
                        className="w-full border-b border-[#ecf4f7] px-3 py-2.5 text-left text-xs text-[#245064] transition hover:bg-[#ecf9fd]"
                        onMouseDown={() => {
                          setDestination({ lat: item.lat, lng: item.lng });
                          setDestinationInput(item.name);
                          setDestinationDirty(false);
                          setDestinationSuggestions([]);
                          setActiveField(null);
                        }}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleGenerateRoute}
              disabled={loading}
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0ea5e9] px-4 text-sm font-semibold text-white shadow-[0_16px_30px_-22px_rgba(14,165,233,0.9)] transition hover:bg-[#0284c7] disabled:opacity-70"
            >
              {loading ? <Loader2 size={17} className="animate-spin" /> : <Route size={17} />}
              {loading ? "Generating..." : "Generate Route"}
            </button>

            {error && <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

            <div className="mt-5 space-y-3">
              {alternatives.map((r, idx) => {
                const active = r.route_id === selectedRoute?.route_id;
                return (
                  <button
                    key={r.route_id}
                    onClick={() => {
                      setSelectedRouteId(r.route_id);
                      setShowRouteDetails(true);
                    }}
                    className={`w-full rounded-lg border p-4 text-left transition ${
                      active
                        ? "border-[#0ea5e9] bg-[#ecf9fd] shadow-[0_18px_35px_-28px_rgba(14,165,233,0.65)]"
                        : "border-[#d9edf5] bg-white hover:border-[#0ea5e9]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#123247]">Route {idx + 1}</p>
                      <p className="text-lg font-semibold text-[#0ea5e9]">{formatTime(r.total_time_min)}</p>
                    </div>
                    <p className="mt-1 text-sm text-[#63818f]">{r.total_distance_km} km scanned</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                      {r.is_shortest && (
                        <span className="rounded-full border border-[#cde7ef] bg-white px-2 py-0.5 text-[#0f3f58]">Shortest</span>
                      )}
                      {r.is_ai_optimal && (
                        <span className="rounded-full border border-[#b7eadc] bg-[#e8f8f4] px-2 py-0.5 text-[#10b981]">Optimal</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {selectedRoute && showRouteDetails && (
            <aside className="scrollbar-hidden absolute bottom-5 right-5 top-5 z-[520] w-[min(370px,calc(100vw-40px))] overflow-auto rounded-lg border border-[#d9edf5] bg-[#f6fbfe] p-5 shadow-[0_24px_52px_-38px_rgba(14,165,233,0.55)]">
              <button
                type="button"
                onClick={() => setShowRouteDetails(false)}
                aria-label="Hide route details"
                title="Hide route details"
                className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-lg border border-[#d9edf5] bg-white text-[#9aaeb8] transition hover:border-[#0ea5e9] hover:text-[#0ea5e9]"
              >
                <X size={17} />
              </button>

              <p className="text-sm font-medium text-[#63818f]">Selected route</p>
              <h2 className="mt-1 pr-10 text-2xl font-semibold text-[#123247]">Route Details</h2>
              <p className="mt-2 text-sm leading-6 text-[#63818f]">Live analyzed details for the active path.</p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-[#e8f8f4] p-4">
                  <p className="text-xs font-medium text-[#63818f]">Best Route</p>
                  <p className="mt-1 text-xl font-semibold text-[#10b981]">{aiOptimalCount} segments</p>
                </div>
                <div className="rounded-lg bg-[#ecf9fd] p-4">
                  <p className="text-xs font-medium text-[#63818f]">Shortest</p>
                  <p className="mt-1 text-xl font-semibold text-[#0ea5e9]">{shortestCount} segments</p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#d9edf5] bg-white p-4">
                  <p className="text-xs font-medium text-[#63818f]">Duration</p>
                  <p className="mt-1 text-lg font-semibold text-[#123247]">{formatTime(selectedRoute.total_time_min)}</p>
                </div>
                <div className="rounded-lg border border-[#d9edf5] bg-white p-4">
                  <p className="text-xs font-medium text-[#63818f]">Distance</p>
                  <p className="mt-1 text-lg font-semibold text-[#123247]">{selectedRoute.total_distance_km} km</p>
                </div>
                <div className="rounded-lg border border-[#d9edf5] bg-white p-4">
                  <p className="text-xs font-medium text-[#63818f]">Best vs Next</p>
                  <p className="mt-1 text-lg font-semibold text-[#123247]">
                    {nextBestRoute ? `${(nextBestRoute.total_time_min - selectedRoute.total_time_min).toFixed(2)} min` : "--"}
                  </p>
                </div>
                <div className="rounded-lg border border-[#d9edf5] bg-white p-4">
                  <p className="text-xs font-medium text-[#63818f]">Segments</p>
                  <p className="mt-1 text-lg font-semibold text-[#123247]">{selectedSegments.length || "--"}</p>
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-[#d9edf5] bg-white p-4">
                <p className="text-sm font-semibold text-[#123247]">Route Timeline</p>
                <div className="mt-4 space-y-3">
                  {topEvents.length === 0 && <p className="text-sm text-[#63818f]">Generate route to view details.</p>}
                  {topEvents.map((e) => (
                    <div key={e.id} className="flex items-start justify-between gap-3 rounded-lg bg-[#f6fbfe] p-3 text-sm">
                      <div>
                        <p className="font-semibold text-[#123247]">{e.road}</p>
                        <p className="mt-1 text-xs text-[#63818f]">Predicted {e.eta.toFixed(2)} min</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${
                          e.congestion === "High"
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : e.congestion === "Medium"
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-[#b7eadc] bg-[#e8f8f4] text-[#10b981]"
                        }`}
                      >
                        {e.congestion}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}

        </div>
      </section>
    </main>
  );
}
