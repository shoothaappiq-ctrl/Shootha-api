import { Stack } from "expo-router";
import { SPLASH_BACKGROUND_GREEN } from "@/constants/colors";

export default function RegistrationLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: SPLASH_BACKGROUND_GREEN },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="otp" />
    </Stack>
  );
}
