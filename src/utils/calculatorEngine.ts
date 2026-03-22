import { CalculatorState, HistoryItem, LastOperation, Operator } from "../types";

const INITIAL_STATE: CalculatorState = {
  expressionTokens: [],
  currentInput: "0",
  displayValue: "0",
  accumulator: null,
  pendingOperator: null,
  error: null,
  lastResult: null,
  overwriteInput: false,
  justEvaluated: false,
  lastOperation: null,
};

const OPERATORS: Operator[] = ["+", "-", "\u00d7", "\u00f7"];

export function createInitialState(): CalculatorState {
  return { ...INITIAL_STATE, expressionTokens: [] };
}

export function appendDigit(state: CalculatorState, digit: string): CalculatorState {
  if (!/^\d$/.test(digit)) {
    return state;
  }

  const baseState = resetErrorIfNeeded(state);
  const shouldReplace = baseState.currentInput === "0" || baseState.overwriteInput;
  const nextInput = shouldReplace ? digit : `${baseState.currentInput}${digit}`;

  return syncState(baseState, {
    currentInput: nextInput,
    overwriteInput: false,
    justEvaluated: false,
  });
}

export function appendDecimal(state: CalculatorState): CalculatorState {
  const baseState = resetErrorIfNeeded(state);
  if (baseState.overwriteInput) {
    return syncState(baseState, {
      currentInput: "0.",
      overwriteInput: false,
      justEvaluated: false,
    });
  }

  if (baseState.currentInput.includes(".")) {
    return baseState;
  }

  return syncState(baseState, {
    currentInput: `${baseState.currentInput}.`,
    justEvaluated: false,
  });
}

export function chooseOperator(state: CalculatorState, operator: Operator): CalculatorState {
  const baseState = resetErrorIfNeeded(state);
  const nextTokens = [...baseState.expressionTokens];

  if (baseState.justEvaluated && baseState.lastResult) {
    nextTokens.length = 0;
    nextTokens.push(baseState.lastResult);
  } else if (!baseState.overwriteInput) {
    nextTokens.push(baseState.currentInput);
  }

  if (nextTokens.length === 0) {
    nextTokens.push(baseState.currentInput);
  }

  if (OPERATORS.includes(nextTokens[nextTokens.length - 1] as Operator)) {
    nextTokens[nextTokens.length - 1] = operator;
  } else {
    nextTokens.push(operator);
  }

  return syncState(baseState, {
    expressionTokens: nextTokens,
    accumulator: tryEvaluatePartial(nextTokens),
    pendingOperator: operator,
    overwriteInput: true,
    justEvaluated: false,
  });
}

export function backspace(state: CalculatorState): CalculatorState {
  if (state.error || state.justEvaluated) {
    return createInitialState();
  }

  if (state.overwriteInput) {
    return state;
  }

  const trimmed = state.currentInput.length > 1 ? state.currentInput.slice(0, -1) : "0";
  return syncState(state, {
    currentInput: trimmed === "-" ? "0" : trimmed,
  });
}

export function clearAll(): CalculatorState {
  return createInitialState();
}

export function evaluate(state: CalculatorState): { state: CalculatorState; historyItem?: HistoryItem } {
  const baseState = resetErrorIfNeeded(state);

  if (baseState.justEvaluated && baseState.lastOperation && baseState.lastResult) {
    const repeatedTokens = [baseState.lastResult, baseState.lastOperation.operator, baseState.lastOperation.operand];
    return finalizeEvaluation(baseState, repeatedTokens, repeatedTokens.join(" "));
  }

  const tokens = [...baseState.expressionTokens];
  if (!baseState.overwriteInput || tokens.length === 0) {
    tokens.push(baseState.currentInput);
  }

  if (tokens.length === 1 && !OPERATORS.includes(tokens[0] as Operator)) {
    return {
      state: syncState(baseState, {
        accumulator: Number(tokens[0]),
        lastResult: normalizeNumberString(tokens[0]),
        justEvaluated: true,
        overwriteInput: true,
      }),
    };
  }

  return finalizeEvaluation(baseState, tokens, tokens.join(" "));
}

export function restoreFromHistory(result: string): CalculatorState {
  return syncState(createInitialState(), {
    currentInput: result,
    displayValue: result,
    lastResult: result,
    overwriteInput: true,
    justEvaluated: true,
  });
}

