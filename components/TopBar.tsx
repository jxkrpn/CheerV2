import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { TouchableOpacity, Pressable, Text, View, StyleSheet } from "react-native";

import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  interpolate,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useRouter } from "expo-router";

import Feather from "@expo/vector-icons/Feather";

import { iconStyles, useStyles } from "@/hooks/styles";
import { valLimit as lim } from "@/constants/constants";
import { useSP } from "@/providers/SeatPosContext";
import type { T_SeatPos } from "@/providers/SeatPosContext";

type IconType = {
  type: "x" | "settings" | "info";
  size: number;
  func: () => void;
};

export function Icon({ type, size, func }: IconType) {
  const S_icon = useStyles(iconStyles);
  return (
    <TouchableOpacity
      onPressIn={func}
      style={type === "info" ? S_icon.icon_left : S_icon.icon}
    >
      <Feather name={type} size={size} style={S_icon.text_color} />
    </TouchableOpacity>
  );
}

export function BackIcon() {
  const S_icon = useStyles(iconStyles);

  const { back } = useRouter();
  return (
    <TouchableOpacity
      onPressIn={() => {
        back();
      }}
      style={S_icon.icon_back}
      hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
    >
      <Feather name="chevron-left" size={44} style={S_icon.text_color} />
    </TouchableOpacity>
  );
}

//helper

const offsets: Array<{ row: -1 | 0 | 1; col: -1 | 0 | 1 }> = [
  { row: -1, col: 1 },
  { row: -1, col: 0 },
  { row: -1, col: -1 },
  { row: 0, col: 1 },
  { row: 0, col: 0 },
  { row: 0, col: -1 },
  { row: 1, col: 1 },
  { row: 1, col: 0 },
  { row: 1, col: -1 },
];

type axis = -1 | 0 | 1;

type Grid = {
  key: string;
  row: axis;
  col: axis;
  info: T_SeatPos | undefined;
};

function boundCheck(seat: number, pos: number) {
  return (
    seat >= lim.minSeat && seat <= lim.maxSeat && pos >= lim.minPos && pos <= lim.maxPos
  );
}

function buildGrid(center: T_SeatPos): Grid[] {
  const bs = center.seat.toUpperCase().charCodeAt(0);
  const bp = Number(center.position);
  return offsets.map(({ row, col }) => {
    const ns = bs + row;
    const np = bp - col;
    const ok = boundCheck(ns, np);
    return {
      key: (ok ? "v" : "b") + ns + "_" + np, // compact stable key
      row,
      col,
      info: ok ? { seat: String.fromCharCode(ns), position: String(np) } : undefined,
    };
  });
}

