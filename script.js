// ---------- Get elements from the page ----------
const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const buttons = document.querySelectorAll(".btn");

// ---------- Calculator state ----------
let expression = "";        // what the user has typed so far, e.g. "12+5×3"
let justCalculated = false; // true right after pressing "="

const operators = ["+", "−", "×", "÷", "%"];

// ---------- Show the expression on screen ----------
function updateDisplay() {
  expressionEl.textContent = expression;
}

// ---------- Add a number, dot or operator ----------
function addValue(value) {
  const lastChar = expression.slice(-1);
  const isOperator = operators.includes(value);

  // After "=", typing a number starts fresh; typing an operator continues from the result
  if (justCalculated) {
    if (!isOperator) expression = "";
    justCalculated = false;
  }

  if (isOperator) {
    // An expression can't start with an operator (except minus for negative numbers)
    if (expression === "" && value !== "−") return;

    // Don't allow two operators in a row - replace the old one
    // (but "%" can follow a number, and a number can follow "%")
    if (operators.includes(lastChar) && lastChar !== "%") {
      expression = expression.slice(0, -1);
    }
  }

  // Don't allow two dots in the same number (e.g. 1.2.3)
  if (value === ".") {
    const currentNumber = expression.split(/[+−×÷%]/).pop();
    if (currentNumber.includes(".")) return;
  }

  expression += value;
  updateDisplay();
}

// ---------- Clear everything ----------
function clearAll() {
  expression = "";
  justCalculated = false;
  resultEl.textContent = "0";
  updateDisplay();
}

// ---------- Delete the last character ----------
function deleteLast() {
  if (justCalculated) return;
  expression = expression.slice(0, -1);
  updateDisplay();
}

// ---------- Calculate the answer using eval() ----------
function calculate() {
  if (expression === "") return;

  // 1. Convert the symbols on the buttons into symbols JavaScript understands
  let jsExpression = expression
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/%/g, "/100");

  // 2. Remove a trailing operator, e.g. "5+" becomes "5"
  jsExpression = jsExpression.replace(/[+\-*/]+$/, "");

  // 3. Safety check: only numbers and math symbols are allowed inside eval()
  if (!/^[0-9+\-*/.()\s]+$/.test(jsExpression)) {
    resultEl.textContent = "Error";
    return;
  }

  try {
    const answer = eval(jsExpression);

    // Dividing by zero gives Infinity, which we show as an error
    if (!isFinite(answer)) {
      resultEl.textContent = "Error";
      return;
    }

    // Round to fix tiny decimal mistakes (0.1 + 0.2 = 0.30000000000000004)
    const rounded = parseFloat(answer.toFixed(10));

    resultEl.textContent = rounded;
    expression = String(rounded).replace("-", "−"); // so the answer can be used in the next calculation
    expressionEl.textContent = jsExpression.replace(/\*/g, "×").replace(/\//g, "÷") + " =";
    justCalculated = true;
  } catch (error) {
    resultEl.textContent = "Error";
  }
}

// ---------- Button clicks ----------
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;

    if (action === "clear") clearAll();
    else if (action === "delete") deleteLast();
    else if (action === "equals") calculate();
    else addValue(button.dataset.value);
  });
});

// ---------- Keyboard support ----------
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9.]$/.test(key)) addValue(key);
  else if (key === "+") addValue("+");
  else if (key === "-") addValue("−");
  else if (key === "*") addValue("×");
  else if (key === "/") { event.preventDefault(); addValue("÷"); }
  else if (key === "%") addValue("%");
  else if (key === "Enter" || key === "=") { event.preventDefault(); calculate(); }
  else if (key === "Backspace") deleteLast();
  else if (key === "Escape") clearAll();
});
