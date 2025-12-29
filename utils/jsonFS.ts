import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";
import { api } from "@/constants/constants";
import { GetAsync, getAuth, SaveAsync } from "./dataUtils";
import type { T_alert } from "@/providers/ModalContext";

const x1Dir = new Directory(Paths.cache, "x1");
const x20Dir = new Directory(Paths.cache, "x20");
const comDir = new Directory(Paths.cache, "com");
const seqDir = new Directory(Paths.cache, "seq");

const cacheUri = Paths.cache.uri.endsWith("/")
  ? Paths.cache.uri
  : Paths.cache.uri + "/";

export type T_mainType = "x1" | "x20";
export type T_extType = "com" | "seq";
export type T_types = T_mainType | T_extType;

const emptyAmount: T_amount = {
  x1: 0,
  x20: 0,
  com: {},
  seq: {},
};

export type T_amount = {
  x1: number;
  x20: number;
  com: Record<string, number[]>;
  seq: Record<string, number[]>;
  minDate?: string;
  maxDate?: string;
};

export function ExistInFS(item: File | Directory) {
  const info = item.info();
  return info.exists;
}

function GetDir(type: T_types) {
  if (type === "x1") return x1Dir;
  if (type === "x20") return x20Dir;
  if (type === "com") return comDir;
  return seqDir;
}

const sumExt = (m: Record<string, number[]>) =>
  Object.values(m).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0);

function GetFilePath(id: number, type: T_types, sub?: number) {
  const seg = sub && (type === "com" || type === "seq") ? `-${sub}` : "";
  return `${cacheUri}${type}/img${id}${seg}.json`;
}

function isAmount(a: unknown): a is T_amount {
  if (!a || typeof a !== "object") return false;

  const obj = a as Record<string, unknown>;

  if (typeof obj.x1 !== "number" || typeof obj.x20 !== "number") return false;

  function isMap(m: unknown): m is Record<string, number[]> {
    return (
      !!m &&
      typeof m === "object" &&
      Object.values(m).every(
        (v) => Array.isArray(v) && v.every((n) => Number.isFinite(n))
      )
    );
  }

  if (!isMap(obj.com) || !isMap(obj.seq)) return false;
  if (obj.minDate !== undefined && typeof obj.minDate !== "string") return false;
  if (obj.maxDate !== undefined && typeof obj.maxDate !== "string") return false;
  return true;
}

export async function GetAmount() {
  try {
    await FetchImageAmount();
  } catch (e) {
    console.warn("fetchamount offline --jsonFS");
  }
  const raw = await GetAsync("amount");
  if (raw == null) {
    return emptyAmount;
  }
  try {
    const a = JSON.parse(raw);
    return isAmount(a) ? a : emptyAmount;
  } catch {
    return emptyAmount;
  }
}

export async function FetchImageAmount() {
  try {
    const response = await fetch(`${api}/amounts`, { headers: getAuth() });

    if (!response.ok) throw new Error(`HTTP ${response.status}--jsonFS`);

    const data = (await response.json()) as unknown;

    if (!isAmount(data)) {
      console.warn("errGetImageFromWeb -dataUtils");
      AsyncStorage.removeItem("amount");
      return false;
    }
    await SaveAsync("amount", JSON.stringify(data));
    return true;
  } catch (err) {
    console.warn("-dataUtils errGetImgAmountFromServer", err);
    return false;
  }
}
function CountFiles(dir: Directory, pattern: RegExp) {
  const list = dir.list();
  return list.filter((entry) => {
    if (entry instanceof File) return pattern.test(entry.name);
    return false;
  }).length;
}

function parseBases(dir: Directory, pattern: RegExp, hasSub: boolean) {
  const list = dir.list();
  const bases = new Set<number>();

  for (const entry of list) {
    if (!(entry instanceof File)) continue;
    const m = entry.name.toLowerCase().match(pattern);
    if (!m) continue;
    const base = Number(m[1]);
    if (!Number.isFinite(base)) continue;
    if (hasSub && !m[2]) continue;
    bases.add(base);
  }
  return bases;
}
export async function CheckAllData(): Promise<boolean> {
  const am = await GetAmount();

  const counts = {
    x1: CountFiles(x1Dir, /^img(\d+)\.json$/i),
    x20: CountFiles(x20Dir, /^img(\d+)\.json$/i),
    com: CountFiles(comDir, /^img(\d+)-(\d+)\.json$/i),
    seq: CountFiles(seqDir, /^img(\d+)-(\d+)\.json$/i),
  };

  let ok =
    counts.x1 === am.x1 &&
    counts.x20 === am.x20 &&
    counts.com === sumExt(am.com) &&
    counts.seq === sumExt(am.seq);

  const x1Bases = parseBases(x1Dir, /^img(\d+)\.json$/i, false);
  const x20Bases = parseBases(x20Dir, /^img(\d+)\.json$/i, false);

  for (const base of Object.keys(am.com)) {
    if (!x20Bases.has(Number(base))) {
      console.warn("com without x20 base:", base);
      ok = false;
    }
  }
  for (const base of Object.keys(am.seq)) {
    if (!x1Bases.has(Number(base))) {
      console.warn("seq without x1 base:", base);
      ok = false;
    }
  }
  return ok;
}

