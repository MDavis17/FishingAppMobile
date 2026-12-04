import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "react-native-paper";
import { RootStackParamList } from "types";
import Logbook from "../components/Logbook";
import SpeciesHistoryScreen from "../components/SpeciesHistoryScreen";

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
        name="SpeciesHistory"
        component={SpeciesHistoryScreen}
        options={{
          headerShown: true,
          headerTitle: "",
          headerBackTitle: "Back",
          ...primaryHeaderOptions,
        }}
      />
    </Stack.Navigator>
  );
}