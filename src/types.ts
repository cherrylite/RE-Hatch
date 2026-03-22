export type Language = "en" | "or";

export type Operator = "+" | "-" | "\u00d7" | "\u00f7";

export type TranslationKey =
  | "appTitle"
  | "appSubtitle"
  | "displayLabel"
  | "historyTitle"
  | "historyEmpty"
  | "historyReuse"
  | "historyClear"
  | "languageLabel"
  | "languageEnglish"
  | "languageOdia"
  | "showHistory"
  | "hideHistory"
  | "errorInvalid"
  | "errorDivideByZero"
  | "readyMessage"
  | "recentBadge";

export type TranslationDictionary = Record<TranslationKey, string>;

export type HistoryItem = {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  numericValue: number;
};

export type LastOperation = {
  operator: Operator;
  operand: string;
};

export type CalculatorState = {
  expressionTokens: string[];
  currentInput: string;
  displayValue: string;
  accumulator: number | null;
  pendingOperator: Operator | null;
  error: string | null;
  lastResult: string | null;
  overwriteInput: boolean;
  justEvaluated: boolean;
  lastOperation: LastOperation | null;
};
