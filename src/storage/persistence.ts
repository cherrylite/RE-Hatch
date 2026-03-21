import AsyncStorage from "@react-native-async-storage/async-storage";

import { HistoryItem, Language } from "../types";

const LANGUAGE_KEY = "odia_calculator_language";
const HISTORY_KEY = "odia_calculator_history";

export async function loadLanguagePreference(): Promise<Language> {
  const value = await AsyncStorage.getItem(LANGUAGE_KEY);
  return value === "or" ? "or" : "en";
}

export async function saveLanguagePreference(language: Language) {
  await AsyncStorage.setItem(LANGUAGE_KEY, language);
}

export async function loadHistory(): Promise<HistoryItem[]> {
  const rawValue = await AsyncStorage.getItem(HISTORY_KEY);
  if (!rawValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawValue) as HistoryItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveHistory(history: HistoryItem[]) {
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export async function clearHistoryStorage() {
  await AsyncStorage.removeItem(HISTORY_KEY);
}
