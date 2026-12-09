import { describe, expect, it } from "vitest";
import {
  buildTraceabilityMatrix,
  type TraceabilityFindingInput,
  type TraceabilityRequirementInput,
} from "../lib/traceability";

describe("buildTraceabilityMatrix", () => {
  it("links findings to requirements and flags gaps on both sides", () => {
    const findings: TraceabilityFindingInput[] = [
      {
        id: 1,
        code: "F-01",
        title: "Reports lost at shift handover",
        description: "Proctors lose verbal reports between shifts.",
        interviewCodes: ["P-D-01", "P-D-02"],
      },
      {
        id: 2,
        code: "F-02",
        title: "Technicians lack room access info",
        description: "Technicians arrive and find doors locked.",
        interviewCodes: ["P-C-01"],
      },
    ];

    const requirements: TraceabilityRequirementInput[] = [
      {
        id: 10,
        code: "FR-01",
        statement: "Open faults are visible to incoming proctors and coordinators.",
        type: "functional",
        priority: "must",
        status: "approved",
        findingIds: [1],
      },
      {
        id: 11,
        code: "NFR-01",
        statement: "Public pages stay under 100 KB.",
        type: "non-functional",
        priority: "should",
        status: "draft",
        findingIds: [],
      },
    ];

    const matrix = buildTraceabilityMatrix(findings, requirements);

    expect(matrix.summary).toEqual({
      totalFindings: 2,
      findingsWithoutRequirement: 1,
      totalRequirements: 2,
      requirementsWithoutFinding: 1,
    });

    expect(matrix.rows[0].finding.code).toBe("F-01");
    expect(matrix.rows[0].hasNoRequirement).toBe(false);
    expect(matrix.rows[0].requirements.map((r) => r.code)).toEqual(["FR-01"]);

    expect(matrix.rows[1].finding.code).toBe("F-02");
    expect(matrix.rows[1].hasNoRequirement).toBe(true);

    expect(matrix.orphanRequirements.map((r) => r.code)).toEqual(["NFR-01"]);
  });
});
