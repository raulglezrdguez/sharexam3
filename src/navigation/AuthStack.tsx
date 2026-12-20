import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { AuthStackParamList } from "./types";
import { HeaderControls } from "../components/HeaderControls";

// Reemplaza por tus pantallas reales
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthStack = () => {
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerTitleAlign: "left",
        headerRight: () => <HeaderControls mode="auth" />,
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: t("auth.login", "Iniciar sesión") }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: t("auth.register", "Crear cuenta") }}
      />
    </Stack.Navigator>
  );
};
