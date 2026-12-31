import type { AssessmentResult } from "./index";

export const SUPPORTED_SYNTHETIC_TEST_IDS: readonly string[];

export interface SyntheticEvidence {
  id: string;
  kind: string;
  status?: number;
  payload: unknown;
  ownRecordStatus?: number;
  ownRecord?: unknown;
}

export interface SyntheticExecution {
  result: AssessmentResult;
  evidence: SyntheticEvidence[];
}

export interface ExecuteSyntheticTestOptions {
  testId: string;
  targetUrl: string;
  assessmentId?: string;
  jobId?: string;
  fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
}

export function executeSyntheticTest(
  options: ExecuteSyntheticTestOptions,
): Promise<SyntheticExecution>;
