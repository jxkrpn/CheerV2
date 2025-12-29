import { api } from "@/constants/constants";
import { GetAsync, getAuth, SaveAsync } from "./dataUtils";
import nacl from "tweetnacl";

export type AccessPayload = {
  allowed: boolean;
  now: string;
  allowedDates: string[];
};

export type SignedAccess = {
  payload: AccessPayload;
  signature: string;
};

function base64ToBytes(b64: string): Uint8Array {
  if (typeof Buffer !== "undefined") {
    const buf = Buffer.from(b64, "base64");
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }

  if (typeof globalThis.atob === "function") {
    const bin = globalThis.atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  throw new Error("No base64 decoder available in this environment");
}
function stringToBytes(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0xff;
  }
  return out;
}

async function loadSignedAccess(): Promise<SignedAccess | null> {
  const raw = await GetAsync("key");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SignedAccess;
  } catch {
    return null;
  }
}

function todayKey(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isDateAllowed(payload: AccessPayload, now: Date): boolean {
  const key = todayKey(now);
  return payload.allowed && payload.allowedDates.includes(key);
}

function verifySignature(data: SignedAccess, pubKey: string): boolean {
  try {
    const publicKey = base64ToBytes(pubKey);
    if (publicKey.byteLength !== 32) {
      return false;
    }

    const signature = base64ToBytes(data.signature);
    const msg = stringToBytes(JSON.stringify(data.payload));

    const result = nacl.sign.detached.verify(msg, signature, publicKey);
    return result;
  } catch (e) {
    return false;
  }
}

export async function fetchAndStoreAccess(
  ShowAlert: ({}: any) => void,
  pubKey?: string
): Promise<boolean> {
  const res = await fetch(`${api}/access`, {
    headers: getAuth(),
  });

  if (!res.ok) {
    ShowAlert({ title: "Error", msg: "Network error", theme: "Error" });
    return false;
  }

  let json: SignedAccess;
  try {
    json = await res.json();
  } catch (e) {
    ShowAlert({ title: "Error", msg: "Bad JSON", theme: "Error" });
    return false;
  }

  if (!pubKey) {
    ShowAlert({ title: "Error", msg: "No key in storage", theme: "Error" });
    return false;
  }

  const ok = verifySignature(json, pubKey);

  if (!ok) {
    ShowAlert({ title: "Error", msg: "Invalid key", theme: "Error" });
    return false;
  }

  await SaveAsync("key", JSON.stringify(json));
  return true;
}

export async function hasOfflineAccess(now: Date = new Date()): Promise<boolean> {
  const cached = await loadSignedAccess();
  if (!cached) return false;
  const publicKey = await GetAsync("token");
  if (publicKey == "" || !publicKey) {
    return false;
  }
  if (!verifySignature(cached, publicKey)) return false;
  return isDateAllowed(cached.payload, now);
}

export async function requireOfflineAccess(now: Date = new Date()): Promise<void> {
  const ok = await hasOfflineAccess(now);
  if (!ok) {
    throw new Error("Offline access not allowed for this date");
  }
}
