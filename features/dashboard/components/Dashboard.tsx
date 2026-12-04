import React from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import UpcomingTripCard from "features/anglerHome/components/UpcomingTripCard";
import RecentTripCard from "features/anglerHome/components/RecentTripCard";
import { useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "types";

export default function Dashboard() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.subheader,
          {
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.outlineVariant,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.navigate("Settings")}
          accessibilityRole="button"
          accessibilityLabel="Settings"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons
            name="cog"
            size={24}
            color={theme.colors.onSurface}
          />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.cardContainer}>
          <UpcomingTripCard />
        </View>
        <View style={styles.cardContainer}>
          <RecentTripCard />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  subheader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 10,
    paddingBottom: 16,
  },
  cardContainer: {
    paddingVertical: 4,
  },
});
