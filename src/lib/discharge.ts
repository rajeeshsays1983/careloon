import type { MediaAttachment } from "@/lib/attachments";

export const DISCHARGE_FIELD_KEYS = [
  "dischargedAt",
  "dischargeType",
  "ipdNo",
  "courseInHospital",
  "vitalsOnDischarge",
  "medications",
  "adviceAtDischarge",
  "authorizedSignatory",
  "notes",
] as const;

export type DischargeField = (typeof DISCHARGE_FIELD_KEYS)[number];
export type DischargeFields = Record<DischargeField, string>;

export type DischargeSummaryInput = {
  fields: DischargeFields;
  documents: MediaAttachment[];
};

export type DischargeSummary = DischargeSummaryInput & {
  savedAt: string;
};

export function emptyDischargeFields(): DischargeFields {
  const fields = {} as DischargeFields;
  for (const key of DISCHARGE_FIELD_KEYS) fields[key] = "";
  return fields;
}
