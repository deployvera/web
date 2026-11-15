/** Build-time UI companion to the API's authoritative INTERNAL_MODE guard. */
  .trim()
  .toLowerCase()
  .replace(/^@/, "");

export const isAllowedInternalEmail = (email: string) =>
  email.trim().toLowerCase().endsWith(`@${internalEmailDomain}`);
