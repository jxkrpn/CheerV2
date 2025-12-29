import * as Font from "expo-font";

export const loadFonts = async (): Promise<boolean> => {
  try {
    await Font.loadAsync({
      SGTLight: require("../assets/fonts/SGTLight.ttf"),
      SGTReg: require("../assets/fonts/SGTReg.ttf"),
      SGTMid: require("../assets/fonts/SGTMid.ttf"),
      SGTsmBold: require("../assets/fonts/SGTsmBold.ttf"),
      THSrbn: require("../assets/fonts/THSarabun.ttf"),
      THSrBold: require("../assets/fonts/THSarabun_Bold.ttf"),
    });
    return true;
  } catch (err) {
    console.warn(err, "err in fontloading");
    return false;
  }
};
