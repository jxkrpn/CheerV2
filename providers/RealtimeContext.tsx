import { api, staticVal } from "@/constants/constants";
import { getAuth } from "@/utils/dataUtils";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import EventSource from "react-native-sse";

type T_sseData = {
  type: string;
  id: number;
  time: string;
};

type T_es = "x1" | "x20" | "open" | "heartbeat" | "com" | "seq";

type T_RealtimeContext = {
  connected: boolean;
  events: T_sseData[];
  start: () => void;
  stop: () => void;
  setViewing: (value: boolean) => void;
};

const RealtimeContext = createContext<T_RealtimeContext | null>(null);

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [viewing, setViewingState] = useState(false);
  const [events, setEvents] = useState<T_sseData[]>([]);

  const esRef = useRef<EventSource<T_es> | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const retryCountRef = useRef(0);

  const clearRetryTimer = () => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  };

  const clearInactivityTimer = () => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
  };

  const stop = useCallback(() => {
    clearRetryTimer();
    if (esRef.current) {
      esRef.current.removeAllEventListeners();
      esRef.current.close();
      esRef.current = null;
    }
    setConnected(false);
  }, []);

  const start = useCallback(() => {
    if (esRef.current) return;

    clearRetryTimer();

    const es = new EventSource<T_es>(`${api}/sse`, {
      headers: getAuth(),
      timeout: 0,
      withCredentials: false,
    });
    esRef.current = es;

    const onOpen = () => {
      setConnected(true);
      retryCountRef.current = 0;
    };

    const onData = (e: any) => {
      try {
        const parsed: T_sseData = JSON.parse((e as any).data);
        setEvents((prev) => [parsed, ...prev].slice(0, 50));
      } catch (err) {
        console.warn("Failed to parse SSE data:", err);
      }
    };

    const onError = () => {
      console.warn("--realtimecontext SSE error:");
      setConnected(false);
      es.close();
      esRef.current = null;

      retryCountRef.current += 1;

      if (retryCountRef.current > staticVal.maxSSE) {
        return;
      }

      clearRetryTimer();
      retryTimerRef.current = setTimeout(() => {
        start();
      }, 600);
    };

    es.addEventListener("open", onOpen);
    es.addEventListener("x1", onData);
    es.addEventListener("x20", onData);
    es.addEventListener("com", onData);
    es.addEventListener("seq", onData);
    es.addEventListener("heartbeat", () => {
      console.log("heartbeat recieved");
    });
    es.addEventListener("error", onError);
  }, []);

  useEffect(() => {
    start();
    return () => {
      stop();
      clearInactivityTimer();
    };
  }, [start, stop]);

  useEffect(() => {
    clearInactivityTimer();
    if (!viewing) {
      inactivityTimerRef.current = setTimeout(() => {
        stop();
      }, 600000); // 5 min
    }
  }, [viewing, stop]);

  const setViewing = useCallback((v: boolean) => setViewingState(v), []);

  const value = useMemo<T_RealtimeContext>(
    () => ({
      connected,
      events,
      start,
      stop,
      setViewing,
    }),
    [connected, events, start, stop, setViewing]
  );

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context)
    throw new Error("useRealtimeSSE must be used within RealtimeSSEProvider");
  return context;
}
