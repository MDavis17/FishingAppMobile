import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useAuth } from "common/context/AuthContext";
import {
  getFeatureFlags,
  parseFeatureFlagsResponse,
} from "features/featureFlags/api/getFeatureFlags";
import type {
  FeatureFlagKey,
  FeatureFlagMap,
} from "features/featureFlags/types";

const STORAGE_KEY = "feature-flags-v1";

const DEFAULT_FLAGS: FeatureFlagMap = {
  mobile_onboarding_v1: false,
  mobile_research_ocean_v1: false,
  mobile_research_bait_v1: false,
  mobile_research_techniques_v1: false,
};

function mergeWithDefaults(partial: Partial<FeatureFlagMap>): FeatureFlagMap {
  return { ...DEFAULT_FLAGS, ...partial };
}

function loadStoredFlags(raw: string | null): FeatureFlagMap {
  if (!raw) {
    return DEFAULT_FLAGS;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<FeatureFlagMap>;
    return mergeWithDefaults(parsed);
  } catch {
    return DEFAULT_FLAGS;
  }
}

interface FeatureFlagContextProps {
  flags: FeatureFlagMap;
  isReady: boolean;
}

const FeatureFlagContext = createContext<FeatureFlagContextProps>({
  flags: DEFAULT_FLAGS,
  isReady: false,
});

export const useFeatureFlags = () => useContext(FeatureFlagContext);

export function useFeatureFlag(key: FeatureFlagKey): boolean {
  const { flags } = useFeatureFlags();
  return flags[key];
}

export const FeatureFlagProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [flags, setFlags] = useState<FeatureFlagMap>(DEFAULT_FLAGS);
  const [isReady, setIsReady] = useState(false);
  const isRefreshing = useRef(false);

  const persistFlags = useCallback(async (next: FeatureFlagMap) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      console.warn("Failed to persist feature flags:", err);
    }
  }, []);

  const applyFlags = useCallback(
    async (next: FeatureFlagMap) => {
      setFlags(next);
      await persistFlags(next);
    },
    [persistFlags],
  );

  const resetFlags = useCallback(async () => {
    setFlags(DEFAULT_FLAGS);
    setIsReady(false);
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn("Failed to clear feature flags:", err);
    }
  }, []);

  const refreshFromApi = useCallback(
    async (options: { blockUntilReady: boolean }) => {
      if (!isAuthenticated || isRefreshing.current) {
        return;
      }
      isRefreshing.current = true;
      try {
        const response = await getFeatureFlags();
        if (response.ok) {
          const parsed = parseFeatureFlagsResponse(response.data);
          if (parsed) {
            await applyFlags(mergeWithDefaults(parsed));
          }
        }
      } catch (err) {
        console.warn("Feature flag refresh failed:", err);
      } finally {
        if (options.blockUntilReady) {
          setIsReady(true);
        }
        isRefreshing.current = false;
      }
    },
    [applyFlags, isAuthenticated],
  );

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!isAuthenticated) {
      void resetFlags();
      return;
    }

    let cancelled = false;
    (async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (!cancelled) {
        setFlags(loadStoredFlags(stored));
      }
      await refreshFromApi({ blockUntilReady: true });
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, refreshFromApi, resetFlags]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const onAppStateChange = (state: AppStateStatus) => {
      if (state === "active") {
        void refreshFromApi({ blockUntilReady: false });
      }
    };

    const subscription = AppState.addEventListener("change", onAppStateChange);
    return () => subscription.remove();
  }, [isAuthenticated, refreshFromApi]);

  const value = useMemo(() => ({ flags, isReady }), [flags, isReady]);

  return (
    <FeatureFlagContext.Provider value={value}>
      {children}
    </FeatureFlagContext.Provider>
  );
};
