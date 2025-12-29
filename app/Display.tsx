import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { View, Text, ScrollView } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";

import {
  screenStyles,
  useStyles,
  textStyles,
  pixelStyles,
} from "@/hooks/styles";
import { useModal } from "@/providers/ModalContext";
import { BackIcon, IDLabel } from "@/components/TopBar";
import { GetAmount, ReadJson } from "@/utils/jsonFS";
import { X1Display, X20Display } from "@/components/PixelDisplay";
import { useSP } from "@/providers/SeatPosContext";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useRealtime } from "@/providers/RealtimeContext";
import { MyButton } from "@/components/Buttons";

type T_rowData = { [key: `r${number}`]: string };
type T_info = {
  id: number;
  type: "x1" | "x20" | "com" | "seq";
  row: number;
  col: number;
};

export default function Display() {
  const { id, type, _ts } = useLocalSearchParams<{
    id?: string;
    type?: string;
    _ts?: string;
  }>();
  const router = useRouter();
  const { ShowAlert } = useModal();
  const { seatPos } = useSP();
  const { connected, events } = useRealtime();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<T_rowData | null>(null);

  const [extIds, setExtIds] = useState<number[]>([]);
  const [extMap, setExtMap] = useState<Record<number, T_rowData>>({});

  const [extCounts, setExtCounts] = useState<{ com: number; seq: number }>({
    com: 0,
    seq: 0,
  });

  const info: T_info = useMemo(() => {
    const t = (
      type === "x1" || type === "x20" || type === "com" || type === "seq"
        ? type
        : "x20"
    ) as T_info["type"];

    const r = seatPos.seat.charCodeAt(0) - 65;
    const c = Number(seatPos.position) - 1;

    return { id: Number(id), type: t, row: r, col: c };
  }, [id, type, seatPos.seat, seatPos.position]);

  const Labeled = useCallback(
    ({ n, children }: { n: number; children: React.ReactNode }) => (
      <View style={{ marginBottom: 12 }}>
        <Text style={[S_text.label, { marginBottom: 6 }]}>{n}.</Text>
        {children}
      </View>
    ),
    [],
  );

  const GoSettings = useCallback(() => {
    setTimeout(() => router.navigate("/Settings"), 250);
  }, [router]);

  const appliedKeyRef = useRef<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      if (!info.id || info.id < 0 || Number.isNaN(info.id))
        throw new Error("id");

      const am = await GetAmount();
      const key = String(info.id);
      // record ext counts (used for tiny buttons on base screens)
      setExtCounts({
        com: Array.isArray(am.com[key]) ? am.com[key].length : 0,
        seq: Array.isArray(am.seq[key]) ? am.seq[key].length : 0,
      });

      // reset ext state by default
      setExtIds([]);
      setExtMap({});

      if (info.type === "x1" || info.type === "x20") {
        const max = info.type === "x1" ? am.x1 : am.x20;
        const content = await ReadJson(info.id, info.type);
        if (!content) throw new Error("data");
        if (!max || info.id > max || info.id < 1) throw new Error("id");
        setData(content);
        return;
      }

      // ext modes
      const baseType: "x1" | "x20" = info.type === "com" ? "x20" : "x1";
      const maxBase = baseType === "x1" ? am.x1 : am.x20;
      const base = await ReadJson(info.id, baseType);
      if (!base) throw new Error("data");
      if (!maxBase || info.id > maxBase || info.id < 1) throw new Error("id");
      setData(base);

      const list = (info.type === "com" ? am.com[key] : am.seq[key]) ?? [];
      const sorted = [...list].filter(Number.isFinite).sort((a, b) => a - b);
      setExtIds(sorted);

      if (sorted.length) {
        const pairs = await Promise.all(
          sorted.map(async (sub) => {
            const c = await ReadJson(info.id, info.type as "com" | "seq", sub);
            return [sub, c] as const;
          }),
        );
        const map: Record<number, T_rowData> = {};
        for (const [sub, c] of pairs) {
          if (c) map[sub] = c;
        }
        setExtMap(map);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "default";
      switch (msg) {
        case "id":
          ShowAlert({
            title: "Error",
            msg: "Invalid image code.",
            theme: "Error",
          });
          break;
        case "data":
          ShowAlert({
            title: "Error",
            msg: "Invalid image data.",
            theme: "Error",
            then: { confirm: true, func: GoSettings },
          });
          break;
        default:
          ShowAlert({
            title: "Error",
            msg: "Invalid code or data.",
            theme: "Error",
          });
      }
      setTimeout(router.back, 750);
    } finally {
      setTimeout(() => setLoading(false), 100);
    }
  }, [info.id, info.type, ShowAlert, GoSettings, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData, id, type, _ts]);

  const lastParamsChangeRef = useRef<number>(0);
  useEffect(() => {
    lastParamsChangeRef.current = Date.now();
    appliedKeyRef.current = null;
  }, [id, type, _ts]);

  useFocusEffect(
    useCallback(() => {
      appliedKeyRef.current = null;
      return () => {
        appliedKeyRef.current = null;
      };
    }, []),
  );

  useEffect(() => {
    if (!connected) return;
    if (!events || events.length === 0) return;

    const latest = events[0];
    const key = `${latest.type}-${latest.id}-${latest.time}`;
    if (appliedKeyRef.current === key) return;

    if (Date.now() - lastParamsChangeRef.current < 1500) return;

    if (Number(id) === latest.id && type === latest.type) {
      appliedKeyRef.current = key;
      return;
    }

    appliedKeyRef.current = key;

    router.setParams({
      id: String(latest.id),
      type: latest.type as "x1" | "x20",
      _ts: String(Date.now()),
    });
  }, [connected, events, id, type, router]);

  const S_screen = useStyles(screenStyles);
  const S_text = useStyles(textStyles);
  const S_pixel = useStyles(pixelStyles);

  if (loading || data == null) {
    return (
      <View style={S_screen.screen_container}>
        <BackIcon />
        <IDLabel />
        <Text style={S_text.label}>Loading...</Text>
      </View>
    );
  }
  const baseOf = (t: T_info["type"]) =>
    t === "seq" ? "x1" : t === "com" ? "x20" : t;
  const extForBase = (t: T_info["type"]) =>
    t === "x1" ? "seq" : t === "x20" ? "com" : null;

  const goBase = () =>
    router.setParams({ type: baseOf(info.type), _ts: String(Date.now()) });

  const goTo = (t: "com" | "seq") =>
    router.setParams({ type: t, _ts: String(Date.now()) });

  const isBase = info.type === "x1" || info.type === "x20";
  const isExt = info.type === "com" || info.type === "seq";

  return (
    <View style={[S_screen.container, { flex: 1 }]}>
      <ScrollView
        style={{ flex: 1, width: "100%" }}
        contentInsetAdjustmentBehavior="never"
        stickyHeaderIndices={[0]}
      >
        <View style={S_pixel.headerBar}>
          <BackIcon />
          <IDLabel />
        </View>
        <View style={S_pixel.headerBlock}>
          <Text style={S_text.label}>
            {info.type === "x1"
              ? "1 : 1"
              : info.type === "x20"
                ? "1 : 20"
                : info.type}
          </Text>
          <Text style={S_text.label}>Code : {info.id}</Text>

          <View style={S_pixel.btnRow}>
            {isBase &&
              (() => {
                const target = extForBase(info.type);
                const count =
                  info.type === "x1"
                    ? extCounts.seq
                    : info.type === "x20"
                      ? extCounts.com
                      : 0;

                if (!target || count <= 0) return null;

                return (
                  <MyButton
                    onPress={() => goTo(target)}
                    styles={S_pixel.button}
                  >
                    <Text style={S_pixel.text_button}>{target}</Text>
                  </MyButton>
                );
              })()}
            {isExt && (
              <MyButton onPress={goBase} styles={S_pixel.button}>
                <Text style={S_pixel.text_button}>Hide</Text>
              </MyButton>
            )}
          </View>
        </View>

        {isBase ? (
          <Animated.View
            key={`base_${info.type}_${info.row}_${info.col}${_ts ?? ""}`}
            entering={FadeIn.duration(400)}
            exiting={FadeOut.duration(250)}
          >
            {info.type === "x1" ? (
              <X1Display row={info.row} column={info.col} data={data} />
            ) : (
              <X20Display row={info.row} column={info.col} data={data} />
            )}
          </Animated.View>
        ) : null}
        {isExt ? (
          <Animated.View
            key={`ext_${info.type}_${info.id}_${_ts ?? ""}`}
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(200)}
          >
            <Labeled n={1}>
              {info.type === "seq" ? (
                <X1Display row={info.row} column={info.col} data={data} />
              ) : (
                <X20Display row={info.row} column={info.col} data={data} />
              )}
            </Labeled>

            {extIds.map((sub, idx) => {
              const content = extMap[sub];
              if (!content) return null;
              return (
                <View key={sub}>
                  <View style={S_screen.lnbreak} />
                  <Labeled n={idx + 2}>
                    {info.type === "seq" ? (
                      <X1Display
                        row={info.row}
                        column={info.col}
                        data={content}
                      />
                    ) : (
                      <X20Display
                        row={info.row}
                        column={info.col}
                        data={content}
                      />
                    )}
                  </Labeled>
                </View>
              );
            })}
          </Animated.View>
        ) : null}
      </ScrollView>
    </View>
  );
}
