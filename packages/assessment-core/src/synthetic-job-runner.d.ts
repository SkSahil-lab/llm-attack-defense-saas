import type { SignedJobEnvelope } from "./job-envelope";
import type { AssessmentResult } from "./index";
import type { SyntheticEvidence } from "./synthetic-adapter";

export interface SyntheticJobExecution {
  accepted: boolean;
  errors?: string[];
  jobId?: string;
  assessmentId?: string;
  engagementId?: string;
  tenantId?: string;
  targetOrigin?: string;
  testIds?: string[];
  jobStatus?: "completed" | "completed_with_failures" | "failed";
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  requestsUsed?: number;
  results?: AssessmentResult[];
  evidence?: SyntheticEvidence[];
  evidenceDigests?: Array<{ evidenceId: string; digest: string }>;
  error?: { code: string; message: string };
  limitations?: string[];
}

export interface ExecuteSignedSyntheticJobOptions {
  allowedTargetOrigins: string[];
  allowedTestIds?: string[];
  allowedMethods?: string[];
  limits?: Record<string, number>;
  now?: number;
  nonceStore?: { consume(nonce: string, expiresAtMs: number, now?: number): boolean };
  fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
}

export function executeSignedSyntheticJob(
  envelope: SignedJobEnvelope | unknown,
  publicKey: unknown,
  options: ExecuteSignedSyntheticJobOptions,
): Promise<SyntheticJobExecution>;
