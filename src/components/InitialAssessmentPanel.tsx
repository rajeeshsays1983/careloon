"use client";

import { Fragment, useLayoutEffect, useRef, useState } from "react";
import {
  emptyAssessmentFields,
  type AssessmentField,
  type AssessmentFields,
  type AssessmentMedication,
  type AssessmentProgressNote,
  type InitialAssessmentInput,
} from "@/lib/assessment";
import { saveInitialAssessment, type Patient } from "@/lib/auth";

type FieldMode = "text" | "textarea" | "date" | "datetime-local";

type FieldDefinition = {
  key: AssessmentField;
  label: string;
  mode?: FieldMode;
  wide?: boolean;
  placeholder?: string;
  options?: readonly string[];
  autoGrow?: boolean;
  heading?: string;
};

const RESPIRATORY_SUPPORT_OPTIONS = [
  "Room air",
  "Nasal cannula",
  "Face mask",
  "High-flow oxygen",
  "Non-invasive ventilation",
  "Ventilator",
] as const;
const SKIN_OPTIONS = ["Intact", "Redness", "Open wound", "Not assessed"] as const;
const PRESSURE_INJURY_OPTIONS = [
  "None",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Unstageable",
] as const;
const HEAD_ELEVATION_OPTIONS = ["0°", "30°", "45°", "60°", "As tolerated"] as const;
const FEEDING_ROUTE_OPTIONS = [
  "Oral",
  "Nasal gastric tube",
  "Ryle's tube",
  "PEG",
  "Nil by mouth",
] as const;
const BOWEL_OPTIONS = ["Regular", "Constipated", "Diarrhoea", "Incontinent", "Not assessed"] as const;
const BLADDER_OPTIONS = [
  "Continent",
  "Indwelling catheter",
  "Intermittent catheter",
  "Incontinent",
  "Not assessed",
] as const;
const SWALLOW_OPTIONS = ["Normal", "Dysphagia", "Modified diet", "Nil by mouth", "Not assessed"] as const;
const SECRETION_OPTIONS = ["None", "Mild", "Moderate", "Severe"] as const;
const SPUTUM_COLOUR_OPTIONS = [
  "Clear",
  "White",
  "Yellow",
  "Green",
  "Blood-stained",
] as const;
const SPUTUM_CONSISTENCY_OPTIONS = ["Thin", "Thick", "Viscous", "Not assessed"] as const;
const CULTURE_OPTIONS = ["Not done", "Pending", "Negative", "Positive"] as const;
const MRC_OPTIONS = ["0", "1", "2", "3", "4", "5"] as const;
const TONE_OPTIONS = ["Normal", "Increased", "Decreased", "Flaccid"] as const;
const BULK_OPTIONS = ["Normal", "Reduced", "Wasted"] as const;
const ROM_OPTIONS = ["Full", "Limited", "Restricted", "Not assessed"] as const;
const REFLEX_OPTIONS = ["Normal", "Brisk", "Reduced", "Absent", "Not assessed"] as const;
const SENSORY_OPTIONS = ["Intact", "Reduced", "Absent", "Not assessed"] as const;
const COORDINATION_OPTIONS = ["Intact", "Impaired", "Not assessed"] as const;
const SPEECH_OPTIONS = [
  "Normal",
  "Dysarthria",
  "Aphasia",
  "Non-verbal",
  "Not assessed",
] as const;
const SLEEP_OPTIONS = ["Normal", "Disturbed", "Insomnia", "Excessive sleep"] as const;
const MOBILITY_OPTIONS = ["Independent", "Assisted", "Dependent", "Not assessed"] as const;
const AMBULATION_OPTIONS = [
  "Independent",
  "Assisted",
  "Wheelchair",
  "Bed bound",
  "Not assessed",
] as const;

type SectionDefinition =
  | { title: string; fields: FieldDefinition[]; custom?: undefined }
  | { title: string; custom: "medications" | "progressNotes" };

