import type { AssessmentDomain, TestManifest, TestPairing, ValidationResult } from "./index.mjs";

export interface AssessmentCatalogue {
  version: string;
  tests: TestManifest[];
  pairings: TestPairing[];
}

export const CATALOGUE_VERSION: string;
export const INITIAL_TEST_CATALOGUE: Readonly<AssessmentCatalogue>;
export function validateCatalogue(
  catalogue: unknown,
  requiredDomains?: readonly AssessmentDomain[],
): ValidationResult;
