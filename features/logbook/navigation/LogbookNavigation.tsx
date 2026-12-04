import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TrophyCaseScreen from "features/trophyCase/components/TrophyCaseScreen";
import { useTheme } from "react-native-paper";
import { RootStackParamList } from "types";
import Logbook from "../components/Logbook";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function LogbookNavigation() {
  const theme = useTheme();

  const primaryHeaderOptions = {
    headerStyle: { backgroundColor: theme.colors.primary },
    headerTintColor: theme.colors.onPrimary,
    headerTitleStyle: { color: theme.colors.onPrimary },
  };

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Logbook" component={Logbook} />
      <Stack.Screen
        name="TrophyCase"
        component={TrophyCaseScreen}
        options={{
          headerShown: true,
          headerTitle: "Trophy Case",
          ...primaryHeaderOptions,
        }}
      />
    </Stack.Navigator>
  );
}