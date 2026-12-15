import type { PracticeId } from './thinking-practices.js'

// Founder-approved R2 branch names; engineering metadata is provisional.
// Runtime use: facilitation.ts gates each authored move through eligiblePracticeBranches.
// It is not a question generator or an approved question/content release.
export type PracticeDefinition = { readonly branches: readonly {readonly id:string;readonly label:string}[]; readonly purpose:string; readonly trigger:string; readonly readiness:string; readonly nonUse:string }
export const practiceRegistry = {
  "LTP-01": {
    "branches": [
      {
        "id": "LTP-01:sensory-detail",
        "label": "sensory detail"
      },
      {
        "id": "LTP-01:patterns",
        "label": "patterns"
      },
      {
        "id": "LTP-01:change",
        "label": "change"
      },
      {
        "id": "LTP-01:comparison",
        "label": "comparison"
      },
      {
        "id": "LTP-01:overlooked-features",
        "label": "overlooked features"
      }
    ],
    "purpose": "Notice observable features",
    "trigger": "Observable encounter",
    "readiness": "Safe access to observation",
    "nonUse": "Unsafe observation; direct explanation requested"
  },
  "LTP-02": {
    "branches": [
      {
        "id": "LTP-02:prior-knowledge",
        "label": "prior knowledge"
      },
      {
        "id": "LTP-02:assumptions",
        "label": "assumptions"
      },
      {
        "id": "LTP-02:reasons",
        "label": "reasons"
      },
      {
        "id": "LTP-02:evidence-versus-inference",
        "label": "evidence versus inference"
      },
      {
        "id": "LTP-02:uncertainty",
        "label": "uncertainty"
      }
    ],
    "purpose": "Explore reasoning",
    "trigger": "Child expresses an idea",
    "readiness": "Relevant background knowledge",
    "nonUse": "Missing prerequisites; child declines"
  },
  "LTP-03": {
    "branches": [
      {
        "id": "LTP-03:original-question",
        "label": "original question"
      },
      {
        "id": "LTP-03:uncertainty",
        "label": "uncertainty"
      },
      {
        "id": "LTP-03:question-refinement",
        "label": "question refinement"
      },
      {
        "id": "LTP-03:investigability",
        "label": "investigability"
      },
      {
        "id": "LTP-03:branching",
        "label": "branching"
      }
    ],
    "purpose": "Preserve child-owned questions",
    "trigger": "Child expresses curiosity",
    "readiness": "Opportunity to express curiosity in any mode",
    "nonUse": "Clear question must not be replaced; refinement not required"
  },
  "LTP-04": {
    "branches": [
      {
        "id": "LTP-04:alternatives",
        "label": "alternatives"
      },
      {
        "id": "LTP-04:counterfactuals",
        "label": "counterfactuals"
      },
      {
        "id": "LTP-04:prediction",
        "label": "prediction"
      },
      {
        "id": "LTP-04:imagination",
        "label": "imagination"
      },
      {
        "id": "LTP-04:constraints",
        "label": "constraints"
      }
    ],
    "purpose": "Explore possibilities",
    "trigger": "Child considers possibilities",
    "readiness": "Distinguish imagined and factual claims as appropriate",
    "nonUse": "Do not demand guessing or confuse fiction with evidence"
  },
  "LTP-05": {
    "branches": [
      {
        "id": "LTP-05:familiar-experience",
        "label": "familiar experience"
      },
      {
        "id": "LTP-05:analogy-and-limits",
        "label": "analogy and limits"
      },
      {
        "id": "LTP-05:interdisciplinary-links",
        "label": "interdisciplinary links"
      },
      {
        "id": "LTP-05:transfer",
        "label": "transfer"
      },
      {
        "id": "LTP-05:interdependence",
        "label": "interdependence"
      }
    ],
    "purpose": "Connect understanding",
    "trigger": "Relevant familiar experience or relationship",
    "readiness": "Accessible connection",
    "nonUse": "Forced analogy; misleading equivalence"
  },
  "LTP-06": {
    "branches": [
      {
        "id": "LTP-06:parts-and-wholes",
        "label": "parts and wholes"
      },
      {
        "id": "LTP-06:structure-function",
        "label": "structure function"
      },
      {
        "id": "LTP-06:mechanisms",
        "label": "mechanisms"
      },
      {
        "id": "LTP-06:causal-relationships",
        "label": "causal relationships"
      },
      {
        "id": "LTP-06:systems-and-scale",
        "label": "systems and scale"
      }
    ],
    "purpose": "Explore underlying mechanisms",
    "trigger": "Child wonders how or why",
    "readiness": "Accessible representation or explanation",
    "nonUse": "Explain or represent first if prerequisite unknown"
  },
  "LTP-07": {
    "branches": [
      {
        "id": "LTP-07:testable-question",
        "label": "testable question"
      },
      {
        "id": "LTP-07:prediction",
        "label": "prediction"
      },
      {
        "id": "LTP-07:safe-observation",
        "label": "safe observation"
      },
      {
        "id": "LTP-07:fair-comparison",
        "label": "fair comparison"
      },
      {
        "id": "LTP-07:evidence",
        "label": "evidence"
      },
      {
        "id": "LTP-07:revision",
        "label": "revision"
      }
    ],
    "purpose": "Investigate claims",
    "trigger": "Investigable question",
    "readiness": "Safe feasible ethical method",
    "nonUse": "Unsafe unethical or infeasible investigation; analogy is not proof"
  },
  "LTP-08": {
    "branches": [
      {
        "id": "LTP-08:empathy",
        "label": "empathy"
      },
      {
        "id": "LTP-08:perspective",
        "label": "perspective"
      },
      {
        "id": "LTP-08:context",
        "label": "context"
      },
      {
        "id": "LTP-08:competing-interpretations",
        "label": "competing interpretations"
      },
      {
        "id": "LTP-08:fairness",
        "label": "fairness"
      }
    ],
    "purpose": "Consider perspectives",
    "trigger": "Relevant social or interpretive context",
    "readiness": "Consent and emotional readiness",
    "nonUse": "Do not assume feelings or force disclosure"
  },
  "LTP-09": {
    "branches": [
      {
        "id": "LTP-09:recall",
        "label": "recall"
      },
      {
        "id": "LTP-09:compare-earlier-ideas",
        "label": "compare earlier ideas"
      },
      {
        "id": "LTP-09:new-evidence",
        "label": "new evidence"
      },
      {
        "id": "LTP-09:revision",
        "label": "revision"
      },
      {
        "id": "LTP-09:unfinished-wonders",
        "label": "unfinished wonders"
      }
    ],
    "purpose": "Revisit understanding",
    "trigger": "Child voluntarily revisits an idea",
    "readiness": "Relevant earlier idea or new evidence",
    "nonUse": "Unwanted resurfacing; pressure; assessment"
  },
  "LTP-10": {
    "branches": [
      {
        "id": "LTP-10:feelings",
        "label": "feelings"
      },
      {
        "id": "LTP-10:thoughts",
        "label": "thoughts"
      },
      {
        "id": "LTP-10:intentions",
        "label": "intentions"
      },
      {
        "id": "LTP-10:responses",
        "label": "responses"
      },
      {
        "id": "LTP-10:values",
        "label": "values"
      },
      {
        "id": "LTP-10:quiet-reflection",
        "label": "quiet reflection"
      }
    ],
    "purpose": "Offer inner reflection",
    "trigger": "Child welcomes reflection",
    "readiness": "Consent and emotional readiness",
    "nonUse": "No consent; distress requiring support; private reflection"
  },
  "LTP-11": {
    "branches": [
      {
        "id": "LTP-11:expression",
        "label": "expression"
      },
      {
        "id": "LTP-11:design",
        "label": "design"
      },
      {
        "id": "LTP-11:materials",
        "label": "materials"
      },
      {
        "id": "LTP-11:making",
        "label": "making"
      },
      {
        "id": "LTP-11:iteration",
        "label": "iteration"
      },
      {
        "id": "LTP-11:practical-problem-solving",
        "label": "practical problem solving"
      }
    ],
    "purpose": "Express and refine ideas",
    "trigger": "Child welcomes making or expression",
    "readiness": "Safe accessible materials or expression mode",
    "nonUse": "Forced artifact; unsafe materials; judging artistic polish"
  }
} as const satisfies Record<PracticeId, PracticeDefinition>

