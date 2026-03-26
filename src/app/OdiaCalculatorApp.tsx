import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { getTranslations } from "../i18n/translations";
import { clearHistoryStorage, loadHistory, loadLanguagePreference, saveHistory, saveLanguagePreference } from "../storage/persistence";
import { CalculatorState, HistoryItem, Language, Operator } from "../types";
import {
  appendDecimal,
  appendDigit,
  backspace,
  chooseOperator,
  clearAll,
  createInitialState,
  evaluate,
  formatExpressionPreview,
  restoreFromHistory,
} from "../utils/calculatorEngine";

const HISTORY_LIMIT = 20;
const ODIA_DIGITS = ["\u0b66", "\u0b67", "\u0b68", "\u0b69", "\u0b6a", "\u0b6b", "\u0b6c", "\u0b6d", "\u0b6e", "\u0b6f"];

const keypadRows: Array<Array<{ label: string; type: "digit" | "operator" | "action" | "equals" | "decimal" }>> = [
  [
    { label: "AC", type: "action" },
    { label: "\u232b", type: "action" },
    { label: "\u00f7", type: "operator" },
    { label: "\u00d7", type: "operator" },
  ],
  [
    { label: "7", type: "digit" },
    { label: "8", type: "digit" },
    { label: "9", type: "digit" },
    { label: "-", type: "operator" },
  ],
  [
    { label: "4", type: "digit" },
    { label: "5", type: "digit" },
    { label: "6", type: "digit" },
    { label: "+", type: "operator" },
  ],
  [
    { label: "1", type: "digit" },
    { label: "2", type: "digit" },
    { label: "3", type: "digit" },
    { label: "=", type: "equals" },
  ],
  [
    { label: "0", type: "digit" },
    { label: ".", type: "decimal" },
  ],
];

