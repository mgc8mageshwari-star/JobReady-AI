export interface MissingKeywordItem {
  keyword: string;
  importance: 'Critical' | 'High' | 'Medium';
  suggestedSection: string;
}

export interface FormattingCheckItem {
  check: string;
  status: 'Pass' | 'Warning' | 'Fail';
  note: string;
}

export interface SkillInventoryItem {
  name: string;
  category: 'Technical' | 'Tools & Platforms' | 'Domain' | 'Leadership & Soft';
  proficiency: 'Expert' | 'Proficient' | 'Foundational';
}

export interface ResumeStrengthItem {
  title: string;
  detail: string;
  impact: string;
}

export interface ResumeWeaknessItem {
  title: string;
  detail: string;
  originalSnippet: string;
  fixRecommendation: string;
}

export interface SuggestedRoleItem {
  roleTitle: string;
  matchPercentage: number;
  seniority: string;
  compensationRange: string;
  whyItFits: string;
  keyBridgingSkills: string[];
  immediateNextStep: string;
}

export interface SkillGapItem {
  skillName: string;
  priority: 'Critical' | 'High' | 'Moderate';
  currentLevel: string;
  targetLevel: string;
  gapReason: string;
  practiceProject: string;
}

export interface CourseRecommendationItem {
  id: string;
  title: string;
  provider: string;
  instructorOrOrg: string;
  durationHours: number;
  durationLabel: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  addressesSkills: string[];
  rationale: string;
  syllabusHighlights: string[];
  courseType: 'Specialization' | 'Hands-on Project' | 'Certification Prep' | 'Deep Dive';
}

export interface StudyMilestone {
  weekRange: string;
  focus: string;
  deliverable: string;
}

export interface ResumeAnalysisResult {
  candidateProfile: {
    name: string;
    currentTitle: string;
    experienceYears: string;
    educationSummary: string;
    summary: string;
  };
  atsEvaluation: {
    overallScore: number;
    verdict: 'Strong Match' | 'Competitive' | 'Needs Tailoring' | 'Low Match';
    breakdown: {
      keywordMatch: number;
      impactMetrics: number;
      formattingStructure: number;
      roleAlignment: number;
    };
    matchedKeywords: string[];
    missingKeywords: MissingKeywordItem[];
    formattingChecks: FormattingCheckItem[];
  };
  skillsInventory: SkillInventoryItem[];
  resumeCritique: {
    strengths: ResumeStrengthItem[];
    weaknesses: ResumeWeaknessItem[];
  };
  careerGuidance: {
    primaryRecommendation: string;
    trajectoryNote: string;
    suggestedRoles: SuggestedRoleItem[];
  };
  skillGapAnalysis: SkillGapItem[];
  courseRecommendations: CourseRecommendationItem[];
  studyPlan: {
    totalWeeks: number;
    weeklyHours: number;
    milestones: StudyMilestone[];
  };
}

export interface SavedAnalysisRecord {
  id: string;
  createdAt: string;
  targetRoleInput: string;
  fileName?: string;
  result: ResumeAnalysisResult;
}

export interface CourseProgressMap {
  [courseId: string]: 'saved' | 'in_progress' | 'completed';
}

export interface RewrittenBulletOption {
  versionLabel: string;
  bulletText: string;
  rationale: string;
}

export interface CareerChatMessage {
  role: 'user' | 'assistant';
  text: string;
}
