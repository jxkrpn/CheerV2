import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import { GetAsync, SaveAsync } from "@/utils/dataUtils";
import { fetchAndStoreAccess, hasOfflineAccess } from "@/utils/access";
import MySplash from "@/components/Splash";
import Landing from "@/app/Landing";
import { useModal } from "./ModalContext";

type AuthValue = {
  booting: boolean;
  token: string | null;
  allowedToday: boolean;
  signIn: (pubKey: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { ShowAlert } = useModal();
  const bootedRef = useRef(false);
  const [booting, setBooting] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [allowedToday, setAllowedToday] = useState(false);
  const bootLockRef = useRef(false);

  useEffect(() => {
    if (bootedRef.current || bootLockRef.current) return;
    bootLockRef.current = true;
    bootedRef.current = true;
    (async () => {
      try {
        const t = await GetAsync("token");
        if (t) {
          setToken(t);

          const last = await GetAsync("lastAccess");
          const today = new Date().toDateString();
          if (last !== today) {
            const ok = await fetchAndStoreAccess(ShowAlert, t);
            if (ok) {
              await SaveAsync("lastAccess", today);
            }
          }

          setAllowedToday(await hasOfflineAccess());
        }
      } catch (err) {
        console.warn("Auth boot failed:", err);
      } finally {
        setBooting(false);
        bootLockRef.current = false;
      }
    })();
  }, []);
  const signingRef = useRef(false);

  const signIn = async (pubKey: string): Promise<void> => {
    if (signingRef.current) return;
    signingRef.current = true;

    try {
      await SaveAsync("token", pubKey);

      const ok = await fetchAndStoreAccess(ShowAlert, pubKey);
      if (!ok) {
        await signOut();
        return;
      }
      setToken(pubKey);
      setAllowedToday(await hasOfflineAccess());
    } finally {
      signingRef.current = false;
    }
  };

  const signOut = async () => {
    await SaveAsync("token", "");
    await SaveAsync("key", "");
    await SaveAsync("lastAccess", "");
    setToken(null);
    setAllowedToday(false);
  };

  if (booting) return <MySplash type="Loading" message="Loading app…" />;
  if (!token) return <Landing onSubmit={signIn} />;

  return (
    <AuthContext.Provider value={{ booting, token, allowedToday, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within a AuthProvider");
  }
  return context;
}
