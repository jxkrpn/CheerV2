import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { ModalProvider } from "@/providers/ModalContext";
import { useThemes } from "@/hooks/theme";
import { SeatPosProvider } from "@/providers/SeatPosContext";
import { RealtimeProvider } from "@/providers/RealtimeContext";
import { initialWindowMetrics, SafeAreaProvider } from "react-native-safe-area-context";
import { LayoutProvider } from "@/providers/LayoutContext";
import { AuthProvider } from "@/providers/AuthContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StatusBar hidden={true} />

      <LayoutProvider>
        <ModalProvider>
          <AuthProvider>
            <SeatPosProvider>
              <RealtimeProvider>
                <MainApp />
              </RealtimeProvider>
            </SeatPosProvider>
          </AuthProvider>
        </ModalProvider>
      </LayoutProvider>
    </SafeAreaProvider>
  );
}

function MainApp() {
  const theme = useThemes();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        animation: "ios_from_right",
        contentStyle: {
          backgroundColor: theme.background,
        },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="PlateType" />
      <Stack.Screen name="Display" />
      <Stack.Screen name="Info" options={{ animation: "ios_from_left" }} />
      <Stack.Screen name="Settings" options={{ animation: "ios_from_left" }} />
    </Stack>
  );
}
