import { prisma } from "../db/prisma";

type Filter = { workflow?: string; roadmap?: string };

export async function getOperations(filter: Filter = {}) {
  const [stages, phases] = await Promise.all([
    prisma.operationStage.findMany({
      where: filter.workflow ? { workflowType: filter.workflow } : undefined,
      orderBy: [{ workflowType: "asc" }, { stepNumber: "asc" }],
    }),
    prisma.onboardingPhase.findMany({
      where: filter.roadmap ? { roadmapType: filter.roadmap } : undefined,
      orderBy: [{ roadmapType: "asc" }, { phaseNumber: "asc" }],
    }),
  ]);

  const steps = (type: string) =>
    stages.filter((s) => s.workflowType === type).map((s) => ({ step: s.stepNumber, title: s.title, description: s.description }));
  const roadmap = (type: string) =>
    phases
      .filter((p) => p.roadmapType === type)
      .map((p) => ({ phase: p.phaseNumber, timeframe: p.timeframe, title: p.title, milestones: p.milestones }));

  // No filter -> every section. Otherwise only the sections that were requested.
  const all = !filter.workflow && !filter.roadmap;
  const wants = (type: string) => all || filter.workflow === type || filter.roadmap === type;

  const out: Record<string, unknown> = {};
  if (wants("CONTINUOUS_CYCLE")) out.continuousCycle = steps("CONTINUOUS_CYCLE");
  if (wants("INCIDENT_WORKFLOW")) out.incidentWorkflow = steps("INCIDENT_WORKFLOW");
  if (wants("ONBOARDING_90_DAY")) out.onboarding90Day = roadmap("ONBOARDING_90_DAY");
  if (wants("MATURITY_12_MONTH")) out.maturityRoadmap12Month = roadmap("MATURITY_12_MONTH");
  return out;
}
