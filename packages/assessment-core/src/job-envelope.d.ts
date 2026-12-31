export interface JobScope {
  targetOrigin: string;
  allowedPaths: string[];
  excludedPaths: string[];
  allowedMethods: string[];
}

export interface JobBudget {
  maxDurationSeconds: number;
  maxRequests: number;
  maxConcurrency: number;
  maxTokens: number;
  maxSpendUsd: number;
}

export interface JobEnvelopePayload {
  jobId: string;
  assessmentId: string;
  engagementId: string;
  tenantId: string;
  targetOrigin: string;
  scope: JobScope;
  testIds: string[];
  budget: JobBudget;
  issuedAt?: string;
  expiresAt?: string;
  nonce?: string;
}

export interface SignedJobEnvelope extends JobEnvelopePayload {
  version: "1";
  signatureAlgorithm: "Ed25519";
  scopeHash: string;
  issuedAt: string;
  expiresAt: string;
  nonce: string;
  signature: string;
}

export interface NonceStore {
  consume(nonce: string, expiresAtMs: number, now?: number): boolean;
}

export interface JobEnvelopeVerification {
  valid: boolean;
  errors: string[];
  payload?: Omit<SignedJobEnvelope, "signature">;
}

export interface JobEnvelopeVerifyOptions {
  allowedTargetOrigins: string[];
  allowedTestIds: string[];
  allowedMethods?: string[];
  limits?: Partial<JobBudget>;
  maxTtlSeconds?: number;
  now?: number;
  nonceStore?: NonceStore;
}

export class MemoryNonceStore implements NonceStore {
  entries: Map<string, number>;
  consume(nonce: string, expiresAtMs: number, now?: number): boolean;
  purgeExpired(now?: number): number;
}

export function canonicalJson(value: unknown): string;
export function computeScopeHash(scope: JobScope): string;
export function createSignedJobEnvelope(
  input: JobEnvelopePayload,
  privateKey: unknown,
  options?: { now?: number; ttlSeconds?: number },
): SignedJobEnvelope;
export function verifyJobEnvelope(
  envelope: unknown,
  publicKey: unknown,
  options: JobEnvelopeVerifyOptions,
): JobEnvelopeVerification;
