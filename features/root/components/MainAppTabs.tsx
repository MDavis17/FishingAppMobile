import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "react-native-paper";
import AppHeader from "common/components/AppHeader";
import DashboardSettingsHeaderButton from "features/dashboard/components/DashboardSettingsHeaderButton";
import ResearchNavigation from "features/research/navigation/ResearchNavigation";
import TripsNavigation from "features/tripPlanner/navigation/TripsNavigation";
import DashboardNavigation from "features/dashboard/navigation/DashboardNavigation";
import LogbookNavigation from "features/logbook/navigation/LogbookNavigation";

const Tab = createBottomTabNavigator();

export default function MainAppTabs() {
  const theme = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === "Trips") {
            iconName = "calendar";
          } else if (route.name === "Research") {
            iconName = "book-open-variant";
          } else if (route.name === "Dashboard") {
            iconName = "view-dashboard";
          } else if (route.name === "Logbook") {
            iconName = "notebook";
          }

          return (
            <MaterialCommunityIcons
              name={iconName as any}
              size={size}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurface,
        tabBarStyle: { backgroundColor: theme.colors.surface },
        header: (props) => <AppHeader {...props} />,
        headerTintColor: theme.colors.onPrimary,
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardNavigation}
        options={{
          headerRight: ({ tintColor }) => (
            <DashboardSettingsHeaderButton tintColor={tintColor} />
          ),
        }}
      />
      <Tab.Screen name="Trips" component={TripsNavigation} />
      <Tab.Screen name="Research" component={ResearchNavigation} />
      <Tab.Screen name="Logbook" component={LogbookNavigation} />
    </Tab.Navigator>
  );
}
