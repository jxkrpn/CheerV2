import { useMemo } from "react";
import { StyleSheet } from "react-native";

import { useThemes } from "./theme";
import { useLayout, type T_Layout } from "@/providers/LayoutContext";

type T_Theme = ReturnType<typeof useThemes>;

export function useStyles<T>(
  createStyle: (theme: ReturnType<typeof useThemes>, layouts: T_Layout) => T
): T {
  const theme = useThemes();
  const { layouts } = useLayout();

  const styles = useMemo(
    () => createStyle(theme, layouts),
    [theme, createStyle, layouts]
  );
  return styles;
}

function ThemeErr(theme: T_Theme) {
  console.error("-styles.ts : Theme or theme is undefined!", theme);
}

const Sizes = {
  buttonWidth: 240,
  buttonHeight: 92,
};

export const screenStyles = (theme: T_Theme, layouts: T_Layout) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    screen_container: {
      alignItems: "center",
      width: "100%",
      maxWidth: 800,
      minWidth: 400,
      flex: 1,
      paddingTop: layouts.padTop,
    },
    container: {
      alignItems: "center",
      width: "100%",
      maxWidth: 800,
      minWidth: 400,
    },
    screen: {
      flex: 1,
      paddingTop: layouts.padTop,
    },
    screen_no_flex: {
      paddingTop: layouts.padTop,
    },
    lnbreak: {
      minWidth: 300,
      alignItems: "center",
      borderBottomWidth: 2,
      borderColor: theme.gray_input,
    },
    bg: {
      backgroundColor: theme.background,
    },
  });
};

export const pixelStyles = (theme: T_Theme, layouts: T_Layout) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    x1_pixel: {
      width: 300,
      height: 300,
      borderRadius: 48,
      borderWidth: 6,
      borderColor: theme.alert_ok,
      marginBottom: 4,
    },
    x1_name: {
      fontSize: 48,
      color: theme.text,
      fontFamily: "THSrBold",
      textAlign: "center",
    },
    x20_row: {
      flexDirection: "row",
      justifyContent: "center",
    },
    x20_pixel: {
      width: 68,
      height: 72,
      borderRadius: 8,
      borderWidth: 3,
      borderColor: "#777777",
      margin: 2,
      alignItems: "center",
      justifyContent: "center",
    },
    x20_text: {
      fontFamily: "SGTMid",
      fontSize: 28,
    },
    headerBar: {
      backgroundColor: theme.background,
      zIndex: 2,
    },
    headerBlock: {
      alignItems: "center",
      paddingTop: layouts.padTop,
    },
    btnRow: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
    },
    button: {
      paddingHorizontal: 24,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: theme.gray_border,
      backgroundColor: theme.gray_input,
      marginVertical: 6,
    },

    text_button: {
      color: theme.text,
      fontFamily: "SGTMid",
      fontSize: 24,
    },
  });
};
export const textStyles = (theme: T_Theme) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    plate_unselected: {
      color: theme.text,
      fontSize: 72,
      fontFamily: "SGTsmBold",
    },
    label: {
      color: theme.text,
      fontSize: 38,
      fontFamily: "SGTsmBold",
      textAlign: "center",
    },
    input_label: {
      color: theme.text,
      fontSize: 20,
      fontFamily: "SGTReg",
      textAlign: "center",
    },

    go_label: {
      color: theme.text,
      fontSize: 30,
      fontFamily: "SGTMid",
      textAlign: "center",
    },
    plate_go: {
      color: theme.text,
      fontFamily: "SGTMid",
      fontSize: 36,
    },
  });
};
export const buttonStyles = (theme: T_Theme) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    pink: {
      backgroundColor: theme.pink_input,
      borderColor: theme.pink_border,
    },
    blue: {
      backgroundColor: theme.blue_input,
      borderColor: theme.blue_border,
    },
    gray: {
      backgroundColor: theme.gray_input,
      borderColor: theme.gray_border,
    },
    go: {
      backgroundColor: theme.gray_input,
      borderColor: theme.gray_border,
      borderWidth: 4,
      borderRadius: 20,
      width: Sizes.buttonWidth,
      height: Sizes.buttonHeight,
      justifyContent: "center",
      alignItems: "center",
      overflow: "visible",
    },
    input_field: {
      color: theme.text,
      fontSize: 36,
      borderWidth: 4,
      borderRadius: 20,
      fontFamily: "SGTMid",
      textAlign: "center",
      alignItems: "center",
      justifyContent: "center",
      width: Sizes.buttonWidth,
      height: Sizes.buttonHeight,
    },
    next: {
      backgroundColor: theme.gray_input,
      borderColor: theme.gray_border,
      borderWidth: 3,
      borderRadius: 20,
      width: Sizes.buttonWidth * 1.22,
      height: Sizes.buttonHeight * 0.7,
      justifyContent: "center",
      alignItems: "center",
      overflow: "visible",
      marginBottom: 40,
    },
    key: {
      color: theme.text,
      fontSize: 32,
      borderRadius: 12,
      fontFamily: "SGTMid",
      textAlign: "center",
      alignItems: "center",
      justifyContent: "center",
      width: Sizes.buttonWidth * 1.1,
      height: Sizes.buttonHeight * 0.9,
      marginVertical: 20,
    },
  });
};
export const plateStyles = (theme: T_Theme) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    unselect_button: {
      width: 280,
      height: 220,
      borderWidth: 8,
      borderRadius: 40,
      marginVertical: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    switcher: {
      width: 132,
      height: 76,
      borderWidth: 4,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      marginHorizontal: 10,
      overflow: "visible",
    },
    switcher_text: {
      fontSize: 28,
      color: theme.text,
      fontFamily: "SGTMid",
      textAlign: "center",
      width: "100%",
      paddingHorizontal: 4,
    },
  });
};

