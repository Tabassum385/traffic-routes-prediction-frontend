import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000,
});

export const getRoute = async (payload) => {
  const { data } = await api.post("/api/route", payload);
  return data;
};

export const predictTraffic = async (payload) => {
  const { data } = await api.post("/api/predict-traffic", payload);
  return data;
};

export const getModelMetrics = async () => {
  const { data } = await api.get("/api/model-metrics");
  return data;
};

export const getSampleTrafficData = async () => {
  const { data } = await api.get("/api/sample-traffic-data");
  return data;
};

export const getRecentRouteQueries = async () => {
  const { data } = await api.get("/api/recent-route-queries");
  return data;
};

export const getAlerts = async () => {
  const { data } = await api.get("/api/alerts");
  return data;
};

export const getActiveAlerts = async () => {
  const { data } = await api.get("/api/alerts/active");
  return data;
};

export const getDashboardReferenceData = async () => {
  const { data } = await api.get("/api/dashboard-reference-data");
  return data;
};

export const geocodeSearch = async (query) => {
  const { data } = await api.get("/api/geocode", { params: { query } });
  return data;
};

export const reverseGeocode = async (point) => {
  const { data } = await api.get("/api/reverse-geocode", {
    params: { lat: point.lat, lng: point.lng },
  });
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post("/api/auth/login", payload);
  return data;
};

export const signupUser = async (payload) => {
  const { data } = await api.post("/api/auth/signup", payload);
  return data;
};

export const updateUserProfile = async (payload) => {
  const { data } = await api.put("/api/auth/profile", payload);
  return data;
};