const ASSESSMENT_SECTIONS: SectionDefinition[] = [
  {
    title: "1. Admission & assessment information",
    fields: [
      { key: "uhidMrn", label: "UHID / MRN" },
      { key: "roomBedNo", label: "Room / Bed No." },
      { key: "dateOfAdmission", label: "Date of admission", mode: "date" },
      { key: "dateOfAssessment", label: "Date of assessment", mode: "date" },
      {
        key: "referringHospitalConsultant",
        label: "Referring hospital / Consultant",
      },
    ],
  },
  {
    title: "2. Diagnosis & medical history",
    fields: [
      { key: "secondaryDiagnosis", label: "Secondary diagnosis" },
      { key: "presentingComplaints", label: "Presenting complaints", mode: "textarea", wide: true },
      {
        key: "historyPresentIllness",
        label: "History of present illness",
        mode: "textarea",
        wide: true,
      },
      {
        key: "pastMedicalHistory",
        label: "Past medical history",
        mode: "textarea",
        wide: true,
      },
      {
        key: "pastSurgicalHistory",
        label: "Past surgical history",
        mode: "textarea",
        wide: true,
      },
      {
        key: "relevantComorbidities",
        label: "Relevant comorbidities",
        mode: "textarea",
        wide: true,
      },
      { key: "knownAllergies", label: "Known allergies", mode: "textarea", wide: true },
    ],
  },
  {
    title: "3. Vital parameters",
    fields: [
      { key: "heartRate", label: "Heart rate (HR)", placeholder: "bpm" },
      { key: "bloodPressure", label: "Blood pressure (BP)", placeholder: "mmHg" },
      { key: "respiratoryRate", label: "Respiratory rate (RR)", placeholder: "breaths/min" },
      { key: "temperature", label: "Temperature", placeholder: "°C" },
      { key: "spo2", label: "SpO₂", placeholder: "%" },
    ],
  },
  {
    title: "4. General & clinical assessment",
    fields: [
      { key: "sensoriumConsciousness", label: "Sensorium / Consciousness" },
      { key: "gcs", label: "GCS (E / V / M)" },
      { key: "tubesLines", label: "Tubes / Lines in situ", autoGrow: true },
      {
        key: "tracheostomyStatus",
        label: "Tracheostomy status",
        options: ["None", "In situ", "Decannulated", "Not assessed"],
      },
      {
        key: "oxygenRespiratorySupport",
        label: "Oxygen / Respiratory support",
        options: RESPIRATORY_SUPPORT_OPTIONS,
      },
      { key: "skinIntegrity", label: "Skin integrity", options: SKIN_OPTIONS },
      {
        key: "pressureInjury",
        label: "Pressure injury (Site / Grade)",
        options: PRESSURE_INJURY_OPTIONS,
      },
      {
        key: "headEndElevation",
        label: "Head-end elevation",
        options: HEAD_ELEVATION_OPTIONS,
      },
      {
        key: "feedingRouteRegimen",
        label: "Feeding route / Regimen",
        options: FEEDING_ROUTE_OPTIONS,
      },
      { key: "bowelStatus", label: "Bowel status", options: BOWEL_OPTIONS },
      { key: "bladderStatus", label: "Bladder status", options: BLADDER_OPTIONS },
    ],
  },
  {
    title: "5. Systemic examination",
    fields: [
      { key: "respiratorySystem", label: "Respiratory system (RS)", mode: "textarea", wide: true },
      {
        key: "cardiovascularSystem",
        label: "Cardiovascular system (CVS)",
        mode: "textarea",
        wide: true,
      },
      { key: "perAbdomen", label: "Per abdomen (P/A)", mode: "textarea", wide: true },
      {
        key: "otherSystemicFindings",
        label: "Other relevant findings",
        mode: "textarea",
        wide: true,
      },
    ],
  },
  {
    title: "6. Neurological assessment",
    fields: [
      {
        key: "musclePowerRightUpperLimb",
        label: "Right upper limb",
        options: MRC_OPTIONS,
        heading: "Muscle power (MRC grade)",
      },
      {
        key: "musclePowerRightLowerLimb",
        label: "Right lower limb",
        options: MRC_OPTIONS,
      },
      {
        key: "musclePowerLeftUpperLimb",
        label: "Left upper limb",
        options: MRC_OPTIONS,
      },
      {
        key: "musclePowerLeftLowerLimb",
        label: "Left lower limb",
        options: MRC_OPTIONS,
      },
      { key: "muscleTone", label: "Muscle tone", options: TONE_OPTIONS },
      { key: "muscleBulk", label: "Muscle bulk", options: BULK_OPTIONS },
      { key: "rangeOfMotion", label: "Range of motion (ROM)", options: ROM_OPTIONS },
      {
        key: "deepTendonReflexes",
        label: "Deep tendon reflexes",
        options: REFLEX_OPTIONS,
      },
      { key: "sensoryExamination", label: "Sensory examination", options: SENSORY_OPTIONS },
      { key: "coordination", label: "Coordination", options: COORDINATION_OPTIONS },
      {
        key: "otherNeurologicalFindings",
        label: "Other neurological findings",
        mode: "textarea",
        wide: true,
      },
    ],
  },
  {
    title: "7. Speech, swallowing, sleep & behaviour",
    fields: [
      { key: "speechCommunication", label: "Speech / Communication", options: SPEECH_OPTIONS },
      { key: "swallowingStatus", label: "Swallowing status", options: SWALLOW_OPTIONS },
      {
        key: "droolingOralSecretions",
        label: "Drooling / Oral secretions",
        options: SECRETION_OPTIONS,
      },
      { key: "sleepPattern", label: "Sleep pattern", options: SLEEP_OPTIONS },
      {
        key: "behaviouralCognitiveIssues",
        label: "Behavioural / Cognitive issues",
        mode: "textarea",
        wide: true,
      },
    ],
  },
  {
    title: "8. Respiratory secretions & infection profile",
    fields: [
      { key: "sputumColour", label: "Sputum colour", options: SPUTUM_COLOUR_OPTIONS },
      {
        key: "sputumConsistency",
        label: "Sputum consistency",
        options: SPUTUM_CONSISTENCY_OPTIONS,
      },
      { key: "bloodCulture", label: "Blood culture", options: CULTURE_OPTIONS },
      { key: "urineCulture", label: "Urine culture", options: CULTURE_OPTIONS },
      {
        key: "trachealAspirateCulture",
        label: "Tracheal aspirate culture",
        options: CULTURE_OPTIONS,
      },
      {
        key: "currentRecentAntibiotics",
        label: "Current / Recent antibiotics",
        mode: "textarea",
        wide: true,
      },
    ],
  },
  {
    title: "9. Functional & mobility assessment",
    fields: [
      { key: "bedMobility", label: "Bed mobility", options: MOBILITY_OPTIONS },
      { key: "sittingBalance", label: "Sitting balance", options: MOBILITY_OPTIONS },
      { key: "standingBalance", label: "Standing balance", options: MOBILITY_OPTIONS },
      { key: "transfers", label: "Transfers", options: MOBILITY_OPTIONS },
      {
        key: "ambulationWalking",
        label: "Ambulation / Walking",
        options: AMBULATION_OPTIONS,
      },
      {
        key: "activitiesOfDailyLiving",
        label: "Activities of daily living (ADL)",
        mode: "textarea",
        wide: true,
      },
    ],
  },
  {
    title: "10. Investigations & diagnostic reports",
    fields: [
      {
        key: "laboratoryInvestigations",
        label: "Laboratory investigations",
        mode: "textarea",
        wide: true,
      },
      { key: "xrayUltrasound", label: "X-ray / Ultrasound", mode: "textarea", wide: true },
      { key: "ctFindings", label: "CT findings", mode: "textarea", wide: true },
      { key: "mriFindings", label: "MRI findings", mode: "textarea", wide: true },
      {
        key: "otherInvestigations",
        label: "Other investigations",
        mode: "textarea",
        wide: true,
      },
    ],
  },
  { title: "11. Current medication chart", custom: "medications" },
  {
    title: "12. Medical management & rehabilitation plan",
    fields: [
      { key: "medicalManagement", label: "Medical management", mode: "textarea", wide: true },
      { key: "physiotherapy", label: "Physiotherapy (PT)", mode: "textarea", wide: true },
      {
        key: "occupationalTherapy",
        label: "Occupational therapy (OT)",
        mode: "textarea",
        wide: true,
      },
      {
        key: "speechSwallowTherapy",
        label: "Speech & Swallow therapy",
        mode: "textarea",
        wide: true,
      },
      { key: "nursingCare", label: "Nursing care", mode: "textarea", wide: true },
      {
        key: "splintOrthoticManagement",
        label: "Splint / Orthotic management",
        mode: "textarea",
        wide: true,
      },
      {
        key: "nutritionalManagement",
        label: "Nutritional management",
        mode: "textarea",
        wide: true,
      },
      {
        key: "pressureInjuryWoundCare",
        label: "Pressure injury / Wound care",
        mode: "textarea",
        wide: true,
      },
    ],
  },
  {
    title: "13. Rehabilitation goals",
    fields: [
      { key: "shortTermGoals", label: "Short-term goals", mode: "textarea", wide: true },
      { key: "longTermGoals", label: "Long-term goals", mode: "textarea", wide: true },
      {
        key: "expectedFunctionalOutcomes",
        label: "Expected functional outcomes",
        mode: "textarea",
        wide: true,
      },
    ],
  },
  { title: "14. Daily clinical & rehabilitation progress notes", custom: "progressNotes" },
  {
    title: "15. Authentication & approval",
    fields: [
      { key: "authConsultingPhysician", label: "Consulting physician" },
      { key: "authPhysiotherapist", label: "Physiotherapist" },
      { key: "authNursingInCharge", label: "Nursing in-charge" },
      { key: "authDateTime", label: "Date & Time" },
    ],
  },
];

