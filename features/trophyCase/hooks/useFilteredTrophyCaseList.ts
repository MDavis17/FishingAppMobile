import { useMemo } from "react";
import { TrophyCaseSpeciesItem } from "types";

export type TrophyCaseFavoritesFilter = "all" | "favorites";

export type TrophyCaseSort =
  | "pb_largest"
  | "pb_smallest"
  | "catches_most"
  | "catches_least";

export type TrophyCaseListFilters = {
  favoritesFilter: TrophyCaseFavoritesFilter;
  sort: TrophyCaseSort;
  speciesGroups: string[];
};

export const DEFAULT_TROPHY_CASE_FILTERS: TrophyCaseListFilters = {
  favoritesFilter: "all",
  sort: "pb_largest",
  speciesGroups: [],
};

type Options = {
  species: TrophyCaseSpeciesItem[];
  search: string;
  filters: TrophyCaseListFilters;
};

function comparePb(
  a: TrophyCaseSpeciesItem,
  b: TrophyCaseSpeciesItem,
  direction: "desc" | "asc",
): number {
  const aLen = a.personalBestLength;
  const bLen = b.personalBestLength;
  const aMissing = aLen == null;
  const bMissing = bLen == null;
  if (aMissing && bMissing) {
    return a.name.localeCompare(b.name);
  }
  if (aMissing) {
    return 1;
  }
  if (bMissing) {
    return -1;
  }
  const diff = aLen - bLen;
  if (diff === 0) {
    return a.name.localeCompare(b.name);
  }
  return direction === "desc" ? -diff : diff;
}

export default function useFilteredTrophyCaseList({
  species,
  search,
  filters,
}: Options) {
  return useMemo(() => {
    const query = search.trim().toLowerCase();
    let list = species;

    if (query) {
      list = list.filter((item) => item.name.toLowerCase().includes(query));
    }

    if (filters.favoritesFilter === "favorites") {
      list = list.filter((item) => item.isFavorite);
    }

    if (filters.speciesGroups.length > 0) {
      const groupSet = new Set(filters.speciesGroups.map((g) => g.toLowerCase()));
      list = list.filter((item) => {
        if (!item.group) {
          return false;
        }
        return groupSet.has(item.group.toLowerCase());
      });
    }

    const sorted = [...list];
    switch (filters.sort) {
      case "pb_largest":
        sorted.sort((a, b) => comparePb(a, b, "desc"));
        break;
      case "pb_smallest":
        sorted.sort((a, b) => comparePb(a, b, "asc"));
        break;
      case "catches_most":
        sorted.sort((a, b) => {
          const diff = b.totalCaught - a.totalCaught;
          return diff !== 0 ? diff : a.name.localeCompare(b.name);
        });
        break;
      case "catches_least":
        sorted.sort((a, b) => {
          const diff = a.totalCaught - b.totalCaught;
          return diff !== 0 ? diff : a.name.localeCompare(b.name);
        });
        break;
      default:
        break;
    }

    return sorted;
  }, [filters, search, species]);
}