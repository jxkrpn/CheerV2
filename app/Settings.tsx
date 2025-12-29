import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from "react-native-reanimated";

import { useStyles, settingStyles, screenStyles, iconStyles } from "@/hooks/styles";
import { MyButton, SwitchButton } from "../components/Buttons";
import { FetchAndSaveJson, ClearFS, CheckAllData, createAllDir } from "@/utils/jsonFS";
import { useModal } from "@/providers/ModalContext";
import { useSP } from "@/providers/SeatPosContext";
import { useLayout } from "@/providers/LayoutContext";
import { useAuth } from "@/providers/AuthContext";

const AnimatedFeather = Animated.createAnimatedComponent(Feather);

export default function Settings() {
  const router = useRouter();

  const { isDarkTheme, toggleTheme } = useLayout();
  const { setSeatPos } = useSP();
  const { ShowAlert, MultiAlert, HideToast } = useModal();
  const { signOut } = useAuth();

  const [progress, setProgress] = useState<number>(0);

  const [themeLocked, setThemeLocked] = useState(false);
  const [localTheme, setLocalTheme] = useState(isDarkTheme);

  useEffect(() => {
    setLocalTheme(isDarkTheme);
  }, [isDarkTheme]);

  useEffect(() => {
    HideToast();
    async function load() {
      const state = await CheckAllData();
      setProgress(state ? 1 : 0);
    }
    load();
    createAllDir();
  }, []);

  const GoBack = useCallback(() => router.back(), [router]);

  const DeleteButton = useCallback(() => {
    MultiAlert({
      first: {
        title: "Alert",
        msg: "Delete all data?",
        theme: "Error",
      },
      delay: 0,
      second: {
        title: "Alert",
        msg: "Press again to confirm.",
        theme: "Error",
        func: DeleteAll,
      },
    });
  }, [MultiAlert]);

  const DownloadAll = useCallback(async () => {
    const ok = await FetchAndSaveJson(setProgress, ShowAlert);

    if (!ok) {
      ShowAlert({
        title: "Error",
        msg: "Download failed.\nCheck your connection.",
        theme: "Error",
      });
      return;
    }

    ShowAlert({
      title: "Success",
      msg: "Data downloaded.",
      theme: "Success",
    });
  }, [ShowAlert, setProgress]);

  const DeleteAll = useCallback(async () => {
    const fs_status = await ClearFS();
    await signOut();

    if (!fs_status) {
      ShowAlert({
        title: "Error",
        msg: "Error removing files.",
        theme: "Error",
      });
      return;
    }
    setSeatPos("", "");
    setProgress(0);
  }, [ShowAlert, setSeatPos]);

  const statusColor = useMemo(() => (progress ? "#278923" : "#F84F31"), [progress]);
  const pct = Math.min(progress * 100, 100);
  const statusText = `Status : ${pct.toPrecision(3)}%`;

  const themeProgress = useSharedValue(localTheme ? 1 : 0);

  const animTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startThemeAnimation = useCallback(
    (targetDark: boolean) => {
      themeProgress.value = withTiming(targetDark ? 1 : 0, {
        duration: 500,
        easing: Easing.inOut(Easing.exp),
      });

      if (animTimeoutRef.current) {
        clearTimeout(animTimeoutRef.current);
      }
      animTimeoutRef.current = setTimeout(() => {
        toggleTheme();
        HideToast();
        setThemeLocked(false);
        animTimeoutRef.current = null;
      }, 250);
    },
    [HideToast, toggleTheme, themeProgress]
  );

  const onToggleTheme = useCallback(() => {
    if (themeLocked) return;

    const nextLocal = !localTheme;
    setThemeLocked(true);
    setLocalTheme(nextLocal);

    startThemeAnimation(nextLocal);
  }, [localTheme, startThemeAnimation, themeLocked]);

  useEffect(() => {
    themeProgress.value = withTiming(localTheme ? 1 : 0, {
      duration: 400,
      easing: Easing.inOut(Easing.exp),
    });
  }, [localTheme, themeProgress]);

  const textStyle = useAnimatedStyle(() => {
    return {
      color: interpolateColor(themeProgress.value, [0, 1], ["#000000", "#FFFFFF"]),
    };
  });

  const borderStyle = useAnimatedStyle(() => {
    return {
      borderBottomColor: interpolateColor(
        themeProgress.value,
        [0, 1],
        ["#DCDCDC", "#333333"]
      ),
    };
  });

  const bgStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: interpolateColor(
        themeProgress.value,
        [0, 1],
        ["#F2F2F2", "#000000"]
      ),
    };
  });

  const S_screen = useStyles(screenStyles);
  const S_setting = useStyles(settingStyles);
  const S_icon = useStyles(iconStyles);

  function AnimatedText({
    children,
    style,
  }: {
    children: React.ReactNode;
    style?: any;
  }) {
    return <Animated.Text style={[style, textStyle]}>{children}</Animated.Text>;
  }

  function AnimatedLineBreak() {
    return <Animated.View style={[borderStyle, S_setting.setttings_lnbreak]} />;
  }

  return (
    <Animated.View style={[S_screen.screen_container, bgStyle]}>
      <TouchableOpacity onPress={GoBack} style={S_icon.icon}>
        <AnimatedFeather name="x" size={36} style={textStyle} />
      </TouchableOpacity>

      <View style={{ paddingBottom: 12 }}>
        <AnimatedText style={S_setting.text_title}>Settings</AnimatedText>
      </View>

      <View style={S_setting.settings_row}>
        <AnimatedText style={S_setting.text_settings}>Dark theme</AnimatedText>
        <SwitchButton val={localTheme} setVal={onToggleTheme} type="theme" />
      </View>
      <AnimatedLineBreak />

      <MyButton onPress={DownloadAll} styles={S_setting.settings_row}>
        <AnimatedText style={S_setting.text_settings}>Download Data</AnimatedText>
        <AnimatedFeather name="download" size={28} style={textStyle} />
      </MyButton>
      <View style={S_setting.settings_subrow} key={progress}>
        <Text style={[S_setting.text_subtext, { color: statusColor }]} key={progress}>
          {statusText}
        </Text>
      </View>
      <AnimatedLineBreak />

      <MyButton onPress={DeleteButton} styles={S_setting.settings_row}>
        <AnimatedText style={S_setting.text_settings}>Reset Data</AnimatedText>
        <AnimatedFeather name="trash" size={28} style={textStyle} />
      </MyButton>
      <AnimatedLineBreak />
    </Animated.View>
  );
}