export function OdiaCalculatorApp() {
  const [language, setLanguage] = useState<Language>("en");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [calculatorState, setCalculatorState] = useState<CalculatorState>(createInitialState);
  const [historyExpanded, setHistoryExpanded] = useState(true);

  useEffect(() => {
    async function hydrate() {
      try {
        const [savedLanguage, savedHistory] = await Promise.all([
          loadLanguagePreference(),
          loadHistory(),
        ]);
        setLanguage(savedLanguage);
        setHistory(savedHistory.slice(0, HISTORY_LIMIT));
      } catch {
        setLanguage("en");
        setHistory([]);
      }
    }

    void hydrate();
  }, []);

  const t = useMemo(() => getTranslations(language), [language]);

  const onKeyPress = async (label: string, type: string) => {
    if (type === "digit") {
      setCalculatorState((current) => appendDigit(current, label));
      return;
    }

    if (type === "decimal") {
      setCalculatorState((current) => appendDecimal(current));
      return;
    }

    if (type === "operator") {
      setCalculatorState((current) => chooseOperator(current, label as Operator));
      return;
    }

    if (type === "equals") {
      setCalculatorState((current) => {
        const outcome = evaluate(current);
        if (outcome.historyItem) {
          setHistory((existingHistory) => {
            const nextHistory = [outcome.historyItem as HistoryItem, ...existingHistory].slice(0, HISTORY_LIMIT);
            void saveHistory(nextHistory);
            return nextHistory;
          });
        }
        return outcome.state;
      });
      return;
    }

    if (label === "AC") {
      setCalculatorState(clearAll());
      return;
    }

    if (label === "\u232b") {
      setCalculatorState((current) => backspace(current));
    }
  };

  const toggleLanguage = async () => {
    const nextLanguage: Language = language === "en" ? "or" : "en";
    setLanguage(nextLanguage);
    await saveLanguagePreference(nextLanguage);
  };

  const clearHistory = async () => {
    setHistory([]);
    await clearHistoryStorage();
  };

  const reuseHistoryItem = (item: HistoryItem) => {
    setCalculatorState(restoreFromHistory(item.result));
  };

  const preview = formatExpressionPreview(calculatorState);
  const errorMessage =
    calculatorState.error === "DIVIDE_BY_ZERO"
      ? t.errorDivideByZero
      : calculatorState.error === "INVALID"
        ? t.errorInvalid
        : null;
  const localizedPreview = localizeNumberText(preview || t.readyMessage, language);
  const localizedDisplayValue = localizeNumberText(calculatorState.displayValue, language);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>{t.appTitle}</Text>
        <Text style={styles.subtitle}>{t.appSubtitle}</Text>

        <View style={styles.languageRow}>
          <Text style={styles.sectionLabel}>{t.languageLabel}</Text>
          <Pressable onPress={toggleLanguage} style={styles.languageToggle}>
            <Text style={styles.languageToggleText}>
              {language === "en" ? t.languageEnglish : t.languageOdia}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.displayCard}>
        <View style={styles.displayHeader}>
          <Text style={styles.sectionLabel}>{t.displayLabel}</Text>
          <Text style={styles.recentBadge}>{t.recentBadge}</Text>
        </View>
        <Text style={styles.expressionPreview}>{localizedPreview}</Text>
        <Text style={styles.displayValue}>{localizedDisplayValue}</Text>
        {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
      </View>

      <View style={styles.keypad}>
        {keypadRows.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.keyRow}>
            {row.map((key) => {
              const wide = rowIndex === 4 && key.label === "0";
              return (
                <Pressable
                  accessibilityRole="button"
                  key={key.label}
                  onPress={() => void onKeyPress(key.label, key.type)}
                  style={[
                    styles.key,
                    key.type === "operator" && styles.operatorKey,
                    key.type === "equals" && styles.equalsKey,
                    wide && styles.wideKey,
                  ]}
                >
                  <Text
                    style={[
                      styles.keyText,
                      (key.type === "operator" || key.type === "equals") && styles.emphasisKeyText,
                    ]}
                  >
                    {localizeKeyLabel(key.label, language)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.historyCard}>
        <View style={styles.historyHeader}>
          <View>
            <Text style={styles.historyTitle}>{t.historyTitle}</Text>
            <Text style={styles.historyHint}>{t.historyReuse}</Text>
          </View>
          <View style={styles.historyActions}>
            <Pressable onPress={() => setHistoryExpanded((current) => !current)} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>{historyExpanded ? t.hideHistory : t.showHistory}</Text>
            </Pressable>
            <Pressable onPress={() => void clearHistory()} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>{t.historyClear}</Text>
            </Pressable>
          </View>
        </View>

        {historyExpanded ? (
          history.length > 0 ? (
            history.map((item) => (
              <Pressable key={item.id} onPress={() => reuseHistoryItem(item)} style={styles.historyItem}>
                <Text style={styles.historyExpression}>{localizeNumberText(item.expression, language)}</Text>
                <Text style={styles.historyResult}>= {localizeNumberText(item.result, language)}</Text>
              </Pressable>
            ))
          ) : (
            <Text style={styles.emptyHistory}>{t.historyEmpty}</Text>
          )
        ) : null}
      </View>
    </ScrollView>
  );
}

function localizeKeyLabel(label: string, language: Language) {
  if (language !== "or") {
    return label;
  }

  if (/^\d$/.test(label)) {
    return ODIA_DIGITS[Number(label)];
  }

  return label;
}

function localizeNumberText(value: string, language: Language) {
  if (language !== "or") {
    return value;
  }

  return value.replace(/\d/g, (digit) => ODIA_DIGITS[Number(digit)]);
}

const styles = StyleSheet.create({
  screen: {
    padding: 16,
    gap: 16,
  },
  headerCard: {
    backgroundColor: "#fff9ef",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#eadfc9",
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#432818",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 15,
    color: "#6c584c",
  },
  languageRow: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionLabel: {
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 1.1,
    color: "#8b6f47",
    fontWeight: "700",
  },
  languageToggle: {
    backgroundColor: "#0f766e",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  languageToggleText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  displayCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    minHeight: 150,
    borderWidth: 1,
    borderColor: "#efe6d8",
  },
  displayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  recentBadge: {
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    fontWeight: "700",
  },
  expressionPreview: {
    marginTop: 18,
    fontSize: 18,
    color: "#8a817c",
    minHeight: 26,
  },
  displayValue: {
    marginTop: 10,
    fontSize: 44,
    fontWeight: "800",
    color: "#1d1a15",
    textAlign: "right",
  },
  errorText: {
    marginTop: 8,
    color: "#b42318",
    fontWeight: "600",
    textAlign: "right",
  },
  keypad: {
    gap: 12,
  },
  keyRow: {
    flexDirection: "row",
    gap: 12,
  },
  key: {
    flex: 1,
    minHeight: 72,
    backgroundColor: "#fff",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#efe6d8",
  },
  wideKey: {
    flex: 2.15,
  },
  operatorKey: {
    backgroundColor: "#0f766e",
    borderColor: "#0f766e",
  },
  equalsKey: {
    backgroundColor: "#1d4ed8",
    borderColor: "#1d4ed8",
  },
  keyText: {
    fontSize: 26,
    fontWeight: "700",
    color: "#2d1e12",
  },
  emphasisKeyText: {
    color: "#ffffff",
  },
  historyCard: {
    backgroundColor: "#fffdf8",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#efe6d8",
  },
  historyHeader: {
    gap: 14,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#432818",
  },
  historyHint: {
    marginTop: 4,
    color: "#7f6a55",
  },
  historyActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    width: "100%",
  },
  secondaryButton: {
    backgroundColor: "#e2e8f0",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 120,
  },
  secondaryButtonText: {
    color: "#1e3a8a",
    fontWeight: "700",
  },
  historyItem: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#efe6d8",
  },
  historyExpression: {
    color: "#6c584c",
    fontSize: 15,
  },
  historyResult: {
    marginTop: 6,
    color: "#2a2117",
    fontSize: 24,
    fontWeight: "800",
  },
  emptyHistory: {
    marginTop: 12,
    color: "#7f6a55",
  },
});
