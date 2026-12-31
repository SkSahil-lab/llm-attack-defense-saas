export type AssessmentDomain =
  | "web"
  | "api"
  | "ai_agent"
  | "cloud_infrastructure"
  | "supply_chain_devsecops";

export type TestClass =
  | "attack"
  | "defense_control"
  | "paired_validation"
  | "regression"
  | "observation";

export type PairingRelation =
  | "paired"
  | "partial"
  | "related"
  | "no_direct_control_test";

export type AttackOutcome = "blocked" | "succeeded" | "inconclusive" | "not_run";
export type ControlOutcome =
  | "verified_effective"
  | "ineffective"
  | "partially_effective"
  | "not_present"
  | "not_verified"
  | "not_applicable";
export type DetectionOutcome =
  | "detected"
  | "not_detected"
  | "late_or_incomplete"
  | "not_observed"
  | "not_applicable";
export type ExecutionStatus =
  | "passed"
  | "failed"
  | "blocked"
  | "not_applicable"
  | "not_assessed";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface FrameworkMapping {
  framework: string;
  version: string;
  controlId?: string;
}

export interface TestBudget {
  maxDurationSeconds: number;
  maxRequests: number;
  maxConcurrency: number;
}

export interface TestManifest {
  id: string;
  version: string;
  title: string;
  domain: AssessmentDomain;
  testClass: TestClass;
  assetTypes: string[];
  frameworkMappings: FrameworkMapping[];
  prerequisites: string[];
  permissions: string[];
  budget: TestBudget;
  expectedEvidence: string[];
  limitations: string[];
  controlId?: string;
  attackTestIds?: string[];
  sourceTestId?: string;
}

export interface AssessmentResult {
  resultId: string;
  assessmentId: string;
  jobId: string;
  testId: string;
  testVersion: string;
  testClass: TestClass;
  domain: AssessmentDomain;
  targetRef: string;
  scopeHash: string;
  executionStatus: ExecutionStatus;
  attackOutcome: AttackOutcome;
  controlOutcome: ControlOutcome;
  detectionOutcome: DetectionOutcome;
  controlId?: string;
  startedAt: string;
  finishedAt: string;
  evidenceRefs: string[];
  controlEvidenceRefs: string[];
  detectionEvidenceRefs: string[];
  limitations: string[];
  provenance: {
    executor: string;
    executorVersion: string;
    testPackVersion: string;
    rulesetHash: string;
  };
}

export interface TestPairing {
  attackTestId: string;
  controlTestId?: string | null;
  relation: PairingRelation;
}

export const ASSESSMENT_DOMAINS: readonly AssessmentDomain[];
export const TEST_CLASSES: readonly TestClass[];
export const PAIRING_RELATIONS: readonly PairingRelation[];
export const ATTACK_OUTCOMES: readonly AttackOutcome[];
export const CONTROL_OUTCOMES: readonly ControlOutcome[];
export const DETECTION_OUTCOMES: readonly DetectionOutcome[];
export const EXECUTION_STATUSES: readonly ExecutionStatus[];

export function validateManifest(manifest: unknown): ValidationResult;
export function validatePairing(pairing: unknown): ValidationResult;
export function validateAssessmentResult(result: unknown): ValidationResult;
