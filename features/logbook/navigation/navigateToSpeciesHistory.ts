import {
  CommonActions,
  NavigationProp,
  ParamListBase,
} from "@react-navigation/native";
import { Species, TrophyCaseSpeciesItem } from "types";

export function speciesToTrophyCaseItem(species: Species): TrophyCaseSpeciesItem {
  return {
    speciesId: species.id,
    name: species.name,
    scientificName: species.scientificName ?? null,
    image: species.image,
    group: species.group ?? null,
    isFavorite: species.isFavorite,
    totalCaught: 0,
    personalBestLength: null,
    lengthUnits: species.lengthUnits ?? "in",
  };
}

function navigatorWithRoute(
  navigation: NavigationProp<ParamListBase>,
  routeName: string,
) {
  let current: NavigationProp<ParamListBase> | undefined = navigation;
  while (current) {
    const state = current.getState();
    if (state?.routeNames?.includes(routeName)) {
      return current;
    }
    current = current.getParent();
  }
  return navigation;
}

export function navigateToSpeciesHistory(
  navigation: NavigationProp<ParamListBase>,
  species: Species,
) {
  const tabNavigation = navigatorWithRoute(navigation, "Logbook");
  const tabState = tabNavigation.getState();
  const speciesItem = speciesToTrophyCaseItem(species);

  if (!tabState?.routes?.length) {
    tabNavigation.dispatch(
      CommonActions.navigate({
        name: "Logbook",
        params: {
          screen: "SpeciesHistory",
          params: { species: speciesItem },
        },
      }),
    );
    return;
  }

  const routes = tabState.routes.map((route) => {
    if (route.name !== "Logbook") {
      return route;
    }
    return {
      ...route,
      state: {
        index: 1,
        routes: [
          { name: "Logbook" },
          { name: "SpeciesHistory", params: { species: speciesItem } },
        ],
      },
    };
  });

  const logbookIndex = routes.findIndex((route) => route.name === "Logbook");

  tabNavigation.dispatch({
    ...CommonActions.reset({
      ...tabState,
      index: logbookIndex >= 0 ? logbookIndex : tabState.index,
      routes,
    }),
  });
}