export const settingStyles = (theme: T_Theme) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    settings_subrow: {
      flexDirection: "row",
      justifyContent: "space-between",
      minWidth: 320,
      marginBottom: 12,
      paddingLeft: 24,
    },
    theme_icon: {
      position: "absolute",
      right: 30,
      zIndex: 100,
    },
    text_title: {
      color: theme.text,
      fontSize: 40,
      fontFamily: "SGTsmBold",
      textAlign: "center",
    },
    text_settings: {
      color: theme.text,
      fontSize: 22,
      fontFamily: "SGTReg",
    },
    text_subtext: {
      fontSize: 18,
      fontFamily: "SGTReg",
    },
    settings_row: {
      flexDirection: "row",
      justifyContent: "space-between",
      minWidth: 320,
      marginVertical: 16,
      alignItems: "center",
    },
    settings_button: {
      alignItems: "flex-start",
      minWidth: 320,
      flex: 1,
      paddingVertical: 16,
    },
    setttings_lnbreak: {
      minWidth: 300,
      alignItems: "center",
      borderBottomWidth: 2,
    },
  });
};

export const modalStyles = (theme: T_Theme) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    text_alert_title: {
      color: theme.text,
      fontFamily: "SGTMid",
      fontSize: 36,
    },
    text_alert_msg: {
      color: theme.text,
      fontFamily: "SGTReg",
      fontSize: 20,
      textAlign: "center",
      flexWrap: "wrap",
    },
    text_toast_title: {
      color: theme.text,
      fontFamily: "SGTMid",
      fontSize: 28,
    },
    text_toast_msg: {
      color: theme.text,
      fontFamily: "SGTReg",
      fontSize: 20,
      flexWrap: "wrap",
    },
    //
    alert_screen: {
      ...StyleSheet.absoluteFillObject,
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(0,0,0,0.5)",
    },
    alert_container: {
      backgroundColor: theme.gray_input,
      alignItems: "center",
      borderRadius: 20,
      justifyContent: "space-evenly",
      width: 310,
    },
    alert_ok: {
      backgroundColor: theme.alert_ok,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 20,
      paddingVertical: 12,
      width: 260,
    },
    alert_confirm: {
      backgroundColor: theme.alert_ok,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 20,
      paddingVertical: 12,
      width: 120,
    },
    toast_container: {
      backgroundColor: theme.toast_bg,
      borderColor: theme.alert_ok,
      borderWidth: 2,
      position: "absolute",
      alignSelf: "center",
      bottom: 40,
      width: 300,
      height: 120,
      zIndex: 20,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
  });
};
export const numpadStyles = (theme: T_Theme) => {
  if (!theme) ThemeErr(theme);

  return StyleSheet.create({
    base: {
      width: 80,
      height: 80,
      backgroundColor: theme.gray_input,
      margin: 6,
      borderRadius: 28,
      borderWidth: 4,
      borderColor: theme.gray_border,
      alignItems: "center",
      justifyContent: "center",
    },
    blank: {
      opacity: 0,
    },
    wrapper: {
      flexDirection: "row",
      flexWrap: "wrap",
      maxWidth: 360,
      maxHeight: 580,
      alignItems: "center",
      justifyContent: "center",
    },
    bottom_row: {
      marginTop: 8,
      marginHorizontal: 6,
      margin: 0,
    },
    text_num: {
      color: theme.text,
      fontFamily: "SGTReg",
      fontSize: 40,
    },
  });
};

export const imgStyles = (theme: T_Theme) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    img_size: {
      marginTop: 20,
      width: 240,
      height: 120,
    },
  });
};

export const realtimeStyles = (theme: T_Theme) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    list_wrapper: {
      paddingVertical: 4,
      backgroundColor: theme.toast_bg,
      width: 220,
      height: 80,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
    },
    text_detail: {
      color: theme.text,
      fontSize: 24,
      fontFamily: "SGTReg",
    },
  });
};

export const loginStyles = (theme: T_Theme, layouts: T_Layout) => {
  return StyleSheet.create({
    img: {
      height: 160,
      width: layouts.vw * 72,
      marginVertical: 12,
    },
  });
};

