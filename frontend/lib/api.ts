
const LOCAL_API_URL = "http://127.0.0.1:8000";

const PRODUCTION_API_URL = "https://hr-intelligence-api.onrender.com";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || LOCAL_API_URL;
