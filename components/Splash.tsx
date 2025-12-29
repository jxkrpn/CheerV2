import { Text, ActivityIndicator, StyleSheet } from "react-native";

import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

type splash = {
  type: string;
  message: string;
};

export default function MySplash({ type, message }: splash) {
  return (
    <Animated.View
      entering={FadeIn.duration(600).springify()}
      exiting={FadeOut.duration(600).springify()}
      style={splashStyles.container}
    >
      <Text style={splashStyles.text}>{type}</Text>
      <Text style={splashStyles.text}>{message}</Text>
      <ActivityIndicator size="large" color="#fff" />
    </Animated.View>
  );
}

const splashStyles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: "#fff",
    fontSize: 32,
    textAlign: "center",
  },
});
