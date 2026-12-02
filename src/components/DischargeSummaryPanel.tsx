"use client";

import { useState } from "react";
import { DOCUMENT_ATTACHMENT_ACCEPT, type MediaAttachment } from "@/lib/attachments";
import { MediaAttachmentEditor } from "@/components/MediaAttachmentEditor";
import {
  DISCHARGE_FIELD_KEYS,
  emptyDischargeFields,
  type DischargeField,
  type DischargeFields,
  type DischargeSummaryInput,
} from "@/lib/discharge";
import { saveDischargeSummary, type Patient } from "@/lib/auth";

type FieldDefinition = {
  key: DischargeField;
  label: string;
  mode?: "text" | "textarea";
  wide?: boolean;
  placeholder?: string;
  options?: readonly string[];
};

const DISCHARGE_TYPE_OPTIONS = [
  "Routine",
  "Transfer",
  "Left against medical advice",
  "Expired",
  "Other",
] as const;

const DETAILS_FIELDS: FieldDefinition[] = [
  { key: "dischargedAt", label: "Discharged date & time", placeholder: "01/11/2025 12:00 AM" },
  { key: "dischargeType", label: "Discharge type", options: DISCHARGE_TYPE_OPTIONS },
  { key: "ipdNo", label: "IPD No." },
];

const CLINICAL_FIELDS: FieldDefinition[] = [
  {
    key: "courseInHospital",
    label: "Course in hospital",
    mode: "textarea",
    wide: true,
  },
  { key: "vitalsOnDischarge", label: "Vitals on discharge", mode: "textarea", wide: true },
  {
    key: "medications",
    label: "Medications at discharge",
    mode: "textarea",
    wide: true,
  },
  {
    key: "adviceAtDischarge",
    label: "Advice at discharge",
    mode: "textarea",
    wide: true,
  },
  { key: "authorizedSignatory", label: "Authorized signatory" },
  { key: "notes", label: "Notes", mode: "textarea", wide: true },
];

function hasSummaryContent(fields: DischargeFields, documents: MediaAttachment[]): boolean {
  return DISCHARGE_FIELD_KEYS.some((key) => fields[key].trim()) || documents.length > 0;
}

export function DischargeSummaryPanel({
  patient,
  onSaved,
}: {
  patient: Patient | null;
  onSaved?: (patient: Patient) => void;
}) {
  const existing = patient?.dischargeSummary ?? null;
  const [fields, setFields] = useState<DischargeFields>(() =>
    existing ? { ...emptyDischargeFields(), ...existing.fields } : emptyDischargeFields(),
  );
  const [documents, setDocuments] = useState<MediaAttachment[]>(() =>
    existing?.documents.map((document) => ({ ...document })) ?? [],
  );
  const [savedAt, setSavedAt] = useState<string | null>(existing?.savedAt ?? null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  function updateField(key: DischargeField, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!patient) {
      setError("Use Edit on a patient review card before saving a discharge summary.");
      return;
    }

    const input: DischargeSummaryInput = {
      fields: Object.fromEntries(
        Object.entries(fields).map(([key, value]) => [key, value.trim()]),
      ) as DischargeFields,
      documents,
    };
    const isEmpty = !hasSummaryContent(fields, documents);

    setSaving(true);
    try {
      const updated = await saveDischargeSummary(patient.id, input);
      if (!updated) throw new Error("The patient could not be found. Please try again.");
      setSavedAt(updated.dischargeSummary?.savedAt ?? null);
      setSuccess(
        isEmpty
          ? "No old discharge summary saved. You can add one later."
          : `Old discharge summary saved for ${updated.fullName}.`,
      );
      onSaved?.(updated);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save the discharge summary. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (!patient) {
    return (
      <section className="rounded-3xl border border-dashed border-border bg-white px-4 py-10 text-center">
        <p className="text-sm font-medium text-slate-800">No patient selected</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">
          Use Edit on a pending or approved patient card to open that patient, then add the old
          discharge summary here.
        </p>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Old discharge summary</h2>
            <p className="mt-1 text-sm text-muted">
              Optional. Upload the pre-existing discharge summary for the patient opened through
              Edit. This is separate from the latest summary generated in Treatment.
            </p>
          </div>
          {savedAt ? (
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
              Uploaded {new Date(savedAt).toLocaleDateString()}
            </span>
          ) : (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              Not uploaded
            </span>
          )}
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
          <p>
            <span className="font-semibold">Patient:</span> {patient.fullName} · DOB{" "}
            {patient.dateOfBirth || "-"} · {patient.gender || "Gender not set"}
          </p>
          <p className="mt-1">
            <span className="font-semibold">Primary diagnosis:</span>{" "}
            {patient.diagnosis || "Not recorded in Patient details"}
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-700">
          Summary details
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {[...DETAILS_FIELDS, ...CLINICAL_FIELDS].map((definition) => (
            <div key={definition.key} className={definition.wide ? "sm:col-span-2" : ""}>
              <label
                htmlFor={`discharge-${definition.key}`}
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                {definition.label}
              </label>
              {definition.options ? (
                <select
                  id={`discharge-${definition.key}`}
                  value={fields[definition.key]}
                  onChange={(event) => updateField(definition.key, event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select {definition.label.toLowerCase()}</option>
                  {definition.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : definition.mode === "textarea" ? (
                <textarea
                  id={`discharge-${definition.key}`}
                  value={fields[definition.key]}
                  onChange={(event) => updateField(definition.key, event.target.value)}
                  className={`${inputClass} min-h-20 resize-y`}
                  placeholder={definition.placeholder}
                />
              ) : (
                <input
                  id={`discharge-${definition.key}`}
                  type="text"
                  value={fields[definition.key]}
                  onChange={(event) => updateField(definition.key, event.target.value)}
                  className={inputClass}
                  placeholder={definition.placeholder}
                />
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">Documents</h3>
        <p className="mt-1 text-xs text-muted">PDF or image copies of the discharge summary.</p>
        <div className="mt-4">
          <MediaAttachmentEditor
            attachments={documents}
            onChange={setDocuments}
            label="Old discharge summary documents"
            buttonLabel="Add PDF / image"
            accept={DOCUMENT_ATTACHMENT_ACCEPT}
          />
        </div>
      </section>

      {error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {success ? (
        <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm text-teal-800">{success}</p>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-xl bg-brand px-4 py-3 text-base font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-70"
      >
        {saving ? "Saving..." : "Save old discharge summary"}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none ring-brand/20 transition placeholder:text-slate-400 focus:border-brand focus:ring-4";
