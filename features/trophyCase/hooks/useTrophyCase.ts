import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { TrophyCaseResponse } from "types";
import { getTrophyCase } from "../api/getTrophyCase";

export default function useTrophyCase() {
  const [data, setData] = useState<TrophyCaseResponse | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (mode: "initial" | "refresh") => {
    if (mode === "initial") {
      setIsInitialLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setError(null);

    try {
      const response = await getTrophyCase();
      if (!response.ok) {
        throw new Error("Something went wrong");
      }
      setData(response.data as TrophyCaseResponse);
    } catch (e) {
      console.error("Error fetching trophy case:", e);
      setError("Could not load trophy case.");
    } finally {
      if (mode === "initial") {
        setIsInitialLoading(false);
      } else {
        setIsRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load("initial");
    }, [load]),
  );

  const refresh = useCallback(() => {
    load("refresh");
  }, [load]);

  const retry = useCallback(() => {
    load("initial");
  }, [load]);

  return {
    data,
    isInitialLoading,
    isRefreshing,
    error,
    refresh,
    retry,
  };
}