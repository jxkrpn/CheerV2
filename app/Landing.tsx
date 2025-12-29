import {
  Keyboard,
  ScrollView,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { buttonStyles, screenStyles, textStyles, useStyles } from "@/hooks/styles";
import { InfoPanel } from "@/components/InfoPanel";
import { MyButton } from "@/components/Buttons";
import { useThemes } from "@/hooks/theme";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import { Image } from "expo-image";
import { useModal } from "@/providers/ModalContext";
import { SplashScreen } from "expo-router";

export default function Landing({
  onSubmit,
}: {
  onSubmit: (pubKey: string) => Promise<void>;
}) {
  const [step, setStep] = useState<"info" | "login">("info");
  const [busy, setBusy] = useState(false);
  const { HideToast } = useModal();

  const onLoggedIn = useCallback(
    async (pubKey: string) => {
      setBusy(true);
      try {
        await onSubmit(pubKey);
      } finally {
        setBusy(false);
      }
    },
    [onSubmit]
  );

  useEffect(() => {
    HideToast();
    SplashScreen.hideAsync();
  }, []);
  const S_text = useStyles(textStyles);
  const S_screen = useStyles(screenStyles);
  const S_button = useStyles(buttonStyles);
  return (
    <View style={[S_screen.screen_container, S_screen.bg]}>
      {step === "info" ? (
        <ScrollView contentContainerStyle={{ alignSelf: "center" }}>
          <Animated.View exiting={FadeOutUp.duration(250)}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
              <View style={S_screen.container}>
                <InfoPanel />
                <MyButton
                  styles={[S_button.gray, S_button.next]}
                  onPress={() => setStep("login")}
                >
                  <Text style={S_text.go_label}>Next</Text>
                </MyButton>
              </View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </ScrollView>
      ) : (
        <LogIn onSuccess={onLoggedIn} busy={busy} />
      )}
    </View>
  );
}

function LogIn({
  onSuccess,
  busy = false,
}: {
  onSuccess: (token: string) => Promise<void>;
  busy?: boolean;
}) {
  const theme = useThemes();
  const [pswd, setPswd] = useState<string>("");

  const logIn = useCallback(async () => {
    await onSuccess(pswd);
  }, [onSuccess, pswd]);

  const S_screen = useStyles(screenStyles);
  const S_button = useStyles(buttonStyles);
  const S_text = useStyles(textStyles);
  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      style={[S_screen.screen_container, S_screen.bg]}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={S_screen.container}>
          <Image
            source={require("../assets/images/transparent.png")}
            style={{ height: 220, aspectRatio: 1 }}
          />
          <TextInput
            placeholder="key"
            value={pswd}
            autoCorrect={false}
            importantForAutofill="no"
            onChangeText={setPswd}
            placeholderTextColor={theme.placeholder || "#777777"}
            editable={!busy}
            style={[S_button.key, S_button.gray]}
          />
          <MyButton onPress={logIn} styles={S_button.next}>
            <Text style={S_text.go_label}>{busy ? "Checking…" : "Log In"}</Text>
          </MyButton>
        </View>
      </TouchableWithoutFeedback>
    </Animated.View>
  );
}
