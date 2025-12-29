import { useCallback, useEffect, useRef } from "react";
import { View, Text, FlatList, Pressable } from "react-native";

import { useFocusEffect, useRouter } from "expo-router";

import { realtimeStyles, screenStyles, textStyles, useStyles } from "@/hooks/styles";
import { BackIcon, IDLabel } from "@/components/TopBar";
import { useSP } from "@/providers/SeatPosContext";
import { useRealtime } from "@/providers/RealtimeContext";
import { MyButton } from "@/components/Buttons";

export default function RealTime() {
  const router = useRouter();
  const { seatPos } = useSP();
  const { connected, events, setViewing, start } = useRealtime();

  const isFocusedRef = useRef(false);
  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      setViewing(true);
      start();
      return () => {
        isFocusedRef.current = false;
        setViewing(false);
      };
    }, [setViewing, start])
  );

  const phaseRef = useRef<"idle" | "awaiting-event" | "navigated">("idle");
  const lastKeyRef = useRef<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isFocusedRef.current) return;
    if (connected && phaseRef.current === "idle") {
      phaseRef.current = "awaiting-event";
    }
    if (!connected) {
      start();
    }
  }, [connected]);

  useEffect(() => {
    if (!isFocusedRef.current) return;
    if (phaseRef.current !== "awaiting-event") return;
    if (!events || events.length === 0) return;

    const latest = events[0];
    const key = `${latest.type}-${latest.id}-${latest.time}`;
    if (lastKeyRef.current === key) return;
    lastKeyRef.current = key;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (!isFocusedRef.current || phaseRef.current !== "awaiting-event") return;
      phaseRef.current = "navigated";

      router.navigate({
        pathname: "/Display",
        params: {
          id: latest.id,
          type: latest.type,
          _ts: String(Date.now()),
        },
      });
    }, 400);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
  }, [events, router, seatPos.seat, seatPos.position]);

  useFocusEffect(
    useCallback(() => {
      phaseRef.current = connected ? "awaiting-event" : "idle";
      lastKeyRef.current = null;
      return () => {
        phaseRef.current = "idle";
        lastKeyRef.current = null;
      };
    }, [connected])
  );

  const S_screen = useStyles(screenStyles);
  const S_text = useStyles(textStyles);
  const S_realtime = useStyles(realtimeStyles);

  return (
    <View style={S_screen.screen_container}>
      <BackIcon />
      <IDLabel />
      <Text
        style={[
          S_text.label,
          { color: connected ? "#278923" : "#F84F31", paddingTop: 8 },
        ]}
      >
        {connected ? "Connected" : "Retrying"}
      </Text>
      <View style={[S_screen.lnbreak, { paddingVertical: 6 }]} />
      <Text style={S_text.label}>Code Lists:</Text>

      <FlatList
        data={events}
        keyExtractor={(item) => `${item.id}-${item.time}`}
        renderItem={({ item }) => (
          <MyButton
            onPress={() =>
              router.navigate({
                pathname: "/Display",
                params: {
                  id: item.id,
                  type: item.type,
                  _ts: String(Date.now()),
                },
              })
            }
          >
            <View style={S_realtime.list_wrapper}>
              <Text style={S_realtime.text_detail}>
                {item.type === "x1" ? "1:1" : "1:20"}
                {"  Code: "}
                {item.id}
                {"\nTime: "}
                {item.time}
              </Text>
            </View>
          </MyButton>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={<Text style={S_text.input_label}>No events yet…</Text>}
        contentContainerStyle={{ paddingVertical: 12 }}
      />
    </View>
  );
}
