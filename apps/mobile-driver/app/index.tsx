import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { useAuth } from "@/contexts/AuthContext";
import { Palette } from "@/constants/theme";

export default function Index() {
  const { isLoading, isAuthenticated } = useAuth();
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Palette.bg }}>
        <ActivityIndicator color={Palette.gold} size="large" />
      </View>
    );
  }
  if (isAuthenticated) return <Redirect href="/(tabs)/orders" />;
  return <Redirect href="/(auth)/phone" />;
}
