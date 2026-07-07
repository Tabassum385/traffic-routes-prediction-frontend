import { useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, MarkerF, PolylineF, useJsApiLoader } from "@react-google-maps/api";
import { LocateFixed, Loader2 } from "lucide-react";

const bangladeshCenter = { lat: 23.685, lng: 90.3563 };
const bangladeshZoom = 7;

const congestionColor = {
  Low: "#84cc16",
  Medium: "#f59e0b",
  High: "#f43f5e",
};

function flattenCoords(segments) {
  if (!segments?.length) return [];
  return segments.flatMap((segment) => segment.coordinates.map((point) => ({ lat: point[1], lng: point[0] })));
}

export default function RouteMap({
  source,
  destination,
  setSource,
  setDestination,
  optimalRoute,
  alternatives = [],
  selectedRouteId,
  onUseLiveGps,
  gpsLoading = false,
  activePickField = "destination",
}) {
  const [vehicleIndex, setVehicleIndex] = useState(0);
  const mapRef = useRef(null);
  const googleMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: googleMapsKey,
  });
  const optimalPathPoints = useMemo(() => flattenCoords(optimalRoute), [optimalRoute]);

  useEffect(() => {
    if (!optimalPathPoints.length) return undefined;
    setVehicleIndex(0);
    const interval = setInterval(() => {
      setVehicleIndex((idx) => (idx + 1) % optimalPathPoints.length);
    }, 1000);
    return () => clearInterval(interval);
  }, [optimalPathPoints]);

  const vehiclePosition = optimalPathPoints[vehicleIndex] || null;
  const selectedAlternative = alternatives.find((r) => r.route_id === selectedRouteId);
  const selectedSegments = selectedAlternative?.segments || optimalRoute;
  const hasSelectedRoute = Boolean(selectedSegments?.length);
  const focusPoints = useMemo(() => {
    if (!hasSelectedRoute) return [];
    const routePoints = flattenCoords(selectedSegments);
    const markerPoints = [source, destination].filter(Boolean);
    return [...routePoints, ...markerPoints];
  }, [hasSelectedRoute, selectedSegments, source, destination]);

  useEffect(() => {
    if (!mapRef.current || !isLoaded || !window.google?.maps) return;
    if (!focusPoints.length) return;
    const bounds = new window.google.maps.LatLngBounds();
    focusPoints.forEach((point) => bounds.extend(point));
    mapRef.current.fitBounds(bounds, {
      top: 110,
      right: 520,
      bottom: 110,
      left: 520,
    });
    if (focusPoints.length === 1) {
      mapRef.current.setZoom(14);
    }
    window.setTimeout(() => {
      if (!mapRef.current) return;
      const currentZoom = mapRef.current.getZoom();
      if (typeof currentZoom === "number" && currentZoom > 14) {
        mapRef.current.setZoom(14);
      }
    }, 0);
  }, [focusPoints, isLoaded]);

  const mapOptions = useMemo(
    () => ({
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      clickableIcons: false,
      gestureHandling: "greedy",
    }),
    []
  );

  if (!googleMapsKey) {
    return (
      <div className="relative flex h-screen items-center justify-center overflow-hidden bg-white p-4 text-center text-sm text-slate-600">
        Add VITE_GOOGLE_MAPS_API_KEY to frontend/.env and restart the frontend server.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="relative flex h-screen items-center justify-center overflow-hidden bg-white p-4 text-sm text-slate-600">
        Loading Google Map...
      </div>
    );
  }

  return (
    <div className="relative h-screen overflow-hidden bg-white">
      <button
        type="button"
        onClick={onUseLiveGps}
        disabled={gpsLoading}
        aria-label="Use live GPS as source"
        title="Use live GPS as source"
        className="absolute bottom-[88px] right-[18px] z-[500] grid h-10 w-10 place-items-center rounded-full bg-white text-slate-600 shadow-md shadow-slate-900/20 transition hover:text-sky-600 disabled:opacity-70"
      >
        {gpsLoading ? <Loader2 size={19} className="animate-spin" /> : <LocateFixed size={19} />}
      </button>
      <GoogleMap
        mapContainerClassName="h-full w-full"
        defaultCenter={bangladeshCenter}
        defaultZoom={bangladeshZoom}
        options={mapOptions}
        onLoad={(mapInstance) => {
          mapRef.current = mapInstance;
          mapInstance.setCenter(bangladeshCenter);
          mapInstance.setZoom(bangladeshZoom);
          window.setTimeout(() => {
            if (!window.google?.maps) return;
            window.google.maps.event.trigger(mapInstance, "resize");
            mapInstance.setCenter(bangladeshCenter);
          }, 0);
        }}
        onClick={(event) => {
          if (!event.latLng) return;
          const point = {
            lat: event.latLng.lat(),
            lng: event.latLng.lng(),
          };
          if (activePickField === "source") setSource(point);
          else if (activePickField === "destination") setDestination(point);
          else if (!source) setSource(point);
          else setDestination(point);
        }}
      >
        {source && (
          <MarkerF
            position={{ lat: source.lat, lng: source.lng }}
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: "#ffffff",
              fillOpacity: 1,
              strokeColor: "#5f6b7a",
              strokeWeight: 6,
            }}
          />
        )}
        {destination && (
          <MarkerF
            position={{ lat: destination.lat, lng: destination.lng }}
            icon={{
              path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z M12 11.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z",
              scale: 1.55,
              fillColor: "#ef4444",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 1.5,
              anchor: new window.google.maps.Point(12, 22),
            }}
          />
        )}

        {alternatives
          ?.filter((r) => r.route_id !== selectedRouteId)
          .map((route) =>
            route.segments.map((segment, idx) => (
              <PolylineF
                key={`alt-${route.route_id}-${segment.segment_id}-${idx}`}
                path={segment.coordinates.map((point) => ({ lat: point[1], lng: point[0] }))}
                options={{ strokeColor: "#94a3b8", strokeWeight: 4, strokeOpacity: 0.6 }}
              />
            ))
          )}

        {selectedSegments?.map((segment, idx) => (
          <PolylineF
            key={`optimal-${segment.segment_id}-${idx}`}
            path={segment.coordinates.map((point) => ({ lat: point[1], lng: point[0] }))}
            options={{
              strokeColor: congestionColor[segment.congestion_level] || "#06b6d4",
              strokeWeight: 8,
              strokeOpacity: 0.95,
            }}
          />
        ))}

        {vehiclePosition && (
          <MarkerF
            position={vehiclePosition}
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 5,
              fillColor: "#22d3ee",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 1.5,
            }}
          />
        )}
      </GoogleMap>
    </div>
  );
}
