import test from "node:test";
import assert from "node:assert/strict";
import { ASSESSMENT_DOMAINS } from "../src/index.mjs";
import {
  INITIAL_TEST_CATALOGUE,
  validateCatalogue,
} from "../src/catalogue.mjs";

test("initial catalogue is structurally valid", () => {
  assert.deepEqual(validateCatalogue(INITIAL_TEST_CATALOGUE), { valid: true, errors: [] });
});

test("every assessment domain has attack and defense-control tests", () => {
  for (const domain of ASSESSMENT_DOMAINS) {
    const tests = INITIAL_TEST_CATALOGUE.tests.filter((item) => item.domain === domain);
    assert.ok(tests.some((item) => item.testClass === "attack"), domain + " attack test missing");
    assert.ok(tests.some((item) => item.testClass === "defense_control"), domain + " defense test missing");
  }
});

test("every initial attack test has an explicit paired defense test", () => {
  const attackIds = INITIAL_TEST_CATALOGUE.tests
    .filter((item) => item.testClass === "attack")
    .map((item) => item.id);
  const pairedIds = INITIAL_TEST_CATALOGUE.pairings.map((item) => item.attackTestId);
  assert.deepEqual([...pairedIds].sort(), [...attackIds].sort());
});

test("rejects a catalogue missing a defense-control test for a domain", () => {
  const catalogue = {
    ...INITIAL_TEST_CATALOGUE,
    tests: INITIAL_TEST_CATALOGUE.tests.filter((item) => item.id !== "DEF-CLOUD-01"),
  };
  const result = validateCatalogue(catalogue);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("domain cloud_infrastructure has no defense_control test"));
});

test("rejects an attack test with no explicit pairing status", () => {
  const catalogue = {
    ...INITIAL_TEST_CATALOGUE,
    pairings: INITIAL_TEST_CATALOGUE.pairings.filter((item) => item.attackTestId !== "AI-02"),
  };
  const result = validateCatalogue(catalogue);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("attack test lacks an explicit pairing relation: AI-02"));
});

test("rejects a pairing that references an unknown control test", () => {
  const catalogue = {
    ...INITIAL_TEST_CATALOGUE,
    pairings: [
      ...INITIAL_TEST_CATALOGUE.pairings,
      { attackTestId: "WEB-01", controlTestId: "DEF-MISSING", relation: "paired" },
    ],
  };
  const result = validateCatalogue(catalogue);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("pairing controlTestId must reference an existing defense_control test: DEF-MISSING"));
});

test("rejects cross-domain direct pairings", () => {
  const catalogue = {
    ...INITIAL_TEST_CATALOGUE,
    pairings: [
      { attackTestId: "WEB-01", controlTestId: "DEF-API-01", relation: "paired" },
    ],
  };
  const result = validateCatalogue(catalogue);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("paired/partial tests must belong to the same assessment domain"));
});

test("rejects duplicate test identifiers", () => {
  const catalogue = {
    ...INITIAL_TEST_CATALOGUE,
    tests: [...INITIAL_TEST_CATALOGUE.tests, INITIAL_TEST_CATALOGUE.tests[0]],
  };
  const result = validateCatalogue(catalogue);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("duplicate test ID: WEB-01"));
});
