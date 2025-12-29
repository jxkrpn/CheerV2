import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useMemo,
  useCallback,
} from "react";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SplashScreen } from "expo-router";

import MySplash from "../components/Splash";
import { loadFonts } from "@/hooks/loadFonts";
import { GetAsync, SaveAsync } from "@/utils/dataUtils";
import { useWindowDimensions } from "react-native";

export type T_Layout = {
  width: number;
  height: number;
  vw: number;
  vh: number;
  top: number;
  padTop: number;
  iconTop: number;
  padSide: number;
  iconSide: number;
};

type T_LayoutContext = {
  isDarkTheme: boolean;
  toggleTheme: () => void;
  layouts: T_Layout;
  layoutReady: boolean;
};

const LayoutContext = createContext<T_LayoutContext | null>(null);

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [isDarkTheme, setDarkTheme] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    SplashScreen.preventAutoHideAsync();
    let cancelled = false;

    async function loadProviders() {
      try {
        const [_, storedTheme] = await Promise.all([
          loadFonts().catch(() => false),
          GetAsync("theme").catch(() => null),
        ]);
        const nextTheme = storedTheme === "false" ? false : true;
        if (!cancelled) setDarkTheme(nextTheme);
      } catch (err) {
        console.warn(err, "err loading app provider --appContext");
      } finally {
        if (!cancelled) {
          setIsReady(true);
        }
      }
    }
    loadProviders();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setDarkTheme((prev) => {
      const next = !prev;
      SaveAsync("theme", String(next)).catch((e) =>
        console.warn("--appCtx Failed to save theme:", e)
      );
      return next;
    });
  }, []);

  const safeInsets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const layouts = useMemo<T_Layout>(() => {
    const top = safeInsets.top;
    const bottom = safeInsets.bottom;
    const vw = width / 100;
    const vh = (height - (top + bottom)) / 100;

    const padTop = top == 0 ? 10 * vh : top + 6 * vh;
    const iconTop = top == 0 ? 6 * vh : top + 2 * vh;
    const padSide = 5 * vw;
    const iconSide = 8 * vw;
    return { width, height, vw, vh, top, padTop, iconTop, padSide, iconSide };
  }, [width, height, safeInsets]);

  const value = useMemo<T_LayoutContext>(() => {
    return {
      isDarkTheme,
      toggleTheme,
      layouts,
      layoutReady: isReady,
    };
  }, [isDarkTheme, layouts]);

  if (!isReady) {
    return <MySplash type={"Loading..."} message={"App is loading..."} />;
  }

  return (
    <>
      <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
    </>
  );
}

export function useLayout() {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error("useLayout must be used within a LayoutProvider");
  }
  return context;
}
