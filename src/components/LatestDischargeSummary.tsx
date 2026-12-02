"use client";

import { useState } from "react";
import { formatBytes } from "@/lib/attachments";
import { saveGeneratedDischargeSummary, type Patient } from "@/lib/auth";
import {
  DISCHARGE_FIELD_KEYS,
  emptyDischargeFields,
  type DischargeField,
  type DischargeFields,
} from "@/lib/discharge";

const FIELD_LABELS: Record<DischargeField, string> = {
  dischargedAt: "Discharged date & time",
  dischargeType: "Discharge type",
  ipdNo: "Care reference",
  courseInHospital: "Course in hospital",
  vitalsOnDischarge: "Vitals on discharge",
  medications: "Medications at discharge",
  adviceAtDischarge: "Advice at discharge",
  authorizedSignatory: "Authorized signatory",
  notes: "Notes",
};

const inputClass =
  "w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none ring-brand/20 transition placeholder:text-slate-400 focus:border-brand focus:ring-4";

export function LatestDischargeSummary({ patient }: { patient: Patient }) {
  const summary = patient.generatedDischargeSummary;
  const [editing, setEditing] = useState(false);
  const [fields, setFields] = useState<DischargeFields>(() =>
    summary ? { ...emptyDischargeFields(), ...summary.fields } : emptyDischargeFields(),
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!summary) return;
    setSaving(true);
    setError("");
    try {
      const input: DischargeFields = Object.fromEntries(
        Object.entries(fields).map(([key, value]) => [key, value.trim()]),
      ) as DischargeFields;
      const updated = await saveGeneratedDischargeSummary(patient.id, {
        fields: input,
        documents: summary.documents,
      });
      if (!updated) throw new Error("Patient not found.");
      setEditing(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save the latest discharge summary. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Latest discharge summary
          </p>
          <h2 className="mt-1 text-base font-semibold text-slate-900">
            Palliative care discharge summary
          </h2>
          <p className="mt-1 text-xs text-muted">
            Generated from Treatment records. This is separate from the old discharge summary in
            Patient onboarding.
          </p>
        </div>
        {summary ? (
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
            Generated {new Date(summary.savedAt).toLocaleString()}
          </span>
        ) : (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Not generated
          </span>
        )}
      </div>

      {!summary ? (
        <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-sm text-muted">
          Use “Generate discharge summary” above to create the latest summary from this patient&apos;s
          treatment records.
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {editing ? (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setFields({ ...emptyDischargeFields(), ...summary.fields });
                    setError("");
                  }}
                  className="rounded-xl border border-border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Edit latest summary
              </button>
            )}
          </div>

          {editing ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {DISCHARGE_FIELD_KEYS.map((key) => (
                <div key={key} className={key === "courseInHospital" ? "sm:col-span-2" : ""}>
                  <label htmlFor={`latest-${key}`} className="mb-1 block text-xs font-medium text-slate-700">
                    {FIELD_LABELS[key]}
                  </label>
                  <textarea
                    id={`latest-${key}`}
                    value={fields[key]}
                    onChange={(event) => setFields((prev) => ({ ...prev, [key]: event.target.value }))}
                    className={`${inputClass} min-h-20 resize-y`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {DISCHARGE_FIELD_KEYS.filter((key) => summary.fields[key]).map((key) => (
                <div
                  key={key}
                  className={`rounded-xl bg-slate-50 px-3 py-2 ${
                    key === "courseInHospital" ? "sm:col-span-2" : ""
                  }`}
                >
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {FIELD_LABELS[key]}
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
                    {summary.fields[key]}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {summary.documents.length > 0 ? (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Documents</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {summary.documents.map((document) => (
                  <li key={document.id}>
                    <a
                      href={document.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <span className="truncate">{document.name}</span>
                      <span className="shrink-0 text-xs text-muted">{formatBytes(document.size)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      )}

      {error ? (
        <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