// export const iconStyles = (theme: T_Theme, layouts: T_Layout) => {
//   if (!theme) ThemeErr(theme);
//   return StyleSheet.create({
//     icon: {
//       position: "absolute",
//       right: layouts.iconSide,
//       zIndex: 100,
//       top: layouts.iconTop,
//     },
//     icon_left: {
//       position: "absolute",
//       left: layouts.iconSide,
//       zIndex: 100,
//       top: layouts.iconTop,
//     },
//     icon_back: {
//       position: "absolute",
//       zIndex: 100,
//       top: layouts.iconTop,
//       left: layouts.iconSide,
//     },
//     id_label: {
//       backgroundColor: theme.gray_input,
//       borderWidth: 2,
//       borderColor: theme.alert_ok,
//       position: "absolute",
//       alignItems: "center",
//       justifyContent: "center",
//       borderRadius: 8,
//       zIndex: 100,
//       top: layouts.iconTop,
//       right: layouts.padSide,
//       width: 200,
//       height: 216,
//       overflow: "hidden",
//     },
//     label_press: {
//       ...StyleSheet.absoluteFillObject,
//       justifyContent: "center",
//       alignItems: "center",
//     },
//     text_color: {
//       color: theme.text,
//     },
//     text_label: {
//       color: theme.text,
//       fontFamily: "SGTMid",
//       fontSize: 26,
//       paddingLeft: 2,
//     },
//     text_grid: {
//       color: theme.text,
//       fontFamily: "SGTMid",
//       fontSize: 24,
//     },
//     text_wrapper: {
//       flexDirection: "row",
//       alignItems: "center",
//       justifyContent: "center",
//     },
//     grid_bg: {
//       ...StyleSheet.absoluteFillObject,
//       zIndex: 200,
//     },
//     grid_wrapper: {
//       position: "absolute",
//       top: layouts.padTop,
//       right: layouts.padSide,
//       width: 200,
//       borderRadius: 12,
//       padding: 4,
//       borderWidth: 1,
//       overflow: "hidden",
//       zIndex: 300,
//       elevation: 16,
//       backgroundColor: theme.gray_input,
//       borderColor: theme.alert_ok,
//     },
//     grid: {
//       width: "100%",
//       aspectRatio: 1,
//       position: "relative",
//     },
//     gridCell: {
//       position: "absolute",
//       alignItems: "center",
//       justifyContent: "center",
//       backgroundColor: "transparent",
//       borderColor: theme.gray_border,
//     },
//     grid_blank: {
//       opacity: 0,
//       pointerEvents: "none",
//     },
//     grid_center: {
//       backgroundColor: "rgba(0,0,0,0.2)",
//     },
//     icon_move: {
//       color: theme.text,
//       alignSelf: "center",
//       fontSize: 24,
//     },
//   });
// };
export const iconStyles = (theme: T_Theme, layouts: T_Layout) => {
  if (!theme) ThemeErr(theme);
  return StyleSheet.create({
    icon: {
      position: "absolute",
      right: layouts.iconSide,
      zIndex: 100,
      top: layouts.iconTop,
    },
    icon_left: {
      position: "absolute",
      left: layouts.iconSide,
      zIndex: 100,
      top: layouts.iconTop,
    },
    icon_back: {
      position: "absolute",
      zIndex: 100,
      top: layouts.iconTop,
      left: layouts.iconSide,
    },

    id_card: {
      position: "absolute",
      top: layouts.iconTop,
      right: layouts.padSide,
      zIndex: 300,
      backgroundColor: theme.gray_input,
      borderWidth: 2,
      borderColor: theme.alert_ok,
      overflow: "hidden",
      borderRadius: 12,
    },
    id_cardClosed: {
      width: 92,
      height: 50,
    },
    id_cardOpen: {
      width: 200,
    },

    card_labelPress: {
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
    },
    card_labelRow: {
      height: 50,
      alignItems: "center",
      justifyContent: "center",
    },

    grid_bg: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.3)",
      zIndex: 250,
    },

    grid: { width: "100%" },
    grid_row: {
      flexDirection: "row",
    },
    gridCell: {
      flex: 1,
      aspectRatio: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "transparent",
      borderColor: theme.gray_border,
      borderRightWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    gridCellLastRow: { borderBottomWidth: 0 },
    gridCellLastCol: { borderRightWidth: 0 },
    grid_blank: {
      opacity: 0,
      pointerEvents: "none",
    },
    grid_center: {
      backgroundColor: "rgba(0,0,0,0.2)",
    },

    text_color: {
      color: theme.text,
    },
    text_label: {
      color: theme.text,
      fontFamily: "SGTMid",
      fontSize: 26,
    },
    text_grid: {
      color: theme.text,
      fontFamily: "SGTMid",
      fontSize: 24,
    },
    text_wrapper: { flexDirection: "row" },
    icon_move: {
      color: theme.text,
      alignSelf: "center",
      fontSize: 22,
      paddingLeft: 2,
    },
  });
};
