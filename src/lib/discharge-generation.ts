import type { Patient } from "@/lib/auth";
import type { ChatMessage } from "@/lib/chat";
import {
  emptyDischargeFields,
  type DischargeFields,
  type DischargeSummaryInput,
} from "@/lib/discharge";
import type { StaffReport } from "@/lib/reports";

function localDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16).replace("T", " ");
}

function unique(lines: string[]): string[] {
  const seen = new Set<string>();
  return lines.filter((line) => {
    const key = line.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function numbered(lines: string[]): string {
  const values = unique(lines);
  return values.map((line, index) => `${index + 1}. ${line}`).join("\n");
}

function extractLabValues(text: string): string[] {
  const results: string[] = [];
  const patterns = [
    /\b(?:BP|blood pressure)\s*[:\-]?\s*\d+\s*\/\s*\d+(?:\s*mmHg)?/gi,
    /\b(?:HR|pulse|heart rate)\s*[:\-]?\s*\d+(?:\s*\/\s*min)?/gi,
    /\bSpO2\s*[:\-]?\s*\d+\s*%/gi,
    /\b(?:temperature|temp)\s*[:\-]?\s*\d+(?:\.\d+)?\s*(?:°\s*C|C|F)?/gi,
    /\b(?:RR|respiratory rate)\s*[:\-]?\s*\d+(?:\s*\/\s*min)?/gi,
    /\b(?:Hb|haemoglobin|hemoglobin)\s*[:\-]?\s*\d+(?:\.\d+)?(?:\s*g\/?dl)?/gi,
    /\b(?:WBC|白细胞|total count|TC)\s*[:\-]?\s*\d+(?:\.\d+)?/gi,
  ];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) results.push(match[0].trim());
  }
  return unique(results);
}

function diagnosisFromPatient(patient: Patient): string {
  const assessmentDiagnosis = patient.initialAssessment?.fields.secondaryDiagnosis?.trim() ?? "";
  return [patient.diagnosis, assessmentDiagnosis].filter(Boolean).join("; ");
}

export function buildGeneratedDischargeSummary({
  patient,
  messages,
  reports,
  dischargedAt = new Date().toISOString(),
  signedInName = "",
}: {
  patient: Patient;
  messages: ChatMessage[];
  reports: StaffReport[];
  dischargedAt?: string;
  signedInName?: string;
}): DischargeSummaryInput {
  const fields: DischargeFields = emptyDischargeFields();
  const patientMessages = messages
    .filter((message) => message.channelId === patient.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const patientReports = reports
    .filter((report) => report.patientId === patient.id && report.status === "submitted")
    .sort((a, b) => (a.date || a.createdAt).localeCompare(b.date || b.createdAt));

  fields.dischargedAt = localDateTime(dischargedAt);
  fields.ipdNo = patient.id;
  fields.authorizedSignatory = patient.careProviderName || signedInName;
  fields.notes = `Latest palliative care summary generated from ${patientMessages.length} treatment update(s) and ${patientReports.length} submitted report(s). Review and edit before finalising. This does not replace the old discharge summary uploaded during onboarding.`;

  const careSections: string[] = [];
  if (patient.careNotes.trim()) careSections.push(`Care notes: ${patient.careNotes.trim()}`);

  const assessment = patient.initialAssessment;
  if (assessment) {
    const admission = assessment.fields.dateOfAdmission;
    const management = assessment.fields.medicalManagement;
    if (admission || management) {
      careSections.push(
        [
          admission ? `Admitted: ${admission}` : "",
          management ? `Initial medical management: ${management}` : "",
        ]
          .filter(Boolean)
          .join(" · "),
      );
    }
    for (const note of assessment.progressNotes) {
      const text = note.progress.trim();
      if (text) {
        careSections.push(
          `${note.dateTime ? `[${note.dateTime}] ` : ""}${text}${
            note.signature ? ` — ${note.signature}` : ""
          }`,
        );
      }
    }
  }

  for (const report of patientReports) {
    const text = report.correctedText.trim() || report.generatedText.trim();
    if (text) {
      careSections.push(`${report.date ? `[${report.date}] ` : ""}${text}`);
    }
  }

  for (const message of patientMessages) {
    if (message.text.trim()) {
      careSections.push(`[${localDateTime(message.createdAt)}] ${message.text.trim()}`);
    }
  }

  fields.courseInHospital = numbered(careSections);

  const vitals = [
    ...patientReports.flatMap((report) => extractLabValues(report.correctedText)),
    ...patientMessages.flatMap((message) => extractLabValues(message.text)),
  ];
  fields.vitalsOnDischarge = numbered(vitals);

  const medicationLines: string[] = [];
  for (const medication of assessment?.medications ?? []) {
    const parts = [
      medication.medicineName,
      medication.dose,
      medication.route,
      medication.frequency,
    ].filter(Boolean);
    if (parts.length) medicationLines.push(parts.join(" · "));
  }
  const medicationPatterns = [
    /\b(?:tab|tablet|cap|capsule|inj|injection|syrup|mg|ml)\b[^\n.;]*/gi,
    /\b\d+\s*(?:mg|mcg|ml|units?)\b[^\n.;]*/gi,
  ];
  for (const text of [...patientReports.map((r) => r.correctedText), ...patientMessages.map((m) => m.text)]) {
    for (const pattern of medicationPatterns) {
      for (const match of text.matchAll(pattern)) medicationLines.push(match[0].trim());
    }
  }
  fields.medications = numbered(medicationLines);

  const diagnosis = diagnosisFromPatient(patient);
  fields.adviceAtDischarge = diagnosis
    ? `Continue palliative care for ${diagnosis}. Follow the medication list above and review as needed.`
    : "Continue palliative care and follow the medication list above. Review as needed.";

  return {
    fields,
    documents: [],
  };
}
