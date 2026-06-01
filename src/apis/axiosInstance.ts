import axios from "axios";
import { mockAdapter } from "./mock";

// Mock mode: set VITE_USE_MOCK=true (e.g. in Vercel → Environment Variables) to
// serve the bundled snapshot under public/mock instead of hitting the live API.
const useMock = import.meta.env.VITE_USE_MOCK === "true";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  ...(useMock ? { adapter: mockAdapter } : {}),
});

if (useMock) {
  console.info("[mock] VITE_USE_MOCK=true — serving bundled snapshot from /mock");
}