////comp

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
function IDComp() {
  const { seatPos, setSeatPos } = useSP();
  const [isOpen, setOpen] = useState(false);
  const grid = useMemo(() => buildGrid(seatPos), [seatPos.seat, seatPos.position]);

  const progress = useSharedValue(0);

  const gateRef = useRef(false);
  const gate = useCallback(<T extends any[]>(fn: (...args: T) => void) => {
    return (...args: T) => {
      if (gateRef.current) return;
      gateRef.current = true;
      try {
        fn(...args);
      } finally {
        setTimeout(() => (gateRef.current = false), 400);
      }
    };
  }, []);

  useEffect(() => {
    progress.value = withTiming(isOpen ? 1 : 0, {
      duration: 100,
      easing: Easing.inOut(Easing.cubic),
    });
  }, [isOpen, progress]);

  const onToggle = useMemo(() => gate(() => setOpen((p) => !p)), [gate]);
  const onClose = useMemo(() => gate(() => setOpen(false)), [gate]);
  const onSelect = useMemo(
    () =>
      gate((info: T_SeatPos) => {
        setSeatPos(info.seat, info.position);
        setOpen(false);
      }),
    [gate, setSeatPos]
  );

  const labelFade = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.2, 1], [1, 0, 0]),
  }));
  const gridFade = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.96 + 0.04 * progress.value }],
  }));
  const overlayAnim = useAnimatedStyle(() => ({ opacity: progress.value }));

  const S_icon = useStyles(iconStyles);
  return (
    <>
      <AnimatedPressable
        style={[S_icon.grid_bg, overlayAnim]}
        pointerEvents={isOpen ? "auto" : "none"}
        onPress={onClose}
      />

      <Animated.View
        layout={LinearTransition}
        style={[S_icon.id_card, isOpen ? S_icon.id_cardOpen : S_icon.id_cardClosed]}
      >
        {isOpen ? (
          <Animated.View layout={LinearTransition} style={[gridFade]}>
            <View style={S_icon.grid}>
              {[-1, 0, 1].map((row) => (
                <View key={row} style={S_icon.grid_row}>
                  {[-1, 0, 1].map((col) => {
                    const cell = grid.find((c) => c.row === row && c.col === col)!;
                    const blank = !cell.info;
                    return (
                      <Pressable
                        key={cell.key}
                        disabled={blank}
                        onPress={() => cell.info && onSelect(cell.info)}
                        style={[
                          S_icon.gridCell,
                          row === 1 && S_icon.gridCellLastRow,
                          col === 1 && S_icon.gridCellLastCol,
                          blank && S_icon.grid_blank,
                          row === 0 && col === 0 && S_icon.grid_center,
                        ]}
                      >
                        {!blank && (
                          <Text style={S_icon.text_grid}>
                            {cell.info!.seat}
                            {cell.info!.position}
                          </Text>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </Animated.View>
        ) : (
          <Pressable onPress={onToggle} style={S_icon.card_labelPress}>
            <Animated.View
              layout={LinearTransition}
              style={[S_icon.card_labelRow, labelFade]}
            >
              <View style={S_icon.text_wrapper}>
                <Text style={S_icon.text_label}>
                  {seatPos.seat}
                  {seatPos.position}
                </Text>
                <Feather name="move" style={S_icon.icon_move} />
              </View>
            </Animated.View>
          </Pressable>
        )}
      </Animated.View>
    </>
  );
}
// function IDComp() {
//   const { seatPos, setSeatPos } = useSP();

//   const [isOpen, setOpen] = useState(false);

//   const { layouts } = useLayout();

//   const grid = useMemo(
//     () => (isOpen ? buildGrid(seatPos) : []),
//     [isOpen, seatPos.seat, seatPos.position]
//   );
//   const expand = useSharedValue(0);
//   const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

//   const open = useCallback(() => {
//     if (timeoutRef.current) {
//       clearTimeout(timeoutRef.current);
//       timeoutRef.current = null;
//     }
//     setOpen(true);
//     expand.value = withTiming(1, {
//       duration: 240,
//       easing: Easing.out(Easing.cubic),
//     });
//   }, []);

//   const collapse = useCallback(() => {
//     if (timeoutRef.current) {
//       clearTimeout(timeoutRef.current);
//       timeoutRef.current = null;
//     }
//     expand.value = withTiming(0, {
//       duration: 200,
//       easing: Easing.inOut(Easing.cubic),
//     });
//     timeoutRef.current = setTimeout(() => {
//       setOpen(false);
//       timeoutRef.current = null;
//     }, 220);
//   }, []);

//   const labelAnim = useAnimatedStyle(() => ({
//     width: 90 + (200 - 90) * expand.value,
//     height: 48 + (216 - 64) * expand.value,
//     transform: [{ translateY: layouts.vh * 5 * expand.value }],
//   }));

//   const textAnim = useAnimatedStyle(() => ({
//     opacity: 1 - expand.value,
//   }));
//   const gridAnim = useAnimatedStyle(() => ({
//     opacity: expand.value,

//     transform: [
//       { scale: 0.96 + 0.05 * expand.value },
//       { translateY: layouts.vh * 5 * expand.value },
//     ],
//   }));

//   const S_icon = useStyles(iconStyles);
//   return (
//     <>
//       <Animated.View style={[S_icon.id_label, labelAnim]}>
//         {/*isOpen ? collapse : open*/}
//         <Pressable onPress={() => {}} style={S_icon.label_press}>
//           <Animated.View style={[textAnim, S_icon.text_wrapper]}>
//             <Text style={S_icon.text_label}>
//               {seatPos.seat}
//               {seatPos.position}
//             </Text>
//             <Feather name="move" style={S_icon.icon_move} />
//           </Animated.View>
//         </Pressable>
//       </Animated.View>
//       {isOpen && <Pressable style={S_icon.grid_bg} onPress={collapse} />}

//       {isOpen && (
//         <Animated.View style={[S_icon.grid_wrapper, gridAnim]}>
//           <View style={S_icon.grid}>
//             {grid.map((cell) => {
//               const t = ((cell.row + 1) * 100) / 3;
//               const l = ((cell.col + 1) * 100) / 3;
//               const blank = !cell.info;
//               return (
//                 <Pressable
//                   key={cell.key}
//                   disabled={blank}
//                   onPress={() => {
//                     if (!cell.info) return;
//                     setSeatPos(cell.info.seat, cell.info.position);
//                     collapse();
//                   }}
//                   style={[
//                     S_icon.gridCell,
//                     {
//                       top: `${t}%`,
//                       left: `${l}%`,
//                       width: "33.34%",
//                       height: "33.34%",
//                       borderRightWidth: cell.col === 1 ? 0 : StyleSheet.hairlineWidth,
//                       borderBottomWidth: cell.row === 1 ? 0 : StyleSheet.hairlineWidth,
//                     },
//                     blank && { opacity: 0, pointerEvents: "none" },
//                     cell.row === 0 &&
//                       cell.col === 0 && {
//                         backgroundColor: "rgba(0,0,0,0.2)",
//                       },
//                   ]}
//                 >
//                   {!blank && (
//                     <Text style={S_icon.text_grid}>
//                       {cell.info!.seat}
//                       {cell.info!.position}
//                     </Text>
//                   )}
//                 </Pressable>
//               );
//             })}
//           </View>
//         </Animated.View>
//       )}
//     </>
//   );
// }

export const IDLabel = React.memo(IDComp);