export function createAllDir() {
  for (const t of ["x1", "x20", "com", "seq"] as const) {
    const dir = GetDir(t);
    if (!dir.exists) dir.create({ intermediates: true });
  }
}

export async function ClearFS() {
  try {
    await AsyncStorage.multiRemove([
      "amount",
      "seat",
      "position",
      "ImageAmountFetched",
      "access",
      "token",
    ]);

    for (const t of ["x1", "x20", "com", "seq"] as const) {
      const d = GetDir(t);
      if (d.exists) d.delete();
    }

    return true;
  } catch (err) {
    console.warn("ClearFS error", err);
    return false;
  }
}

async function FetchMainBucket(
  type: T_mainType,
  amount: number,
  setProgress: () => void,
  ShowAlert: ({ title, msg, theme }: T_alert) => void
) {
  const dir = GetDir(type);
  if (!dir.exists) dir.create({ intermediates: true });

  for (let i = 1; i <= amount; i++) {
    const serverUrl = `${api}/json/${type}/img${i}.json`;
    const localUri = GetFilePath(i, type);

    try {
      const response = await fetch(serverUrl, { headers: getAuth() });

      if (!response.ok) {
        if (response.status === 404) {
          console.warn("Missing file (404)", { type, i, serverUrl });
          setProgress();
          continue;
        }
        throw new Error(`HTTPerr status:${response.status}`);
      }
      const data = await response.json();

      const file = new File(localUri);

      file.create({ intermediates: true, overwrite: true });
      file.write(JSON.stringify(data));

      setProgress();
    } catch (err) {
      console.warn("errFetching -jsonFS", type, i, err);
      ShowAlert({
        title: "Error",
        msg: `Error downloading ${type} (id ${i})`,
        theme: "Error",
      });
      return false;
    }
  }

  return true;
}

async function FetchExtBucket(
  type: T_extType,
  map: Record<string, number[]>,
  setProgress: () => void,
  ShowAlert: ({ title, msg, theme }: T_alert) => void
) {
  const dir = GetDir(type);
  if (!dir.exists) dir.create({ intermediates: true });

  const bases = Object.keys(map);
  for (const base of bases) {
    const id = Number(base);
    for (const sub of map[base] || []) {
      const serverUrl = `${api}/json/${type}/img${id}-${sub}.json`;
      const localUri = GetFilePath(id, type, sub);
      try {
        const res = await fetch(serverUrl, { headers: getAuth() });
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        const file = new File(localUri);
        file.create({ intermediates: true, overwrite: true });
        file.write(JSON.stringify(data));
        setProgress();
      } catch (err) {
        console.warn("jsonFS--map fetch err", type, id, sub, err);
        ShowAlert({
          title: "Error",
          msg: `Error downloading ${type} (img${id}-${sub})`,
          theme: "Error",
        });
        return false;
      }
    }
  }
  return true;
}

export async function FetchAndSaveJson(
  setProgress: (val: number) => void,
  ShowAlert: ({ title, msg, theme }: T_alert) => void
): Promise<boolean> {
  for (const type of ["x1", "x20", "com", "seq"] as const) {
    const d = GetDir(type);
    if (!d.exists) d.create({ intermediates: true });
  }

  const amount = await GetAmount();
  const total =
    (amount.x1 ?? 0) + (amount.x20 ?? 0) + sumExt(amount.com) + sumExt(amount.seq);
  if (total <= 0) {
    ShowAlert({
      title: "Error",
      msg: "Invalid Image amount.",
      theme: "Error",
    });
    console.warn("No files/offline.");

    return false;
  }

  setProgress(0);
  let completed = 0;

  function combinedProgress() {
    completed++;
    setProgress(completed / total);
  }
  console.log(amount);

  if ((amount.x1 ?? 0) > 0) {
    if (!(await FetchMainBucket("x1", amount.x1 ?? 0, combinedProgress, ShowAlert)))
      return false;
  }
  if ((amount.x20 ?? 0) > 0) {
    if (!(await FetchMainBucket("x20", amount.x20 ?? 0, combinedProgress, ShowAlert)))
      return false;
  }
  if (!(await FetchExtBucket("com", amount.com, combinedProgress, ShowAlert)))
    return false;
  if (!(await FetchExtBucket("seq", amount.seq, combinedProgress, ShowAlert)))
    return false;

  return true;
}

type T_rowData = {
  [key: `r${number}`]: string;
};

export async function ReadJson(id: number, type: T_types, sub?: number) {
  const localUri = GetFilePath(id, type, sub);

  try {
    const file = new File(localUri);

    if (!file.exists) {
      console.warn("ReadJson: file not found", localUri);
      return null;
    }

    const content = await file.text();
    return JSON.parse(content) as T_rowData;
  } catch (err) {
    console.warn("Err reading/parsing -jsonFS", err);
    return null;
  }
}
