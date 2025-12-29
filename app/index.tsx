import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Text,
  TextInput,
  View,
  TouchableWithoutFeedback,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
} from "react-native";

import { SplashScreen, useFocusEffect, useRouter } from "expo-router";

import {
  buttonStyles,
  screenStyles,
  textStyles,
  useStyles,
} from "@/hooks/styles";

import { useThemes } from "@/hooks/theme";
import { useModal } from "@/providers/ModalContext";
import { MyButton } from "../components/Buttons";
import { Icon } from "../components/TopBar";
import { GetAsync, SaveAsync } from "@/utils/dataUtils";
import { useSP } from "@/providers/SeatPosContext";
import { hasOfflineAccess } from "@/utils/access";
import { useAuth } from "@/providers/AuthContext";

export default function Index() {
  const { seatPos, setSeatPos } = useSP();
  const [seat, setSeat] = useState<string>("");
  const [position, setPos] = useState<string>("");

  const router = useRouter();
  const theme = useThemes();
  const { signOut } = useAuth();
  const { ShowAlert, ShowToast } = useModal();

  const navLockRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      navLockRef.current = false;
      return () => (navLockRef.current = false);
    }, []),
  );

  useEffect(() => {
    SplashScreen.hideAsync();
    let alive = true;

    const checkOfflineAccess = async () => {
      const ok = await hasOfflineAccess();
      if (!ok && alive) {
        ShowAlert({
          title: "Error",
          msg: "Access denied.\nDate not in range.",
          theme: "Error",
        });
        await signOut();
      }
    };

    const timer = setTimeout(checkOfflineAccess, 500);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  async function fallback() {
    const s = await GetAsync("seat");
    const p = await GetAsync("position");
    if (s !== null) setSeat(s);
    if (p != null) setPos(p);
  }

  useEffect(() => {
    ShowToast({
      title: "Hello!",
      msg: "Please download data in the settings icon above.",
      duration: 8000,
    });
    fallback();
  }, [ShowToast]);

  useEffect(() => {
    if (seatPos) {
      if (seatPos.seat !== seat) setSeat(seatPos.seat || "");
      if (seatPos.position !== position) setPos(seatPos.position || "");
    }
  }, [seatPos]);

  const navHandler = useCallback(
    (dest: "/PlateType" | "/RealTime") => {
      if (navLockRef.current) return;
      navLockRef.current = true;
      router.navigate(dest);
    },
    [router],
  );

  const posNum = useMemo(() => Number(position), [position]);
  const isValid = useMemo(() => {
    return (
      seat !== "" &&
      seat !== "Z" &&
      Number.isFinite(posNum) &&
      posNum >= 1 &&
      posNum <= 50
    );
  }, [seat, posNum]);

  const seatChange = useCallback(
    (val: string) => {
      const clean = val
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .slice(0, 1);
      if (clean !== seat) setSeat(clean);
    },
    [seat],
  );

  const posChange = useCallback(
    (val: string) => {
      const clean = val.replace(/[^0-9]/g, "").slice(0, 2);
      if (clean !== position) setPos(clean);
    },
    [position],
  );

  const saveSeat = useCallback(() => SaveAsync("seat", seat), [seat]);
  const savePos = useCallback(
    () => SaveAsync("position", position),
    [position],
  );

  const Proceed = useCallback(
    async (where: "/PlateType" | "/RealTime") => {
      if (isValid) {
        setSeatPos(seat, position);
        navHandler(where);
        return;
      }
      const ok = await hasOfflineAccess();
      if (!ok) {
        ShowAlert({
          title: "Error",
          msg: "App currently disabled.",
          theme: "Error",
        });
        return;
      }
      if (!isValid) {
        ShowAlert({
          title: "Error",
          msg: "Invalid seat / position.",
          theme: "Error",
        });
        return;
      }

      setSeatPos(seat, position);
    },
    [ShowAlert, isValid, navHandler, position, seat, setSeatPos],
  );

  const GoSetting = useCallback(() => router.navigate("/Settings"), [router]);
  const GoInfo = useCallback(() => router.navigate("/Info"), [router]);

  const S_screen = useStyles(screenStyles);
  const S_text = useStyles(textStyles);
  const S_button = useStyles(buttonStyles);

  return (
    <View style={S_screen.screen_container}>
      <Icon type="settings" size={32} func={GoSetting} />
      <Icon type="info" size={32} func={GoInfo} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, width: "100%" }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={S_screen.container}>
            <Text style={S_text.label}>Welcome to{"\n"} SK-Cheer App</Text>
            <Text style={S_text.input_label}>Row</Text>
            <TextInput
              placeholder={"A - Y"}
              maxLength={1}
              value={seat}
              onBlur={saveSeat}
              autoCorrect={false}
              importantForAutofill="no"
              onChangeText={seatChange}
              autoCapitalize="characters"
              placeholderTextColor={theme.placeholder || "#777777"}
              style={[S_button.input_field, S_button.pink]}
            />
            <Text style={S_text.input_label}>Seat No.</Text>
            <TextInput
              placeholder={"1 - 50"}
              maxLength={2}
              value={position}
              onBlur={savePos}
              autoCorrect={false}
              importantForAutofill="no"
              onChangeText={posChange}
              placeholderTextColor={theme.placeholder || "#777777"}
              style={[S_button.input_field, S_button.blue]}
              keyboardType="number-pad"
            />
            <MyButton
              onPress={() => Proceed("/PlateType")}
              scale={0.85}
              styles={[S_button.go, { marginVertical: 24 }]}
            >
              <Text style={S_text.go_label}>Let's Go!</Text>
            </MyButton>
            <MyButton
              onPress={() => Proceed("/RealTime")}
              scale={0.85}
              styles={S_button.go}
            >
              <Text style={S_text.go_label}>Online Mode</Text>
            </MyButton>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </View>
  );
}
