import AsyncStorage from "@react-native-async-storage/async-storage";

export async function SaveAsync(key: string, val: string) {
  try {
    await AsyncStorage.setItem(key, val);
    return true;
  } catch (err) {
    console.log(err, "err SaveAsync -dataUtils");
    return false;
  }
}

export async function GetAsync(key: string) {
  try {
    const val = await AsyncStorage.getItem(key);
    return val;
  } catch (err) {
    console.log(err, "err getAsync -dataUtils");
    return null;
  }
}

export async function DeleteAsync(key: string) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (err) {
    console.log(err, "err deleteAsync -dataUtils");
    return false;
  }
}

export function getAuth() {
  const t = new Date();
  const timestamp = Math.floor(t.getTime() / 1000);
  return {
    Authorization: `Client_${timestamp}`,
    "Cache-control": "no-cache",
  };
}
