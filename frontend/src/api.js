
// Shared API base URL for the SENTRIX backend.
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://sentrix-backend-fy63.onrender.com"
).replace(/\/+$/, "");
