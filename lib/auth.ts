import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { appConfig } from "@/lib/config";

export const DASHBOARD_AUTH_COOKIE = "xhs_radar_access";

export function getAdminAccessKey() {
  if (!appConfig.adminAccessKey && process.env.NODE_ENV === "production") {
    throw new Error("Missing ADMIN_ACCESS_KEY environment variable.");
  }

  return appConfig.adminAccessKey || "dev-local-access-key";
}

export function isDashboardAuthed() {
  return cookies().get(DASHBOARD_AUTH_COOKIE)?.value === getAdminAccessKey();
}

export function requireDashboardAuth() {
  if (!isDashboardAuthed()) {
    redirect("/login");
  }
}
