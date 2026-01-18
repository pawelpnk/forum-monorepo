import Constants from "expo-constants";
import { Platform } from "react-native";

export function getApiBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (envUrl) return envUrl;

  if (Platform.OS === "android") return "http://10.0.2.2:3000";
  return "http://localhost:3000";
}
