"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState, useSyncExternalStore } from "react";
import { ApprovalBadge } from "@/components/ApprovalBadge";
import { AuthGuard } from "@/components/AuthGuard";
import { BrandWordmark } from "@/components/Brand";
import { DischargeSummaryPanel } from "@/components/DischargeSummaryPanel";
import { InitialAssessmentPanel } from "@/components/InitialAssessmentPanel";
import { PmrApprovalPanel, type ApprovalAssignment, type ApprovalQueueItem } from "@/components/PmrApprovalPanel";
import { SignOutButton } from "@/components/SignOutButton";
import type { ApprovalDecision } from "@/lib/approvals";
import {
  getPatients,
  getPatientsServerSnapshot,
  getStoredUser,
  removePatient,
  reviewPatient,
  savePatient,
  subscribeToPatients,
  updatePatientDetails,
  type Patient,
} from "@/lib/auth";
import {
  getTeamMembers,
  getTeamMembersServerSnapshot,
  subscribeToTeamMembers,
  type TeamMember,
} from "@/lib/team";

function subscribe() {
  return () => {};
}

type OnboardingTab = "patient-details" | "initial-assessment" | "discharge-summary";

type FormState = {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  diagnosis: string;
  careNotes: string;
};

const initialForm: FormState = {
  fullName: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  address: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  diagnosis: "",
  careNotes: "",
};