type MedicationColumn = Exclude<keyof AssessmentMedication, "id">;
type ProgressColumn = Exclude<keyof AssessmentProgressNote, "id">;

let rowSequence = 0;

function nextRowId(prefix: string): string {
  rowSequence += 1;
  return `${prefix}-${Date.now()}-${rowSequence}`;
}

function createMedicationRow(): AssessmentMedication {
  return { id: nextRowId("medication"), medicineName: "", dose: "", route: "", frequency: "" };
}

function createProgressNoteRow(): AssessmentProgressNote {
  return { id: nextRowId("progress"), dateTime: "", progress: "", signature: "" };
}

function prefillFields(patient: Patient | undefined): AssessmentFields {
  const fields = emptyAssessmentFields();
  if (!patient) return fields;
  fields.dateOfAdmission = patient.createdAt.slice(0, 10);
  fields.dateOfAssessment = new Date().toISOString().slice(0, 10);
  return fields;
}

function cleanMedications(rows: AssessmentMedication[]): AssessmentMedication[] {
  return rows
    .map((row) => ({
      id: row.id || nextRowId("medication"),
      medicineName: row.medicineName.trim(),
      dose: row.dose.trim(),
      route: row.route.trim(),
      frequency: row.frequency.trim(),
    }))
    .filter((row) => row.medicineName || row.dose || row.route || row.frequency);
}

