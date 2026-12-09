export interface TraceabilityFindingInput {
  id: number;
  code: string;
  title: string;
  description: string;
  interviewCodes: string[];
}

export interface TraceabilityRequirementInput {
  id: number;
  code: string;
  statement: string;
  type: "functional" | "non-functional";
  priority: "must" | "should" | "could" | "wont";
  status: "draft" | "proposed" | "approved" | "deferred";
  findingIds: number[];
}

export interface TraceabilityRow {
  finding: TraceabilityFindingInput;
  requirements: TraceabilityRequirementInput[];
  hasNoRequirement: boolean;
}

export interface TraceabilityMatrix {
  rows: TraceabilityRow[];
  orphanRequirements: TraceabilityRequirementInput[];
  summary: {
    totalFindings: number;
    findingsWithoutRequirement: number;
    totalRequirements: number;
    requirementsWithoutFinding: number;
  };
}

export function buildTraceabilityMatrix(
  findings: TraceabilityFindingInput[],
  requirements: TraceabilityRequirementInput[],
): TraceabilityMatrix {
  const sortedFindings = [...findings].sort((a, b) =>
    a.code.localeCompare(b.code, undefined, { numeric: true }),
  );
  const sortedRequirements = [...requirements].sort((a, b) =>
    a.code.localeCompare(b.code, undefined, { numeric: true }),
  );

  const findingIdsSet = new Set(sortedFindings.map((f) => f.id));

  const reqsByFinding = new Map<number, TraceabilityRequirementInput[]>();
  for (const f of sortedFindings) {
    reqsByFinding.set(f.id, []);
  }

  for (const req of sortedRequirements) {
    for (const fid of new Set(req.findingIds)) {
      const list = reqsByFinding.get(fid);
      if (list) {
        list.push(req);
      }
    }
  }

  const rows: TraceabilityRow[] = sortedFindings.map((finding) => {
    const linked = reqsByFinding.get(finding.id) ?? [];
    return {
      finding,
      requirements: linked,
      hasNoRequirement: linked.length === 0,
    };
  });

  const orphanRequirements = sortedRequirements.filter(
    (req) => !req.findingIds.some((fid) => findingIdsSet.has(fid)),
  );

  return {
    rows,
    orphanRequirements,
    summary: {
      totalFindings: rows.length,
      findingsWithoutRequirement: rows.filter((r) => r.hasNoRequirement).length,
      totalRequirements: sortedRequirements.length,
      requirementsWithoutFinding: orphanRequirements.length,
    },
  };
}
