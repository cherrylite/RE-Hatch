import {
  appendDecimal,
  appendDigit,
  backspace,
  chooseOperator,
  clearAll,
  createInitialState,
  evaluate,
} from "../src/utils/calculatorEngine";

function enterNumber(state: ReturnType<typeof createInitialState>, value: string) {
  return value.split("").reduce((current, char) => {
    if (char === ".") {
      return appendDecimal(current);
    }
    return appendDigit(current, char);
  }, state);
}

describe("calculatorEngine", () => {
  it("adds numbers", () => {
    let state = createInitialState();
    state = enterNumber(state, "12");
    state = chooseOperator(state, "+");
    state = enterNumber(state, "8");
    const outcome = evaluate(state);
    expect(outcome.state.displayValue).toBe("20");
  });

  it("handles operator precedence", () => {
    let state = createInitialState();
    state = enterNumber(state, "2");
    state = chooseOperator(state, "+");
    state = enterNumber(state, "3");
    state = chooseOperator(state, "×");
    state = enterNumber(state, "4");
    const outcome = evaluate(state);
    expect(outcome.state.displayValue).toBe("14");
  });

  it("supports decimals", () => {
    let state = createInitialState();
    state = enterNumber(state, "3.5");
    state = chooseOperator(state, "+");
    state = enterNumber(state, "1.2");
    const outcome = evaluate(state);
    expect(outcome.state.displayValue).toBe("4.7");
  });

  it("prevents division by zero", () => {
    let state = createInitialState();
    state = enterNumber(state, "9");
    state = chooseOperator(state, "÷");
    state = enterNumber(state, "0");
    const outcome = evaluate(state);
    expect(outcome.state.error).toBe("DIVIDE_BY_ZERO");
  });

  it("backspace removes current digits", () => {
    let state = createInitialState();
    state = enterNumber(state, "123");
    state = backspace(state);
    expect(state.displayValue).toBe("12");
  });

  it("repeats the last operation on repeated equals", () => {
    let state = createInitialState();
    state = enterNumber(state, "5");
    state = chooseOperator(state, "+");
    state = enterNumber(state, "2");
    state = evaluate(state).state;
    state = evaluate(state).state;
    expect(state.displayValue).toBe("9");
  });

  it("overwrites the result when the next number is typed", () => {
    let state = createInitialState();
    state = enterNumber(state, "7");
    state = chooseOperator(state, "×");
    state = enterNumber(state, "3");
    state = evaluate(state).state;
    state = appendDigit(state, "4");
    expect(state.displayValue).toBe("4");
  });

  it("clears everything", () => {
    let state = createInitialState();
    state = enterNumber(state, "77");
    state = clearAll();
    expect(state.displayValue).toBe("0");
  });
});
