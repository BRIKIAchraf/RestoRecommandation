import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useUserStore } from "../store/userStore";
import { View } from "react-native";
import { Colors } from "../constants/Colors";

export default function RootLayout() {
  const { themeMode } = useUserStore();

  return (
    <View style={{ flex: 1, backgroundColor: Colors[themeMode].background }}>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </View>
  );
}