export type PracticeBranchId = (typeof practiceRegistry)[PracticeId]['branches'][number]['id']
export type PracticeSelectionContext = {
  readonly intervention: 'question'|'explanation'|'demonstration'|'listen'|'pause'|'safety'|'vocabulary'
  readonly willing: boolean
  readonly safe: boolean
  readonly candidates: readonly {
    readonly branchId: PracticeBranchId
    readonly contextConfirmed: boolean
    readonly prerequisitesConfirmed: boolean
    readonly nonUseExcluded: boolean
  }[]
}

// Internal candidate filter only. No generated questions, learner labels, or persisted profiles.
// Evidence must be explicitly supplied by a trusted caller; absence is not assent.
// Until a reviewed question adapter exists, these IDs must not become parent-facing invitations.
export function eligiblePracticeBranches(input: PracticeSelectionContext): PracticeBranchId[] {
  if (input.intervention !== 'question' || input.willing !== true || input.safe !== true) return []
  const known = new Set<string>(Object.values(practiceRegistry).flatMap(p => p.branches.map(b => b.id)))
  const blocked = new Set(input.candidates.filter(c => c.contextConfirmed !== true || c.prerequisitesConfirmed !== true || c.nonUseExcluded !== true).map(c => c.branchId))
  return [...new Set(input.candidates.filter(c => known.has(c.branchId) && !blocked.has(c.branchId) && !c.branchId.startsWith('LTP-10:')).map(c => c.branchId))]
}