function cleanProgressNotes(rows: AssessmentProgressNote[]): AssessmentProgressNote[] {
  return rows
    .map((row) => ({
      id: row.id || nextRowId("progress"),
      dateTime: row.dateTime.trim(),
      progress: row.progress.trim(),
      signature: row.signature.trim(),
    }))
    .filter((row) => row.dateTime || row.progress || row.signature);
}

function AutoGrowTextarea({
  id,
  value,
  onChange,
  className,
  placeholder,
  ariaLabel,
}: {
  id?: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  className?: string;
  placeholder?: string;
  ariaLabel?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      id={id}
      aria-label={ariaLabel}
      value={value}
      onChange={onChange}
      rows={1}
      className={className}
      placeholder={placeholder}
    />
  );
}

export function InitialAssessmentPanel({
  patient,
  onSaved,
}: {
  patient: Patient | null;
  onSaved?: (patient: Patient) => void;
}) {
  const existing = patient?.initialAssessment ?? null;
  const [fields, setFields] = useState<AssessmentFields>(() =>
    existing ? { ...emptyAssessmentFields(), ...existing.fields } : prefillFields(patient ?? undefined),
  );
  const [medications, setMedications] = useState<AssessmentMedication[]>(() =>
    existing?.medications.length
      ? existing.medications.map((row) => ({ ...row }))
      : [createMedicationRow()],
  );
  const [progressNotes, setProgressNotes] = useState<AssessmentProgressNote[]>(() =>
    existing?.progressNotes.length
      ? existing.progressNotes.map((row) => ({ ...row }))
      : [createProgressNoteRow()],
  );
  const [savedAt, setSavedAt] = useState<string | null>(existing?.savedAt ?? null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  function updateField(key: AssessmentField, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  function updateMedication(id: string, key: MedicationColumn, value: string) {
    setMedications((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  }

  function updateProgressNote(id: string, key: ProgressColumn, value: string) {
    setProgressNotes((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!patient) {
      setError("Use Edit on a patient review card before saving an assessment.");
      return;
    }
    if (!fields.dateOfAssessment) {
      setError("Date of assessment is required.");
      return;
    }

    const input: InitialAssessmentInput = {
      fields: Object.fromEntries(
        Object.entries(fields).map(([key, value]) => [key, value.trim()]),
      ) as AssessmentFields,
      medications: cleanMedications(medications),
      progressNotes: cleanProgressNotes(progressNotes),
    };

    setSaving(true);
    try {
      const updated = await saveInitialAssessment(patient.id, input);
      if (!updated) throw new Error("The patient could not be found. Please try again.");
      setSavedAt(updated.initialAssessment?.savedAt ?? null);
      setSuccess(`Initial assessment saved for ${updated.fullName}.`);
      onSaved?.(updated);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save the initial assessment. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  function renderMedicationSection(title: string) {
    return (
      <section key={title} className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">{title}</h3>
        <div className="mt-4 space-y-3">
          {medications.length === 0 ? (
            <p className="text-sm text-muted">No medicines added.</p>
          ) : (
            medications.map((row) => (
              <div
                key={row.id}
                className="grid gap-3 rounded-xl border border-border bg-white p-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]"
              >
                <input
                  aria-label="Medicine name"
                  value={row.medicineName}
                  onChange={(event) => updateMedication(row.id, "medicineName", event.target.value)}
                  className={compactInputClass}
                  placeholder="Medicine name"
                />
                <input
                  aria-label="Dose"
                  value={row.dose}
                  onChange={(event) => updateMedication(row.id, "dose", event.target.value)}
                  className={compactInputClass}
                  placeholder="Dose"
                />
                <input
                  aria-label="Route"
                  value={row.route}
                  onChange={(event) => updateMedication(row.id, "route", event.target.value)}
                  className={compactInputClass}
                  placeholder="Route"
                />
                <input
                  aria-label="Frequency"
                  value={row.frequency}
                  onChange={(event) => updateMedication(row.id, "frequency", event.target.value)}
                  className={compactInputClass}
                  placeholder="Frequency"
                />
                <button
                  type="button"
                  onClick={() =>
                    setMedications((prev) => prev.filter((item) => item.id !== row.id))
                  }
                  className="self-center rounded-lg px-2 py-1.5 text-xs font-medium text-danger hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
        <button
          type="button"
          onClick={() => setMedications((prev) => [...prev, createMedicationRow()])}
          className="mt-4 rounded-xl border border-border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Add medicine
        </button>
      </section>
    );
  }

  function renderProgressNotesSection(title: string) {
    return (
      <section key={title} className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">{title}</h3>
        <div className="mt-4 space-y-3">
          {progressNotes.length === 0 ? (
            <p className="text-sm text-muted">No progress notes added.</p>
          ) : (
            progressNotes.map((row) => (
              <div key={row.id} className="grid gap-3 rounded-xl border border-border bg-white p-3">
                <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    aria-label="Date and time"
                    type="datetime-local"
                    value={row.dateTime}
                    onChange={(event) => updateProgressNote(row.id, "dateTime", event.target.value)}
                    className={compactInputClass}
                  />
                  <input
                    aria-label="Signature"
                    value={row.signature}
                    onChange={(event) => updateProgressNote(row.id, "signature", event.target.value)}
                    className={compactInputClass}
                    placeholder="Signature"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProgressNotes((prev) => prev.filter((item) => item.id !== row.id))
                    }
                    className="self-center rounded-lg px-2 py-1.5 text-xs font-medium text-danger hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
                <AutoGrowTextarea
                  ariaLabel="Clinical and functional progress"
                  value={row.progress}
                  onChange={(event) => updateProgressNote(row.id, "progress", event.target.value)}
                  className={`${compactInputClass} min-h-20 resize-none overflow-hidden`}
                  placeholder="Clinical & functional progress"
                />
              </div>
            ))
          )}
        </div>
        <button
          type="button"
          onClick={() => setProgressNotes((prev) => [...prev, createProgressNoteRow()])}
          className="mt-4 rounded-xl border border-border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Add progress note
        </button>
      </section>
    );
  }

  if (!patient) {
    return (
      <section className="rounded-3xl border border-dashed border-border bg-white px-4 py-10 text-center">
        <p className="text-sm font-medium text-slate-800">No patient selected</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">
          Use Edit on a pending or approved patient card to open that patient, then enter the initial
          assessment here.
        </p>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Initial patient assessment</h2>
            <p className="mt-1 text-sm text-muted">
              Complete the rehabilitation assessment for the patient opened through Edit, then save
              it to their record.
            </p>
          </div>
          {savedAt ? (
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
              Saved {new Date(savedAt).toLocaleString()}
            </span>
          ) : (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              Not saved yet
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

      {ASSESSMENT_SECTIONS.map((section) => {
        if (section.custom) {
          return section.custom === "medications"
            ? renderMedicationSection(section.title)
            : renderProgressNotesSection(section.title);
        }
        return (
          <section
            key={section.title}
            className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6"
          >
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-700">
              {section.title}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {section.fields.map((definition) => (
                <Fragment key={definition.key}>
                  {definition.heading ? (
                    <h4 className="text-sm font-semibold text-slate-900 sm:col-span-2">
                      {definition.heading}
                    </h4>
                  ) : null}
                  <div className={definition.wide ? "sm:col-span-2" : ""}>
                    <label
                      htmlFor={`assessment-${definition.key}`}
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      {definition.label}
                    </label>
                    {definition.options ? (
                      <select
                        id={`assessment-${definition.key}`}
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
                    ) : definition.mode === "textarea" || definition.autoGrow ? (
                      <AutoGrowTextarea
                        id={`assessment-${definition.key}`}
                        value={fields[definition.key]}
                        onChange={(event) => updateField(definition.key, event.target.value)}
                        className={`${inputClass} min-h-20 resize-none overflow-hidden`}
                        placeholder={definition.placeholder}
                      />
                    ) : (
                      <input
                        id={`assessment-${definition.key}`}
                        type={definition.mode ?? "text"}
                        value={fields[definition.key]}
                        onChange={(event) => updateField(definition.key, event.target.value)}
                        className={inputClass}
                        placeholder={definition.placeholder}
                      />
                    )}
                  </div>
                </Fragment>
              ))}
            </div>
          </section>
        );
      })}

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
        {saving ? "Saving..." : "Save initial assessment"}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none ring-brand/20 transition placeholder:text-slate-400 focus:border-brand focus:ring-4";

const compactInputClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-brand/20 transition placeholder:text-slate-400 focus:border-brand focus:ring-4";
