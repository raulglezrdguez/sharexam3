import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import type { AppStackParamList } from "./types";
import { HeaderControls } from "../components/HeaderControls";
import HomeScreen from "../screens/app/HomeScreen";
import ProfileScreen from "../screens/app/ProfileScreen";

const Stack = createNativeStackNavigator<AppStackParamList>();

export const AppStack = () => {
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerTitleAlign: "left",
        // headerRight: () => <HeaderControls mode="app" />,
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: t("header.exam", "Exams") }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: t("header.profile", "Profile"),
          headerRight: undefined, // Evita duplicar controles dentro del perfil
        }}
      />
    </Stack.Navigator>
  );
};
