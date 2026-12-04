import { Platform } from "react-native";
import { authenticatedFetch } from "common/api/request";
import type { FeatureFlagsResponse } from "../types";

export async function getFeatureFlags() {
  const platform = Platform.OS === "ios" ? "ios" : "android";
  return await authenticatedFetch(`feature-flags/?platform=${platform}`);
}

export function parseFeatureFlagsResponse(
  data: unknown
): FeatureFlagsResponse["flags"] | null {
  if (!data || typeof data !== "object" || !("flags" in data)) {
    return null;
  }
  const flags = (data as FeatureFlagsResponse).flags;
  if (!flags || typeof flags !== "object") {
    return null;
  }
  return flags as FeatureFlagsResponse["flags"];
}