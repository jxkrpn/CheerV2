import React, { SetStateAction, useCallback, useEffect, useMemo } from "react";
import { Pressable, View, Text } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
  interpolate,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { plateStyles, useStyles } from "@/hooks/styles";
import { useThemes } from "@/hooks/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type T_PlateTypeSwitch = {
  value: boolean;
  onChange: React.Dispatch<SetStateAction<boolean>>;
  firstText: string;
  secondText: string;
};

function PlateTypeComp({ value, onChange, firstText, secondText }: T_PlateTypeSwitch) {
  const theme = useThemes();
  const selection = useSharedValue(value ? 0 : 1);

  useEffect(() => {
    selection.value = withTiming(value ? 0 : 1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  }, [value, selection]);

  const S_plate = useStyles(plateStyles);

  const PinkAnimation = useAnimatedStyle(() => {
    const v = selection.value;
    return {
      backgroundColor: interpolateColor(
        v,
        [0, 1],
        [theme.pink_input, theme.gray_input]
      ),
      borderColor: interpolateColor(v, [0, 1], [theme.pink_border, theme.gray_border]),
      transform: [{ scale: interpolate(v, [0, 1], [1, 0.9]) }],
    };
  });

  const BlueAnimation = useAnimatedStyle(() => {
    const v = selection.value;
    return {
      backgroundColor: interpolateColor(
        v,
        [0, 1],
        [theme.gray_input, theme.blue_input]
      ),
      borderColor: interpolateColor(v, [0, 1], [theme.gray_border, theme.blue_border]),
      transform: [{ scale: interpolate(v, [0, 1], [0.9, 1]) }],
    };
  });

  const PinkTextAnim = useAnimatedStyle(() => {
    const v = selection.value;
    return {
      opacity: interpolate(v, [0, 1], [1, 0.6]),
      transform: [{ scale: interpolate(v, [0, 1], [1, 0.9]) }],
    };
  });

  const BlueTextAnim = useAnimatedStyle(() => {
    const v = selection.value;
    return {
      opacity: interpolate(v, [0, 1], [0.6, 1]),
      transform: [{ scale: interpolate(v, [0, 1], [0.9, 1]) }],
    };
  });

  const rowStyle = useMemo(() => ({ flexDirection: "row" as const }), []);

  return (
    <View style={rowStyle}>
      <AnimatedPressable
        onPress={() => onChange(true)}
        style={[S_plate.switcher, PinkAnimation]}
      >
        <Animated.Text
          style={[S_plate.switcher_text, PinkTextAnim]}
          numberOfLines={1}
          allowFontScaling={false}
        >
          {firstText}
        </Animated.Text>
      </AnimatedPressable>

      <AnimatedPressable
        onPress={() => onChange(false)}
        style={[S_plate.switcher, BlueAnimation]}
      >
        <Animated.Text
          style={[S_plate.switcher_text, BlueTextAnim]}
          numberOfLines={1}
          allowFontScaling={false}
        >
          {secondText}
        </Animated.Text>
      </AnimatedPressable>
    </View>
  );
}

export const PlateTypeSwitch = React.memo(PlateTypeComp);

type T_ColoredButtons = {
  onPress: () => void;
  value: boolean;
  text: string;
  styles: any;
  textStyles: any;
};

function ColoredButtonComp({
  onPress,
  value,
  text,
  styles,
  textStyles,
}: T_ColoredButtons) {
  const theme = useThemes();
  const colorAnimation = useSharedValue(value ? 0 : 1);
  const ScalePressed = useSharedValue(1);
  const OpacityPressed = useSharedValue(1);

  useEffect(() => {
    colorAnimation.value = withTiming(value ? 0 : 1, {
      duration: 600,
      easing: Easing.inOut(Easing.exp),
    });
  }, [value]);

  const ColorChange = useAnimatedStyle(() => {
    const bg = interpolateColor(
      colorAnimation.value,
      [0, 1],
      [theme.pink_input, theme.blue_input]
    );
    const br = interpolateColor(
      colorAnimation.value,
      [0, 1],
      [theme.pink_border, theme.blue_border]
    );
    return {
      backgroundColor: bg,
      borderColor: br,
      opacity: OpacityPressed.value,
      transform: [{ scale: ScalePressed.value }],
    };
  });
  const PressedIn = useCallback(() => {
    ScalePressed.value = withTiming(0.85, {
      duration: 250,
      easing: Easing.out(Easing.quad),
    });
    OpacityPressed.value = withTiming(0.8, { duration: 200 });
  }, []);
  const PressedOut = useCallback(() => {
    ScalePressed.value = withTiming(1, {
      duration: 200,
      easing: Easing.out(Easing.quad),
    });
    OpacityPressed.value = withTiming(1, { duration: 200 });
    onPress();
  }, [onPress]);
  return (
    <AnimatedPressable
      onPressIn={PressedIn}
      onPressOut={PressedOut}
      style={[styles, ColorChange]}
    >
      <Text style={textStyles}>{text}</Text>
    </AnimatedPressable>
  );
}

export const ColoredButton = React.memo(ColoredButtonComp);

type T_MyButton = {
  onPress: () => void;
  children: React.ReactNode;
  styles?: any;
  scale?: number;
  disabled?: boolean;
};

function MyButtonComp({
  onPress,
  children,
  styles,
  scale = 0.9,
  disabled = false,
}: T_MyButton) {
  const ScalePressed = useSharedValue(1);
  const OpacityPressed = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: OpacityPressed.value,
    transform: [{ scale: ScalePressed.value }],
  }));

  const PressIn = () => {
    ScalePressed.value = withTiming(scale, {
      duration: 250,
      easing: Easing.inOut(Easing.quad),
    });
    OpacityPressed.value = withTiming(0.6, { duration: 200 });
  };
  const PressOut = () => {
    ScalePressed.value = withTiming(1, {
      duration: 250,
      easing: Easing.inOut(Easing.quad),
    });
    OpacityPressed.value = withTiming(1, { duration: 150 });
  };

  return (
    <AnimatedPressable
      onPressIn={PressIn}
      onPress={onPress}
      onPressOut={PressOut}
      style={[animatedStyle, styles]}
      disabled={disabled}
    >
      {children}
    </AnimatedPressable>
  );
}

