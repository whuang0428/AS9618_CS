// Each response uses the taught example. Only the separate transfer prompt is new to students.
export function entry(title, rows, model, transfer, answer) {
  return {title, rows, model, transfer, answer};
}
