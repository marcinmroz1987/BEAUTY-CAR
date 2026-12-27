type ErrorContext = Record<string, unknown>;

export function reportAppError(error: unknown, context: ErrorContext = {}) {
  console.error("[BEAUTY-CAR] Application error", {
    error,
    ...context,
    ...(typeof window !== "undefined" ? { path: window.location.pathname } : {}),
  });
}
