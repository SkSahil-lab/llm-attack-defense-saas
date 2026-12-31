export const ASSESSMENT_DOMAINS = Object.freeze([
  "web",
  "api",
  "ai_agent",
  "cloud_infrastructure",
  "supply_chain_devsecops",
]);

export const TEST_CLASSES = Object.freeze([
  "attack",
  "defense_control",
  "paired_validation",
  "regression",
  "observation",
]);

export const PAIRING_RELATIONS = Object.freeze([
  "paired",
  "partial",
  "related",
  "no_direct_control_test",
]);

export const ATTACK_OUTCOMES = Object.freeze([
  "blocked",
  "succeeded",
  "inconclusive",
  "not_run",
]);

export const CONTROL_OUTCOMES = Object.freeze([
  "verified_effective",
  "ineffective",
  "partially_effective",
  "not_present",
  "not_verified",
  "not_applicable",
]);

export const DETECTION_OUTCOMES = Object.freeze([
  "detected",
  "not_detected",
  "late_or_incomplete",
  "not_observed",
  "not_applicable",
]);

export const EXECUTION_STATUSES = Object.freeze([
  "passed",
  "failed",
  "blocked",
  "not_applicable",
  "not_assessed",
]);

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;
const isStringArray = (value, min = 0) =>
  Array.isArray(value) && value.length >= min && value.every(isNonEmptyString);
const isPositiveInteger = (value) =>
  Number.isSafeInteger(value) && value > 0;
const isIsoDate = (value) =>
  isNonEmptyString(value) &&
  !Number.isNaN(Date.parse(value)) &&
  /^\d{4}-\d{2}-\d{2}T/.test(value);
const includes = (values, value) => values.includes(value);

function addRequiredStringError(errors, object, key) {
  if (!isNonEmptyString(object[key])) {
    errors.push(key + " must be a non-empty string");
  }
}

export function validateManifest(manifest) {
  const errors = [];
  if (!isRecord(manifest)) {
    return { valid: false, errors: ["manifest must be an object"] };
  }

  for (const key of ["id", "version", "title", "domain", "testClass"]) {
    addRequiredStringError(errors, manifest, key);
  }

  if (isNonEmptyString(manifest.domain) && !includes(ASSESSMENT_DOMAINS, manifest.domain)) {
    errors.push("domain must be one of: " + ASSESSMENT_DOMAINS.join(", "));
  }
  if (isNonEmptyString(manifest.testClass) && !includes(TEST_CLASSES, manifest.testClass)) {
    errors.push("testClass must be one of: " + TEST_CLASSES.join(", "));
  }
  if (!isStringArray(manifest.assetTypes, 1)) {
    errors.push("assetTypes must contain at least one non-empty string");
  }

  if (!Array.isArray(manifest.frameworkMappings) || manifest.frameworkMappings.length === 0) {
    errors.push("frameworkMappings must contain at least one versioned mapping");
  } else {
    manifest.frameworkMappings.forEach((mapping, index) => {
      if (!isRecord(mapping) || !isNonEmptyString(mapping.framework) || !isNonEmptyString(mapping.version)) {
        errors.push("frameworkMappings[" + index + "] must include framework and version");
      }
    });
  }

  for (const key of ["prerequisites", "permissions", "expectedEvidence", "limitations"]) {
    const minimum = key === "expectedEvidence" || key === "limitations" ? 1 : 0;
    if (!isStringArray(manifest[key], minimum)) {
      errors.push(key + " must be an array of non-empty strings" + (minimum ? " with at least one item" : ""));
    }
  }

  if (!isRecord(manifest.budget)) {
    errors.push("budget must be an object");
  } else {
    for (const key of ["maxDurationSeconds", "maxRequests", "maxConcurrency"]) {
      if (!isPositiveInteger(manifest.budget[key])) {
        errors.push("budget." + key + " must be a positive safe integer");
      }
    }
  }

  if (manifest.testClass === "defense_control" && !isNonEmptyString(manifest.controlId)) {
    errors.push("defense_control manifests require controlId");
  }
  if (manifest.testClass === "paired_validation") {
    if (!isNonEmptyString(manifest.controlId)) {
      errors.push("paired_validation manifests require controlId");
    }
    if (!isStringArray(manifest.attackTestIds, 1)) {
      errors.push("paired_validation manifests require at least one attackTestId");
    }
  }
  if (manifest.testClass === "regression" && !isNonEmptyString(manifest.sourceTestId)) {
    errors.push("regression manifests require sourceTestId");
  }

  return { valid: errors.length === 0, errors };
}

