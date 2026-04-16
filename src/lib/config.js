// Centralized runtime config (Vite).
// Add these to `.env.local` (frontend):
// - VITE_AI_API_BASE=http://localhost:5050
// - VITE_ADMIN_EMAILS=admin@gmail.com,another@shop.com

export const AI_API_BASE =
  import.meta.env.VITE_AI_API_BASE?.trim() || "http://localhost:5050";

export const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || "admin@gmail.com")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);
