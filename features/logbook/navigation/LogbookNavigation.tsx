import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "types";
import Logbook from "../components/Logbook";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function LogbookNavigation() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Logbook" component={Logbook} />
    </Stack.Navigator>
  );
}