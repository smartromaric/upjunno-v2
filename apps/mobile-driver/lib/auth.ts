import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "upjunoo_driver_token";
const PHONE_KEY = "upjunoo_driver_phone";

export async function saveSession(token: string, phone: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(PHONE_KEY, phone);
}

export async function getToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function getPhone() {
  return SecureStore.getItemAsync(PHONE_KEY);
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(PHONE_KEY);
}