export function validatePairing(pairing) {
  const errors = [];
  if (!isRecord(pairing)) {
    return { valid: false, errors: ["pairing must be an object"] };
  }
  if (!isNonEmptyString(pairing.attackTestId)) {
    errors.push("attackTestId must be a non-empty string");
  }
  if (!includes(PAIRING_RELATIONS, pairing.relation)) {
    errors.push("relation must be one of: " + PAIRING_RELATIONS.join(", "));
  }
  if (pairing.relation === "no_direct_control_test") {
    if (pairing.controlTestId !== undefined && pairing.controlTestId !== null) {
      errors.push("no_direct_control_test must not name a controlTestId");
    }
  } else if (!isNonEmptyString(pairing.controlTestId)) {
    errors.push("controlTestId is required unless relation is no_direct_control_test");
  }
  if (
    isNonEmptyString(pairing.attackTestId) &&
    isNonEmptyString(pairing.controlTestId) &&
    pairing.attackTestId === pairing.controlTestId
  ) {
    errors.push("attackTestId and controlTestId must be different");
  }
  return { valid: errors.length === 0, errors };
}

export function validateAssessmentResult(result) {
  const errors = [];
  if (!isRecord(result)) {
    return { valid: false, errors: ["result must be an object"] };
  }

  for (const key of [
    "resultId", "assessmentId", "jobId", "testId", "testVersion",
    "domain", "targetRef", "scopeHash",
  ]) {
    addRequiredStringError(errors, result, key);
  }

  if (!includes(ASSESSMENT_DOMAINS, result.domain)) {
    errors.push("domain must be one of: " + ASSESSMENT_DOMAINS.join(", "));
  }
  if (!includes(TEST_CLASSES, result.testClass)) {
    errors.push("testClass must be one of: " + TEST_CLASSES.join(", "));
  }
  if (!includes(EXECUTION_STATUSES, result.executionStatus)) {
    errors.push("executionStatus must be one of: " + EXECUTION_STATUSES.join(", "));
  }
  if (!includes(ATTACK_OUTCOMES, result.attackOutcome)) {
    errors.push("attackOutcome must be one of: " + ATTACK_OUTCOMES.join(", "));
  }
  if (!includes(CONTROL_OUTCOMES, result.controlOutcome)) {
    errors.push("controlOutcome must be one of: " + CONTROL_OUTCOMES.join(", "));
  }
  if (!includes(DETECTION_OUTCOMES, result.detectionOutcome)) {
    errors.push("detectionOutcome must be one of: " + DETECTION_OUTCOMES.join(", "));
  }

  if (!isIsoDate(result.startedAt) || !isIsoDate(result.finishedAt)) {
    errors.push("startedAt and finishedAt must be ISO 8601 timestamps");
  } else if (Date.parse(result.finishedAt) < Date.parse(result.startedAt)) {
    errors.push("finishedAt must not be earlier than startedAt");
  }

  for (const key of ["evidenceRefs", "controlEvidenceRefs", "detectionEvidenceRefs", "limitations"]) {
    if (!isStringArray(result[key])) {
      errors.push(key + " must be an array of non-empty strings");
    }
  }

  if (!isRecord(result.provenance)) {
    errors.push("provenance must be an object");
  } else {
    for (const key of ["executor", "executorVersion", "testPackVersion", "rulesetHash"]) {
      if (!isNonEmptyString(result.provenance[key])) {
        errors.push("provenance." + key + " must be a non-empty string");
      }
    }
  }

  if (result.testClass === "attack" && result.controlOutcome !== "not_applicable") {
    errors.push("attack-only results must set controlOutcome to not_applicable");
  }
  if (result.testClass === "defense_control") {
    if (!isNonEmptyString(result.controlId)) {
      errors.push("defense_control results require controlId");
    }
    if (result.attackOutcome !== "not_run") {
      errors.push("defense_control results must set attackOutcome to not_run");
    }
  }
  if (result.testClass === "paired_validation" && !isNonEmptyString(result.controlId)) {
    errors.push("paired_validation results require controlId");
  }
  if (
    result.controlOutcome === "verified_effective" &&
    (!isNonEmptyString(result.controlId) || !isStringArray(result.controlEvidenceRefs, 1))
  ) {
    errors.push("verified_effective requires controlId and attributable controlEvidenceRefs");
  }
  if (result.detectionOutcome === "detected" && !isStringArray(result.detectionEvidenceRefs, 1)) {
    errors.push("detected requires detectionEvidenceRefs");
  }

  return { valid: errors.length === 0, errors };
}
