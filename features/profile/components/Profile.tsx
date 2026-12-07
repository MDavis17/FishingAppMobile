import TertiaryButton from "common/components/buttons/TertiaryButton";
import { useAuth } from "common/context/AuthContext";
import React from "react";
import { Alert, StyleSheet, View } from "react-native";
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
    justifyContent: "flex-end",
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
});