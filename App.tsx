import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./global.css";
import "./src/i18n"; // tu inicializacion de i18next
import { RootNavigator } from "./src/navigation/RootNavigator";

export default function App() {
  return (
    <SafeAreaProvider>
      <RootNavigator />
    </SafeAreaProvider>
  );
}