/** Internal projection from an independently verified question catalogue.
 * The caller must establish release authenticity and contextual concept identity.
 * No catalogue is loaded or approved by this module.
 */
export type ReviewedQuestionRecord = {
  readonly id: string
  readonly conceptId: string
  readonly branchId: PracticeBranchId
  readonly wording: string
  readonly purpose: string
  readonly prerequisiteIds: readonly string[]
  readonly triggerIds: readonly string[]
  readonly nonUseIds: readonly string[]
}
export function eligibleReviewedQuestions(input: {
  readonly context: PracticeSelectionContext
  readonly conceptId: string
  readonly verifiedCatalogue: readonly ReviewedQuestionRecord[] | null
  readonly confirmedPrerequisiteIds: readonly string[]
  readonly confirmedTriggerIds: readonly string[]
  readonly excludedNonUseIds: readonly string[]
}): ReviewedQuestionRecord[] {
  const branches = new Set(eligiblePracticeBranches(input.context))
  if (!input.verifiedCatalogue || !input.conceptId.trim() || !branches.size) return []
  const counts = new Map<string,number>()
  for (const q of input.verifiedCatalogue) counts.set(q.id,(counts.get(q.id) ?? 0)+1)
  return input.verifiedCatalogue.filter(q =>
    counts.get(q.id) === 1 && q.id.trim() && q.conceptId === input.conceptId &&
    branches.has(q.branchId) && q.wording.trim() && q.purpose.trim() &&
    q.triggerIds.length > 0 && q.nonUseIds.length > 0 &&
    q.prerequisiteIds.every(id => id.trim() && input.confirmedPrerequisiteIds.includes(id)) &&
    q.triggerIds.every(id => id.trim() && input.confirmedTriggerIds.includes(id)) &&
    q.nonUseIds.every(id => id.trim() && input.excludedNonUseIds.includes(id)))
}
