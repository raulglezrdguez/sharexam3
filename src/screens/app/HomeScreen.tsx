import { View, Text } from "react-native";
import React, { useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { AppStackParamList } from "../navigation/types";
import { HeaderControls } from "../../components/HeaderControls";

type Props = {};

const HomeScreen = (props: Props) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => <HeaderControls mode="app" />,
    });
  }, [navigation]);

  return (
    <View>
      <Text className="text-black dark:text-white">HomeScreen</Text>
    </View>
  );
};

export default HomeScreen;
