import { useLayout } from "@/providers/LayoutContext";

export function useThemes() {
  const { isDarkTheme } = useLayout();
  if (isDarkTheme) {
    return darkTheme;
  } else {
    return lightTheme;
  }
}

//red : "#F84F31"
//green : "#278923"
const lightTheme = {
  text: "#000000",
  background: "#F2F2F2",
  placeholder: "#666666",
  pink_input: "#EEBED1",
  pink_border: "#CF488F",
  blue_input: "#BEC3EE",
  blue_border: "#3180E2",
  gray_input: "#DDDDDD",
  gray_border: "#424242",
  toast_bg: "#DADADA",
  alert_ok: "#CDCDCD",
};

const darkTheme = {
  text: "#FFFFFF",
  background: "#000000",
  placeholder: "#999999",
  pink_input: "#500724",
  pink_border: "#F373B6",
  blue_input: "#172554",
  blue_border: "#60A5FA",
  gray_input: "#414141",
  gray_border: "#DCDCDC",
  toast_bg: "#2A2A2A",
  alert_ok: "#515151",
};
