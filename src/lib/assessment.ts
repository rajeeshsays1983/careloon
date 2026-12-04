export const ASSESSMENT_FIELD_KEYS = [
  "uhidMrn",
  "roomBedNo",
  "dateOfAdmission",
  "dateOfAssessment",
  "referringHospitalConsultant",
  "secondaryDiagnosis",
  "presentingComplaints",
  "historyPresentIllness",
  "pastMedicalHistory",
  "pastSurgicalHistory",
  "relevantComorbidities",
  "knownAllergies",
  "heartRate",
  "bloodPressure",
  "respiratoryRate",
  "temperature",
  "spo2",
  "sensoriumConsciousness",
  "gcs",
  "tubesLines",
  "tracheostomyStatus",
  "oxygenRespiratorySupport",
  "skinIntegrity",
  "pressureInjury",
  "headEndElevation",
  "feedingRouteRegimen",
  "bowelStatus",
  "bladderStatus",
  "respiratorySystem",
  "cardiovascularSystem",
  "perAbdomen",
  "otherSystemicFindings",
  "musclePowerRightUpperLimb",
  "musclePowerRightLowerLimb",
  "musclePowerLeftUpperLimb",
  "musclePowerLeftLowerLimb",
  "muscleTone",
  "muscleBulk",
  "rangeOfMotion",
  "deepTendonReflexes",
  "sensoryExamination",
  "coordination",
  "otherNeurologicalFindings",
  "speechCommunication",
  "swallowingStatus",
  "droolingOralSecretions",
  "sleepPattern",
  "behaviouralCognitiveIssues",
  "sputumColour",
  "sputumConsistency",
  "bloodCulture",
  "urineCulture",
  "trachealAspirateCulture",
  "currentRecentAntibiotics",
  "bedMobility",
  "sittingBalance",
  "standingBalance",
  "transfers",
  "ambulationWalking",
  "activitiesOfDailyLiving",
  "laboratoryInvestigations",
  "xrayUltrasound",
  "ctFindings",
  "mriFindings",
  "otherInvestigations",
  "medicalManagement",
  "physiotherapy",
  "occupationalTherapy",
  "speechSwallowTherapy",
  "nursingCare",
  "splintOrthoticManagement",
  "nutritionalManagement",
  "pressureInjuryWoundCare",
  "shortTermGoals",
  "longTermGoals",
  "expectedFunctionalOutcomes",
  "authConsultingPhysician",
  "authPhysiotherapist",
  "authNursingInCharge",
  "authDateTime",
] as const;

export type AssessmentField = (typeof ASSESSMENT_FIELD_KEYS)[number];
export type AssessmentFields = Record<AssessmentField, string>;

export type AssessmentMedication = {
  id: string;
  medicineName: string;
  dose: string;
  route: string;
  frequency: string;
};

export type AssessmentProgressNote = {
  id: string;
  dateTime: string;
  progress: string;
  signature: string;
};

export type InitialAssessmentInput = {
  fields: AssessmentFields;
  medications: AssessmentMedication[];
  progressNotes: AssessmentProgressNote[];
};

export type InitialAssessment = InitialAssessmentInput & {
  savedAt: string;
};

export function emptyAssessmentFields(): AssessmentFields {
  const fields = {} as AssessmentFields;
  for (const key of ASSESSMENT_FIELD_KEYS) fields[key] = "";
  return fields;
}
