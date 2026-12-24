import type { LegalSection } from "../documents";
export const s = (heading: string, body?: string[], list?: string[]): LegalSection => ({ heading, ...(body ? { body } : {}), ...(list ? { list } : {}) });
