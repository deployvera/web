import type { TranslationKey } from "../../../i18n/translations";
import { methodOf } from "./detection-defaults";
import type { FormValues } from "./form-values";

export type SummaryRow = { label: TranslationKey; value: string; valueKey?: TranslationKey };

const METHOD_KEY = { auto: "dw.methodAuto", dockerfile: "dw.methodDockerfile", static: "dw.methodStatic", compose: "dw.methodCompose" } as const;

export const methodKey = (values: Pick<FormValues, "buildPack" | "isStatic">): TranslationKey =>
  METHOD_KEY[methodOf(values.buildPack, values.isStatic)];

/**
 * Advanced settings that differ from their defaults, in the same applicability
 * rules the payload uses (a value that would not be sent is not listed).
 * Environment values never appear here.
 */
export function advancedRows(values: FormValues): SummaryRow[] {
  const nixpacks = values.buildPack === "nixpacks";
  const rows: SummaryRow[] = [];
  if (nixpacks && values.nodeVersion !== "auto") rows.push({ label: "dw.rvNode", value: values.nodeVersion });
  if (nixpacks && values.pythonVersion !== "auto") rows.push({ label: "dw.rvPython", value: values.pythonVersion });
  if (nixpacks && !values.isStatic && values.phpVersion !== "auto") rows.push({ label: "dw.rvPhp", value: values.phpVersion });
  const commands: Array<[TranslationKey, string]> = [["dw.rvInstall", values.installCommand], ["dw.rvBuild", values.buildCommand]];
  if (!values.isStatic) commands.push(["dw.rvStart", values.startCommand]);
  if (nixpacks) for (const [label, value] of commands) if (value.trim()) rows.push({ label, value: value.trim() });
  if (nixpacks && values.isStatic) rows.push({ label: "dw.rvPublish", value: values.publishDirectory.trim() || "/dist" });
  if (values.baseDirectory.trim()) rows.push({ label: "dw.rvBase", value: values.baseDirectory.trim() });
  if (values.buildPack === "dockerfile" && values.dockerfileLocation.trim()) rows.push({ label: "dw.rvDockerfile", value: values.dockerfileLocation.trim() });
  return rows;
}
