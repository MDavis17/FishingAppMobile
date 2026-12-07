import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import UpcomingTripCard from "features/anglerHome/components/UpcomingTripCard";
import RecentTripCard from "features/anglerHome/components/RecentTripCard";

export default function Dashboard() {
  return (
    <View style={styles.wrapper}>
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