"use client";

import { useMemo } from "react";
import { useResumeStore } from "@/store/useResumeStore";

export interface CompletenessItem {
  key: string;
  label: string;
  score: number;
  filled: boolean;
}

export interface CompletenessResult {
  score: number;
  items: CompletenessItem[];
  missingItems: CompletenessItem[];
}

const CRITERIA: Array<{
  key: string;
  label: string;
  score: number;
  check: (r: any) => boolean;
}> = [
  {
    key: "name",
    label: "姓名",
    score: 20,
    check: (r) => !!r.basic?.name?.trim(),
  },
  {
    key: "contact",
    label: "联系方式",
    score: 15,
    check: (r) => !!(r.basic?.phone?.trim() || r.basic?.email?.trim()),
  },
  {
    key: "jobTitle",
    label: "求职意向",
    score: 10,
    check: (r) => !!r.basic?.title?.trim(),
  },
  {
    key: "education",
    label: "教育经历",
    score: 15,
    check: (r) => (r.education?.length ?? 0) > 0,
  },
  {
    key: "workOrProject",
    label: "工作/项目经历",
    score: 20,
    check: (r) => (r.experience?.length ?? 0) > 0 || (r.projects?.length ?? 0) > 0,
  },
  {
    key: "skills",
    label: "专业技能",
    score: 10,
    check: (r) => !!r.skillContent?.trim(),
  },
  {
    key: "selfEvaluation",
    label: "自我评价",
    score: 10,
    check: (r) => !!r.selfEvaluationContent?.trim(),
  },
];

export function useResumeCompleteness(): CompletenessResult {
  const { activeResume } = useResumeStore();

  return useMemo(() => {
    if (!activeResume) {
      return { score: 0, items: [], missingItems: [] };
    }

    const items: CompletenessItem[] = CRITERIA.map((c) => ({
      key: c.key,
      label: c.label,
      score: c.score,
      filled: c.check(activeResume),
    }));

    const score = items
      .filter((i) => i.filled)
      .reduce((sum, i) => sum + i.score, 0);

    return {
      score,
      items,
      missingItems: items.filter((i) => !i.filled),
    };
  }, [activeResume]);
}
