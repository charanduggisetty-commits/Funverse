/**
 * Safe, deterministic arithmetic expression evaluator for the Chull Bull
 * Casio-style calculator. NEVER uses eval() or new Function().
 * Supports +, -, *, /, %, parentheses, decimals, and unary minus.
 */
export function evaluateCalculatorExpression(raw: string): number | null {
  const expr = raw
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\s+/g, "");

  if (!expr || expr.length > 80) return null;
  if (!/^[0-9+\-*/().%]+$/.test(expr)) return null;

  let pos = 0;

  function parseExpression(): number {
    let left = parseTerm();
    while (pos < expr.length && (expr[pos] === "+" || expr[pos] === "-")) {
      const op = expr[pos++];
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (pos < expr.length && (expr[pos] === "*" || expr[pos] === "/" || expr[pos] === "%")) {
      const op = expr[pos++];
      const right = parseFactor();
      if (op === "*") left = left * right;
      else if (op === "/") {
        if (right === 0) throw new Error("DIV_ZERO");
        left = left / right;
      } else {
        if (right === 0) throw new Error("DIV_ZERO");
        left = left % right;
      }
    }
    return left;
  }

  function parseFactor(): number {
    if (expr[pos] === "+") {
      pos++;
      return parseFactor();
    }
    if (expr[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    if (expr[pos] === "(") {
      pos++;
      const val = parseExpression();
      if (expr[pos] !== ")") throw new Error("UNCLOSED_PAREN");
      pos++;
      return val;
    }
    const start = pos;
    let seenDot = false;
    while (pos < expr.length && ((expr[pos] >= "0" && expr[pos] <= "9") || expr[pos] === ".")) {
      if (expr[pos] === ".") {
        if (seenDot) throw new Error("INVALID_NUM");
        seenDot = true;
      }
      pos++;
    }
    if (start === pos) throw new Error("EXPECTED_NUM");
    const num = Number(expr.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error("NON_FINITE");
    return num;
  }

  try {
    const result = parseExpression();
    if (pos !== expr.length || !Number.isFinite(result)) return null;
    // Clean floating-point noise like 0.1 + 0.2 = 0.30000000000000004
    return Number(result.toPrecision(12));
  } catch {
    return null;
  }
}