export function formatExpressionPreview(state: CalculatorState): string {
  const tokens = [...state.expressionTokens];
  if (!state.overwriteInput && !state.justEvaluated) {
    tokens.push(state.currentInput);
  }
  return tokens.join(" ");
}

function finalizeEvaluation(
  state: CalculatorState,
  tokens: string[],
  expressionLabel: string
): { state: CalculatorState; historyItem?: HistoryItem } {
  const result = evaluateExpression(tokens);

  if (result.error) {
    return {
      state: syncState(state, {
        error: result.error,
        displayValue: state.displayValue,
        justEvaluated: false,
      }),
    };
  }

  const lastOperation = extractLastOperation(tokens);
  const resultValue = normalizeNumberString(String(result.value));
  const nextState = syncState(state, {
    expressionTokens: [],
    currentInput: resultValue,
    displayValue: resultValue,
    accumulator: result.value,
    pendingOperator: null,
    error: null,
    lastResult: resultValue,
    overwriteInput: true,
    justEvaluated: true,
    lastOperation,
  });

  return {
    state: nextState,
    historyItem: {
      id: `${Date.now()}`,
      expression: expressionLabel,
      result: resultValue,
      timestamp: Date.now(),
      numericValue: result.value,
    },
  };
}

function evaluateExpression(tokens: string[]): { value: number; error?: string } {
  const sanitized = tokens.filter(Boolean);
  if (sanitized.length === 0) {
    return { value: 0 };
  }

  if (sanitized.length % 2 === 0) {
    return { value: 0, error: "INVALID" };
  }

  const values: number[] = [];
  const operators: Operator[] = [];

  for (const token of sanitized) {
    if (OPERATORS.includes(token as Operator)) {
      const nextOperator = token as Operator;
      while (operators.length > 0 && precedence(operators[operators.length - 1]) >= precedence(nextOperator)) {
        const result = collapse(values, operators.pop() as Operator);
        if (typeof result !== "number") {
          return { value: 0, error: result };
        }
      }
      operators.push(nextOperator);
      continue;
    }

    const parsed = Number(token);
    if (Number.isNaN(parsed)) {
      return { value: 0, error: "INVALID" };
    }
    values.push(parsed);
  }

  while (operators.length > 0) {
    const result = collapse(values, operators.pop() as Operator);
    if (typeof result !== "number") {
      return { value: 0, error: result };
    }
  }

  return { value: values[0] ?? 0 };
}

function collapse(values: number[], operator: Operator): number | "INVALID" | "DIVIDE_BY_ZERO" {
  const right = values.pop();
  const left = values.pop();

  if (left === undefined || right === undefined) {
    return "INVALID";
  }

  if (operator === "+") {
    values.push(left + right);
    return left + right;
  }
  if (operator === "-") {
    values.push(left - right);
    return left - right;
  }
  if (operator === "\u00d7") {
    values.push(left * right);
    return left * right;
  }
  if (right === 0) {
    return "DIVIDE_BY_ZERO";
  }
  values.push(left / right);
  return left / right;
}

function precedence(operator: Operator) {
  return operator === "\u00d7" || operator === "\u00f7" ? 2 : 1;
}

function extractLastOperation(tokens: string[]): LastOperation | null {
  if (tokens.length < 3) {
    return null;
  }

  const operator = tokens[tokens.length - 2];
  const operand = tokens[tokens.length - 1];
  if (!OPERATORS.includes(operator as Operator)) {
    return null;
  }

  return {
    operator: operator as Operator,
    operand,
  };
}

function tryEvaluatePartial(tokens: string[]): number | null {
  const trimmed = [...tokens];
  if (trimmed.length > 0 && OPERATORS.includes(trimmed[trimmed.length - 1] as Operator)) {
    trimmed.pop();
  }
  if (trimmed.length < 1) {
    return null;
  }
  const result = evaluateExpression(trimmed);
  return result.error ? null : result.value;
}

function syncState(state: CalculatorState, patch: Partial<CalculatorState>): CalculatorState {
  const nextState = { ...state, ...patch };
  return {
    ...nextState,
    displayValue: nextState.error ? nextState.displayValue : nextState.currentInput,
  };
}

function resetErrorIfNeeded(state: CalculatorState): CalculatorState {
  if (!state.error) {
    return state;
  }
  return createInitialState();
}

function normalizeNumberString(value: string) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return "0";
  }
  return Number.isInteger(parsed) ? String(parsed) : String(Number(parsed.toFixed(8)));
}