export const MyButton = React.memo(MyButtonComp);

//---------------

const toggleWidth = 68;
const toggleHeight = 40;
const thumbDiameter = toggleWidth - toggleHeight + 4;
const pad = (toggleHeight - thumbDiameter) / 2;
const iconSize = 20;

export function SwitchButton({
  val,
  setVal,
  type,
  isDark,
}: {
  val: boolean;
  setVal: React.Dispatch<SetStateAction<boolean>>;
  type: "theme" | "default";
  isDark?: boolean;
}) {
  const progress = useSharedValue(val ? 1 : 0);

  const themeprogress = useSharedValue(isDark ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(val ? 1 : 0, {
      duration: 1000,
      easing: Easing.out(Easing.exp),
    });
  }, [val]);

  useEffect(() => {
    if (isDark !== undefined) {
      themeprogress.value = withTiming(isDark ? 1 : 0, {
        duration: 500,
        easing: Easing.inOut(Easing.exp),
      });
    }
  }, [isDark]);

  function toggle() {
    setVal((prev) => !prev);
  }
  const thumbStyle = useAnimatedStyle(() => {
    const translateX = progress.value * (toggleWidth - thumbDiameter - pad * 2);
    return {
      transform: [{ translateX }],
    };
  });

  const container = useMemo(
    () =>
      ({
        width: toggleWidth,
        height: toggleHeight,
        borderRadius: toggleHeight / 2,
        position: "relative",
      } as const),
    []
  );

  const thumb = useMemo(
    () =>
      ({
        width: thumbDiameter,
        height: thumbDiameter,
        borderRadius: thumbDiameter / 2,
        position: "absolute",
        top: pad,
        left: pad,
        backgroundColor: "#FFFFFF",
      } as const),
    []
  );

  const bgColor = useAnimatedStyle(() => {
    let backgroundColor;
    if (type === "theme") {
      backgroundColor = interpolateColor(
        progress.value,
        [0, 1],
        ["#AAAAAA", "#333333"],
        "LAB"
      );
    } else {
      const offClrs = interpolateColor(
        themeprogress.value,
        [0, 1],
        ["#AAAAAA", "#333333"],
        "LAB"
      );

      backgroundColor = interpolateColor(
        progress.value,
        [0, 1],
        [offClrs, "#278923"],
        "LAB"
      );
    }

    return { backgroundColor };
  });
  const iconStyle = useMemo(
    () => ({
      position: "absolute" as const,
      top: thumbDiameter / 2 - pad - 1.5,
    }),
    []
  );
  const moonIconStyle = useAnimatedStyle(() => ({
    left: thumbDiameter / 2 + pad - 3,
    opacity: progress.value,
    transform: [
      {
        translateX: -progress.value * 10,
      },
    ],
  }));

  const sunIconStyle = useAnimatedStyle(() => ({
    right: thumbDiameter / 2 - pad - 3,
    opacity: 1 - progress.value,
    transform: [
      {
        translateX: -progress.value * 7,
      },
    ],
  }));

  return (
    <Pressable onPress={toggle}>
      <Animated.View style={[container, bgColor]}>
        <Animated.View style={[thumbStyle, thumb]} />
        {type === "theme" ? (
          <>
            <Animated.View style={[moonIconStyle, iconStyle]}>
              <Feather name="moon" size={iconSize} color="#FFFFFF" />
            </Animated.View>
            <Animated.View style={[sunIconStyle, iconStyle]}>
              <Feather name="sun" size={iconSize} color="#FFFFFF" />
            </Animated.View>
          </>
        ) : (
          <></>
        )}
      </Animated.View>
    </Pressable>
  );
}
