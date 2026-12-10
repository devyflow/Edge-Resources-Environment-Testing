export const visitorStart = 3333;
export const visitorKey = "devyflow-visitor-v1";

export function visitorId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function displayTotal(browsers: number) {
  return visitorStart + Math.max(0, browsers - 1);
}

export function isVisitorCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= visitorStart;
}

export function ordinalSuffix(number: number) {
  return number % 100 >= 11 && number % 100 <= 13 ? "th"
    : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[number % 10] ?? "th";
}
