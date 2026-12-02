export const FEATURE_FLAG_KEYS = [
  "mobile_onboarding_v1",
  "mobile_research_ocean_v1",
  "mobile_research_bait_v1",
  "mobile_research_techniques_v1",
] as const;

export type FeatureFlagKey = (typeof FEATURE_FLAG_KEYS)[number];

export type FeatureFlagMap = Record<FeatureFlagKey, boolean>;

export type FeatureFlagsResponse = {
  flags: FeatureFlagMap;
};