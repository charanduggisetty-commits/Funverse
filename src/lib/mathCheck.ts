import type { QuizQuestion } from "@/types";

export interface MathCheckSpec {
  op:
    | "add"
    | "sub"
    | "mul"
    | "div"
    | "pow"
    | "pct"
    | "seq_next"
    | "fraction_sum"
    | "area_rect"
    | "perimeter_rect";
  args: number[];
  expected: number;
}

/**
 * Deterministically computes the expected answer for a quiz mathCheck spec.
 * Used by unit tests to verify every maths answer key in the question bank.
 */
export function evaluateMathCheck(spec: MathCheckSpec): number {
  const { op, args } = spec;
  switch (op) {
    case "add":
      return args.reduce((sum, n) => sum + n, 0);
    case "sub":
      if (args.length < 2) throw new Error("sub requires 2 args");
      return args[0] - args[1];
    case "mul":
      return args.reduce((prod, n) => prod * n, 1);
    case "div":
      if (args.length < 2 || args[1] === 0) throw new Error("invalid div args");
      return args[0] / args[1];
    case "pow":
      if (args.length < 2) throw new Error("pow requires 2 args");
      return Math.pow(args[0], args[1]);
    case "pct":
      // args: [percent, total] -> (percent / 100) * total
      if (args.length < 2) throw new Error("pct requires 2 args");
      return (args[0] / 100) * args[1];
    case "seq_next": {
      // Constant difference or constant ratio sequence
      if (args.length < 3) throw new Error("seq_next requires >= 3 args");
      const diffs = args.slice(1).map((v, i) => v - args[i]);
      const allSameDiff = diffs.every((d) => d === diffs[0]);
      if (allSameDiff) return args[args.length - 1] + diffs[0];
      const ratios = args.slice(1).map((v, i) => v / args[i]);
      const allSameRatio = ratios.every((r) => Math.abs(r - ratios[0]) < 1e-9);
      if (allSameRatio) return args[args.length - 1] * ratios[0];
      throw new Error("Non-uniform sequence in seq_next");
    }
    case "fraction_sum": {
      // args: [num1, den1, num2, den2] -> decimal sum rounded to 6 decimals
      if (args.length < 4 || args[1] === 0 || args[3] === 0) {
        throw new Error("invalid fraction_sum args");
      }
      return Number(((args[0] / args[1]) + (args[2] / args[3])).toFixed(6));
    }
    case "area_rect":
      if (args.length < 2) throw new Error("area_rect requires 2 args");
      return args[0] * args[1];
    case "perimeter_rect":
      if (args.length < 2) throw new Error("perimeter_rect requires 2 args");
      return 2 * (args[0] + args[1]);
  }
}

export function verifyQuizMathQuestion(q: QuizQuestion): {
  valid: boolean;
  reason?: string;
} {
  if (!q.mathCheck) return { valid: false, reason: "Missing mathCheck spec" };
  const computed = evaluateMathCheck(q.mathCheck);
  if (Math.abs(computed - q.mathCheck.expected) > 1e-6) {
    return {
      valid: false,
      reason: `mathCheck mismatch: computed ${computed} != expected ${q.mathCheck.expected}`,
    };
  }
  const selectedOption = q.options[q.correctIndex].en;
  // Extract numeric value from the English option label
  const match = selectedOption.match(/-?\d+(\.\d+)?/);
  if (!match) {
    return {
      valid: false,
      reason: `Correct option "${selectedOption}" contains no number`,
    };
  }
  const parsed = Number(match[0]);
  if (Math.abs(parsed - computed) > 1e-6) {
    return {
      valid: false,
      reason: `Correct option value ${parsed} != computed ${computed}`,
    };
  }
  return { valid: true };
}
