import { ADMIN_EMAILS } from "../../../lib/config.js";

export const isAdminEmail = (email = "") =>
  ADMIN_EMAILS.includes(String(email).trim().toLowerCase());

export const isAdminUser = (user) => isAdminEmail(user?.email);
