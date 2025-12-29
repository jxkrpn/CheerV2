import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useMemo,
  useEffect,
} from "react";
import { GetAsync, SaveAsync } from "@/utils/dataUtils";

export type T_SeatPos = { seat: string; position: string };

type T_SeatPosContext = {
  seatPos: T_SeatPos;
  setSeatPos: (seat: string, position: string) => void;
};

const emptySP: T_SeatPos = {
  seat: "",
  position: "",
};

const SeatPosContext = createContext<T_SeatPosContext | null>(null);

export function SeatPosProvider({ children }: { children: ReactNode }) {
  const [seatPos, setSP] = useState<T_SeatPos>(emptySP);

  const setSeatPos = useCallback(async (seat: string, position: string) => {
    setSP((prev) =>
      prev.seat === seat && prev.position === position ? prev : { seat, position }
    );
    SaveAsync("seat", seat);
    SaveAsync("position", position);
    await SaveAsync("SeatPos", JSON.stringify({ seat, position }));
  }, []);

  useEffect(() => {
    async function loadSP() {
      try {
        const raw = await GetAsync("SeatPos");
        if (raw !== null) {
          const sp = JSON.parse(raw);
          if (sp.seat !== null && sp.position !== null) {
            setSP({ seat: sp.seat, position: sp.position });
            SaveAsync("seat", sp.seat);
            SaveAsync("position", sp.position);
          } else {
            setSP(emptySP);
          }
        } else {
          setSP(emptySP);
        }
      } catch (err) {
        console.error(err, "err loading app provider --appContext");
        return;
      }
    }
    loadSP();
  }, []);

  const value = useMemo<T_SeatPosContext>(() => {
    return {
      seatPos,
      setSeatPos,
    };
  }, [seatPos]);

  return <SeatPosContext.Provider value={value}>{children}</SeatPosContext.Provider>;
}

export function useSP() {
  const context = useContext(SeatPosContext);
  if (!context) throw new Error("useSeatPos must be inside SeatPosProvider");
  return context;
}
