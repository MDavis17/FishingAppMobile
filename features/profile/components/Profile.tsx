import TertiaryButton from "common/components/buttons/TertiaryButton";
import { useAuth } from "common/context/AuthContext";
import PreferencesSection from "./PreferencesSection";
import UserInfoSection from "./UserInfoSection";
import React from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Profile() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <UserInfoSection />
        <PreferencesSection />
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TertiaryButton
          icon="logout"
          textColor={theme.colors.error}
          onPress={handleLogout}
        >
          Log Out
        </TertiaryButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 20,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
});