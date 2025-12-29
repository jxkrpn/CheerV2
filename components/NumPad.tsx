import { memo, SetStateAction, useCallback } from "react";
import { View, Text } from "react-native";

import { Feather } from "@expo/vector-icons";

import { numpadStyles, useStyles } from "@/hooks/styles";

import { MyButton } from "./Buttons";

const Keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "bl", "0", "bk"] as const;

type T_keys = (typeof Keys)[number];

function NumPadComp({
  setVal,
  maxLen = 3,
}: {
  setVal: React.Dispatch<SetStateAction<string>>;
  maxLen?: number;
}) {
  const keyPress = useCallback(
    (key: T_keys) => {
      if (key === "bk") {
        setVal((prev) => (prev.length ? prev.slice(0, -1) : prev));
        return;
      }
      if (key === "bl") return;
      setVal((prev) => (prev.length < maxLen ? prev + key : prev));
    },
    [setVal, maxLen]
  );

  const S_numpad = useStyles(numpadStyles);

  return (
    <View style={S_numpad.wrapper}>
      {Keys.map((key) => {
        const blank = key === "bl";
        const backspace = key === "bk";
        const bottomRow = key === "0" || blank || backspace;
        if (blank) {
          return (
            <View
              key={`n-${key}`}
              style={[S_numpad.base, S_numpad.bottom_row, S_numpad.blank]}
            />
          );
        }
        return (
          <KeyButton
            key={`${key}`}
            Keys={key}
            onPress={keyPress}
            isBottomRow={bottomRow}
            styles={S_numpad}
          />
        );
      })}
    </View>
  );
}

const KeyButton = memo(function KeyButton({
  Keys,
  onPress,
  isBottomRow,
  styles: S,
}: {
  Keys: T_keys;
  onPress: (c: T_keys) => void;
  isBottomRow: boolean;
  styles: ReturnType<typeof numpadStyles>;
}) {
  const isBack = Keys === "bk";
  return (
    <MyButton onPress={() => onPress(Keys)}>
      <View style={[S.base, isBottomRow && S.bottom_row]}>
        {isBack ? (
          <Feather name="chevron-left" size={52} style={S.text_num} />
        ) : (
          <Text style={S.text_num}>{Keys}</Text>
        )}
      </View>
    </MyButton>
  );
});

export const NumPad = memo(
  NumPadComp,
  (prev, next) => prev.maxLen === next.maxLen && prev.setVal === next.setVal
);
