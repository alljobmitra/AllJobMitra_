export function getDatabaseErrorCode(error: unknown): string | undefined {
  return error && typeof error === "object" && "code" in error && typeof error.code === "string"
    ? error.code
    : undefined;
}

export function isDatabaseUnavailableError(error: unknown): boolean {
  const code = getDatabaseErrorCode(error);
  return code === "P1001" || code === "P1002" || code === "P1017";
}

export function isMissingDatabaseTableError(error: unknown): boolean {
  return getDatabaseErrorCode(error) === "P2021";
}