export default function OnboardingPage() {
  const [activeTab, setActiveTab] = useState<OnboardingTab>("patient-details");
  const [form, setForm] = useState<FormState>(initialForm);
  const [editingPatientId, setEditingPatientId] = useState("");
  const [savedPatients, setSavedPatients] = useState<Patient[]>([]);
  const [patientOverrides, setPatientOverrides] = useState<Record<string, Patient>>({});
  const [deletedPatientIds, setDeletedPatientIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const user = useMemo(() => (mounted ? getStoredUser() : null), [mounted]);
  const members = useSyncExternalStore(
    subscribeToTeamMembers,
    getTeamMembers,
    getTeamMembersServerSnapshot,
  );
  const approvers = useMemo(
    () =>
      members.filter(
        (member) =>
          (member.role === "admin" || member.role === "manager") &&
          member.approvalStatus === "approved",
      ),
    [members],
  );
  const signedInApprover = useMemo(
    () =>
      user
        ? approvers.find((member) => member.email.toLowerCase() === user.email.toLowerCase()) ?? null
        : null,
    [approvers, user],
  );
  const canEditAnything = Boolean(
    signedInApprover &&
      (signedInApprover.role === "manager" || signedInApprover.role === "admin"),
  );
  const teamDoctorIds = useMemo(
    () =>
      new Set(
        members
          .filter(
            (member) =>
              member.role === "supervisor" &&
              member.approvalStatus === "approved" &&
              member.inTeam,
          )
          .map((member) => member.id),
      ),
    [members],
  );
  const assignableMembers = useMemo(
    () =>
      members.filter(
        (member) =>
          member.approvalStatus === "approved" &&
          ((member.role === "supervisor" && member.inTeam) ||
            (member.role === "staff" &&
              Boolean(member.reportsTo && teamDoctorIds.has(member.reportsTo)))),
      ),
    [members, teamDoctorIds],
  );
  const storedPatients = useSyncExternalStore(
    subscribeToPatients,
    getPatients,
    getPatientsServerSnapshot,
  );
  const patients = useMemo(() => {
    const byId = new Map<string, Patient>();
    for (const patient of [...savedPatients, ...storedPatients]) byId.set(patient.id, patient);
    for (const patient of Object.values(patientOverrides)) byId.set(patient.id, patient);
    return [...byId.values()].filter((patient) => !deletedPatientIds.has(patient.id));
  }, [deletedPatientIds, patientOverrides, savedPatients, storedPatients]);
  const activePatient = useMemo(
    () => patients.find((patient) => patient.id === editingPatientId) ?? null,
    [editingPatientId, patients],
  );

  const approvalQueue = useMemo(
    () =>
      patients
        .filter((patient) => patient.approvalStatus !== "approved")
        .sort((a, b) =>
          a.approvalStatus === b.approvalStatus
            ? b.createdAt.localeCompare(a.createdAt)
            : a.approvalStatus === "pending"
              ? -1
              : 1,
        ),
    [patients],
  );
  const approvedPatients = useMemo(
    () => patients.filter((patient) => patient.approvalStatus === "approved"),
    [patients],
  );
  const patientApprovalItems = useMemo<ApprovalQueueItem[]>(
    () =>
      approvalQueue.map((patient) => ({
        id: patient.id,
        title: patient.fullName,
        subtitle: patient.diagnosis || "No diagnosis added",
        meta: [
          patient.dateOfBirth ? `DOB ${patient.dateOfBirth}` : "",
          patient.phone,
          patient.emergencyContactName
            ? `Emergency: ${patient.emergencyContactName} (${patient.emergencyContactPhone})`
            : "",
          patient.initialAssessment
            ? "Initial assessment completed"
            : "Initial assessment not started",
          patient.dischargeSummary
            ? "Old discharge summary uploaded"
            : "Old discharge summary not uploaded",
          patient.generatedDischargeSummary
            ? "Latest discharge summary generated"
            : "Latest discharge summary not generated",
        ]
          .filter(Boolean)
          .join(" · "),
        approvalStatus: patient.approvalStatus,
        reviewNote: patient.reviewNote,
        reviewedByName: patient.reviewedByName,
        reviewedAt: patient.reviewedAt,
      })),
    [approvalQueue],
  );

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleEditPatient(patientId: string) {
    const patient = patients.find((item) => item.id === patientId);
    if (!patient) return;
    setEditingPatientId(patientId);
    setForm({
      fullName: patient.fullName,
      dateOfBirth: patient.dateOfBirth,
      gender: patient.gender,
      phone: patient.phone,
      address: patient.address,
      emergencyContactName: patient.emergencyContactName,
      emergencyContactPhone: patient.emergencyContactPhone,
      diagnosis: patient.diagnosis,
      careNotes: patient.careNotes,
    });
    setError("");
    setSuccess("");
    setActiveTab("patient-details");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleStartNewPatient() {
    setEditingPatientId("");
    setForm(initialForm);
    setError("");
    setSuccess("");
    setActiveTab("patient-details");
  }

  function validate(values: FormState): string | null {
    if (!values.fullName.trim()) return "Patient name is required.";
    if (!values.dateOfBirth) return "Date of birth is required.";
    if (!values.gender) return "Please select a gender.";
    if (!values.phone.trim()) return "Phone number is required.";
    if (!values.emergencyContactName.trim()) return "Emergency contact name is required.";
    if (!values.emergencyContactPhone.trim()) return "Emergency contact phone is required.";
    return null;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const validationError = validate(form);
    if (validationError) {
      setError(validationError);
      return;
    }
    const details = {
      fullName: form.fullName.trim(),
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      phone: form.phone.trim(),
      address: form.address.trim(),
      emergencyContactName: form.emergencyContactName.trim(),
      emergencyContactPhone: form.emergencyContactPhone.trim(),
      diagnosis: form.diagnosis.trim(),
      careNotes: form.careNotes.trim(),
    };

    setSaving(true);
    try {
      if (editingPatientId) {
        const updated = await updatePatientDetails(editingPatientId, details);
        if (!updated) throw new Error("Patient not found.");
        setPatientOverrides((prev) => ({ ...prev, [updated.id]: updated }));
        setSuccess(
          `${updated.fullName} details updated. You can now add or edit the initial assessment and old discharge summary for this patient.`,
        );
      } else {
        const saved = await savePatient(details);
        setSavedPatients((prev) => [saved, ...prev]);
        setEditingPatientId(saved.id);
        setSuccess(
          `${saved.fullName} has been onboarded. You can now enter the initial assessment and old discharge summary in their tabs.`,
        );
      }
    } catch {
      setError(
        editingPatientId
          ? "Could not update patient details. Please try again."
          : "Could not save patient. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePatientReview(
    id: string,
    decision: ApprovalDecision,
    reviewer: TeamMember,
    note: string,
    assignment?: ApprovalAssignment,
  ) {
    const updated = await reviewPatient(id, {
      approvalStatus: decision,
      reviewerId: reviewer.id,
      reviewerName: reviewer.fullName,
      note,
      careProviderId: assignment?.id ?? null,
      careProviderName: assignment?.name ?? "",
    });
    if (!updated) {
      setError("Could not save the approval decision. Please try again.");
      return;
    }
    setError("");
    setPatientOverrides((prev) => ({ ...prev, [updated.id]: updated }));
    setSuccess(
      decision === "approved"
        ? `${updated.fullName} has been verified and approved${updated.careProviderName ? ` and assigned to ${updated.careProviderName}` : ""}.`
        : `${updated.fullName} was rejected. The review note explains what to correct.`,
    );
  }

  async function handleRemovePatient(id: string) {
    const patient = patients.find((item) => item.id === id);
    if (!patient) return;
    if (!window.confirm(`Remove ${patient.fullName} from patient onboarding?`)) return;

    await removePatient(id);
    setDeletedPatientIds((prev) => new Set([...prev, id]));
    setError("");
    setSuccess(`${patient.fullName} removed.`);
  }

  return (
    <AuthGuard>
      <main className="min-h-screen w-full bg-background px-4 pb-8 pt-5 sm:px-6">
        <div className="w-full">
          <header className="mb-5 grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-4 sm:grid-cols-[1fr_auto_auto] sm:items-center">
            <div className="min-w-0">
              <BrandWordmark className="text-xs text-brand" />
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Patient onboarding</h1>
              <p className="mt-1 text-sm text-muted">
                {user ? `Signed in as ${user.name}` : "Add a new patient to begin care coordination."}
              </p>
            </div>
            <SignOutButton className="justify-self-end sm:col-start-3 sm:row-start-1" />
            <nav className="col-span-2 row-start-2 flex w-full flex-wrap items-center gap-1.5 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:w-auto sm:justify-end sm:gap-2">
              <Link
                href="/chat"
                className="shrink-0 whitespace-nowrap rounded-lg border border-border bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:px-3 sm:py-2 sm:text-sm"
              >
                Treatment
              </Link>
              <Link
                href="/dashboard"
                className="shrink-0 whitespace-nowrap rounded-lg border border-border bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:px-3 sm:py-2 sm:text-sm"
              >
                Dashboard
              </Link>
              <Link
                href="/team-onboarding"
                className="shrink-0 whitespace-nowrap rounded-lg border border-border bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:px-3 sm:py-2 sm:text-sm"
              >
                Team
              </Link>
            </nav>
          </header>

          <div className="space-y-6">
            <div className="grid gap-2 sm:grid-cols-3" role="tablist" aria-label="Patient onboarding sections">
              <button
                id="tab-patient-details"
                type="button"
                role="tab"
                aria-selected={activeTab === "patient-details"}
                aria-controls="panel-patient-details"
                onClick={() => setActiveTab("patient-details")}
                className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  activeTab === "patient-details"
                    ? "bg-brand text-white shadow-sm"
                    : "border border-border bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Patient details
              </button>
              <button
                id="tab-initial-assessment"
                type="button"
                role="tab"
                aria-selected={activeTab === "initial-assessment"}
                aria-controls="panel-initial-assessment"
                onClick={() => setActiveTab("initial-assessment")}
                className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  activeTab === "initial-assessment"
                    ? "bg-brand text-white shadow-sm"
                    : "border border-border bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Initial Assessment
              </button>
              <button
                id="tab-discharge-summary"
                type="button"
                role="tab"
                aria-selected={activeTab === "discharge-summary"}
                aria-controls="panel-discharge-summary"
                onClick={() => setActiveTab("discharge-summary")}
                className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  activeTab === "discharge-summary"
                    ? "bg-brand text-white shadow-sm"
                    : "border border-border bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Old Discharge Summary
              </button>
            </div>

            <div
              id="panel-patient-details"
              role="tabpanel"
              aria-labelledby="tab-patient-details"
              hidden={activeTab !== "patient-details"}
            >
              <section className="rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2 rounded-2xl border border-border bg-slate-50/70 p-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {editingPatientId ? "Editing onboarded patient" : "New patient"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {editingPatientId
                        ? "Update the saved details, then use the other tabs to enter the assessment or old discharge summary."
                        : "This form always starts with a new patient. Use Edit on a patient review card to update an existing record."}
                    </p>
                  </div>
                  {editingPatientId ? (
                    <button
                      type="button"
                      onClick={handleStartNewPatient}
                      className="shrink-0 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      New patient
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="fullName" required>
                    <input id="fullName" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} className={inputClass} placeholder="Patient full name" />
                  </Field>
                  <Field label="Date of birth" htmlFor="dateOfBirth" required>
                    <input id="dateOfBirth" type="date" value={form.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} className={inputClass} />
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Gender" htmlFor="gender" required>
                    <select id="gender" value={form.gender} onChange={(e) => update("gender", e.target.value)} className={inputClass}>
                      <option value="">Select gender</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                      <option value="Other">Other</option>
                    </select>
                  </Field>
                  <Field label="Phone number" htmlFor="phone" required>
                    <input id="phone" type="tel" inputMode="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} placeholder="+1 555 000 0000" />
                  </Field>
                </div>

                <Field label="Address" htmlFor="address">
                  <textarea id="address" value={form.address} onChange={(e) => update("address", e.target.value)} className={`${inputClass} min-h-20 resize-y`} placeholder="Street, city, state" />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Emergency contact name" htmlFor="emergencyContactName" required>
                    <input id="emergencyContactName" value={form.emergencyContactName} onChange={(e) => update("emergencyContactName", e.target.value)} className={inputClass} placeholder="Contact name" />
                  </Field>
                  <Field label="Emergency contact phone" htmlFor="emergencyContactPhone" required>
                    <input id="emergencyContactPhone" type="tel" inputMode="tel" value={form.emergencyContactPhone} onChange={(e) => update("emergencyContactPhone", e.target.value)} className={inputClass} placeholder="Contact phone" />
                  </Field>
                </div>

                <Field label="Primary diagnosis / condition" htmlFor="diagnosis">
                  <input id="diagnosis" value={form.diagnosis} onChange={(e) => update("diagnosis", e.target.value)} className={inputClass} placeholder="e.g., Advanced heart failure" />
                </Field>

                <Field label="Care notes" htmlFor="careNotes">
                  <textarea id="careNotes" value={form.careNotes} onChange={(e) => update("careNotes", e.target.value)} className={`${inputClass} min-h-24 resize-y`} placeholder="Comfort needs, preferences, or important notes" />
                </Field>

                {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger" role="alert">{error}</p> : null}
                {success ? <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm text-teal-800">{success}</p> : null}

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-xl bg-brand px-4 py-3 text-base font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving
                    ? "Saving..."
                    : editingPatientId
                      ? "Update patient details"
                      : "Save patient"}
                </button>
                </form>
              </section>
            </div>

            <div
              id="panel-initial-assessment"
              role="tabpanel"
              aria-labelledby="tab-initial-assessment"
              hidden={activeTab !== "initial-assessment"}
            >
              <InitialAssessmentPanel
                key={`assessment:${activePatient?.id ?? "none"}:${activePatient?.initialAssessment?.savedAt ?? "none"}`}
                patient={activePatient}
                onSaved={(updated) =>
                  setPatientOverrides((prev) => ({ ...prev, [updated.id]: updated }))
                }
              />
            </div>

            <div
              id="panel-discharge-summary"
              role="tabpanel"
              aria-labelledby="tab-discharge-summary"
              hidden={activeTab !== "discharge-summary"}
            >
              <DischargeSummaryPanel
                key={`old-discharge:${activePatient?.id ?? "none"}:${activePatient?.dischargeSummary?.savedAt ?? "none"}`}
                patient={activePatient}
                onSaved={(updated) =>
                  setPatientOverrides((prev) => ({ ...prev, [updated.id]: updated }))
                }
              />
            </div>

            <div className="space-y-6">
              <PmrApprovalPanel
                title="Approval queue · Patients"
                description="Newly onboarded patients must be verified by an Admin or PMR Doctor and assigned a Duty Doctor or health care staff member before care reports can be recorded."
                emptyMessage="No patients are waiting for approval."
                items={patientApprovalItems}
                approvers={approvers}
                onReview={handlePatientReview}
                onEdit={canEditAnything ? handleEditPatient : undefined}
                onRemove={handleRemovePatient}
                assignableMembers={assignableMembers}
              />

              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">Approved patients</h2>
                  <span className="text-xs text-muted">{approvedPatients.length} total</span>
                </div>
                {approvedPatients.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-white px-4 py-6 text-center text-sm text-muted">
                    No approved patients yet. Patients appear here after an Admin or PMR Doctor verifies
                    them.
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {approvedPatients.map((p) => (
                      <li key={p.id} className="rounded-2xl border border-border bg-white p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium text-slate-900">{p.fullName}</p>
                            <p className="text-sm text-muted">{p.diagnosis || "No diagnosis added"}</p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <ApprovalBadge status={p.approvalStatus} />
                            <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-strong">
                              {new Date(p.createdAt).toLocaleDateString()}
                            </span>
                            {canEditAnything ? (
                              <button
                                type="button"
                                onClick={() => handleEditPatient(p.id)}
                                className="rounded-lg border border-border bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                Edit
                              </button>
                            ) : null}
                          </div>
                        </div>
                        <div className="mt-3 rounded-xl bg-teal-50 px-3 py-2 text-xs text-teal-900">
                          <span className="font-semibold">Assigned care provider:</span>{" "}
                          {p.careProviderName || "Not assigned"}
                        </div>
                        <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
                          <span className="font-semibold">Initial assessment:</span>{" "}
                          {p.initialAssessment
                            ? `Completed ${new Date(p.initialAssessment.savedAt).toLocaleDateString()}`
                            : "Not started"}
                        </div>
                        <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
                          <span className="font-semibold">Old discharge summary:</span>{" "}
                          {p.dischargeSummary
                            ? `Uploaded ${new Date(p.dischargeSummary.savedAt).toLocaleDateString()}`
                            : "Not uploaded (optional)"}
                        </div>
                        <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
                          <span className="font-semibold">Latest discharge summary:</span>{" "}
                          {p.generatedDischargeSummary
                            ? `Generated ${new Date(p.generatedDischargeSummary.savedAt).toLocaleDateString()}`
                            : "Not generated"}
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
                          <p><span className="text-muted">DOB:</span> {p.dateOfBirth || "-"}</p>
                          <p><span className="text-muted">Phone:</span> {p.phone || "-"}</p>
                          <p className="col-span-2"><span className="text-muted">Emergency:</span> {p.emergencyContactName} ({p.emergencyContactPhone})</p>
                        </div>
                        {p.reviewedAt ? (
                          <p className="mt-2 text-xs text-muted">
                            Verified by {p.reviewedByName || "approver"} · {new Date(p.reviewedAt).toLocaleString()}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
    </AuthGuard>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3 text-base text-slate-900 outline-none ring-brand/20 transition focus:border-brand focus:ring-4";

function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label} {required ? <span className="text-danger">*</span> : null}
      </label>
      {children}
    </div>
  );
}
