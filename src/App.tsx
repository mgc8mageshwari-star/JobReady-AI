import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Target,
  Compass,
  Layers,
  GraduationCap,
  MessageSquare,
  Download,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import { TopBar, WorkspaceTab } from './components/TopBar';
import {
  ResumeInputStudio,
  UploadedFilePayload,
} from './components/ResumeInputStudio';
import { OverviewView } from './components/OverviewView';
import { AtsMatchView } from './components/AtsMatchView';
import { CareerPathsView } from './components/CareerPathsView';
import { SkillGapsView } from './components/SkillGapsView';
import { CoursesView } from './components/CoursesView';
import { CareerCoachPanel } from './components/CareerCoachPanel';
import { SAMPLE_PRESETS } from './data/sampleResumes';
import {
  CourseProgressMap,
  ResumeAnalysisResult,
  SavedAnalysisRecord,
} from './types';
import { parseJsonResponse } from './utils/apiClient';

const HISTORY_STORAGE_KEY = 'folioscope_history_v1';
const COURSES_STORAGE_KEY = 'folioscope_course_progress_v1';

function readStoredHistory(): SavedAnalysisRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredCourseProgress(): CourseProgressMap {
  try {
    const raw = localStorage.getItem(COURSES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [resumeText, setResumeText] = useState('');
  const [uploadedFile, setUploadedFile] = useState<UploadedFilePayload | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [activeAnalysis, setActiveAnalysis] = useState<ResumeAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [savedHistory, setSavedHistory] = useState<SavedAnalysisRecord[]>(() =>
    readStoredHistory()
  );
  const [courseProgress, setCourseProgress] = useState<CourseProgressMap>(() =>
    readStoredCourseProgress()
  );
  const [courseSearchSeed, setCourseSearchSeed] = useState('');
  const [isCoachOpen, setIsCoachOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(savedHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(courseProgress));
    } catch {
      // Ignore storage quota errors
    }
  }, [courseProgress]);

  const runAnalysis = async (overrideJobTitle?: string) => {
    const effectiveTitle = overrideJobTitle !== undefined ? overrideJobTitle : jobTitle;
    if (overrideJobTitle !== undefined) {
      setJobTitle(overrideJobTitle);
    }

    setIsAnalyzing(true);
    setErrorMessage(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          resumeText: uploadedFile ? undefined : resumeText,
          fileData: uploadedFile
            ? {
                mimeType: uploadedFile.mimeType,
                base64: uploadedFile.base64,
                fileName: uploadedFile.fileName,
              }
            : undefined,
          jobTitle: effectiveTitle,
          jobDescription,
        }),
      });

      const data = await parseJsonResponse<{ analysis: ResumeAnalysisResult }>(
        response,
        'Failed to analyze resume.'
      );

      const result = data.analysis as ResumeAnalysisResult;
      setActiveAnalysis(result);
      setActiveTab('overview');
      setCourseSearchSeed('');
      setIsCoachOpen(false);

      const newRecord: SavedAnalysisRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        targetRoleInput: effectiveTitle || result.careerGuidance.suggestedRoles[0]?.roleTitle || '',
        fileName: uploadedFile?.fileName,
        result,
      };
      setSavedHistory((prev) => [newRecord, ...prev].slice(0, 8));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage('Analysis timed out after 45 seconds. Please try again.');
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : 'An unexpected error occurred during analysis.'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };

  const handleLoadSamplePreset = () => {
    const preset = SAMPLE_PRESETS[0];
    setUploadedFile(null);
    setResumeText(preset.resumeText);
    setJobTitle(preset.targetJobTitle);
    setJobDescription(preset.jobDescription);
    setActiveAnalysis(null);
    setErrorMessage(null);
  };

  const handleNewAnalysis = () => {
    setActiveAnalysis(null);
    setIsCoachOpen(false);
    setErrorMessage(null);
  };

  const handleUpdateCourseProgress = (
    courseId: string,
    status: 'saved' | 'in_progress' | 'completed' | null
  ) => {
    setCourseProgress((prev) => {
      const next = { ...prev };
      if (status === null) {
        delete next[courseId];
      } else {
        next[courseId] = status;
      }
      return next;
    });
  };

  const handleJumpToCoursesForSkill = (skillName: string) => {
    setCourseSearchSeed(skillName);
    setActiveTab('courses');
  };

  const handleDownloadReport = () => {
    if (!activeAnalysis) return;
    const lines: string[] = [
      `JOBREADY AI RESUME & CAREER ANALYSIS REPORT`,
      `Candidate: ${activeAnalysis.candidateProfile.name}`,
      `Current Title: ${activeAnalysis.candidateProfile.currentTitle}`,
      `Experience: ${activeAnalysis.candidateProfile.experienceYears}`,
      `Target Role: ${jobTitle || activeAnalysis.careerGuidance.suggestedRoles[0]?.roleTitle || 'General'}`,
      ``,
      `ATS SCORE: ${activeAnalysis.atsEvaluation.overallScore}/100 (${activeAnalysis.atsEvaluation.verdict})`,
      `- Keyword Match: ${activeAnalysis.atsEvaluation.breakdown.keywordMatch}%`,
      `- Quantified Impact: ${activeAnalysis.atsEvaluation.breakdown.impactMetrics}%`,
      `- Formatting & Structure: ${activeAnalysis.atsEvaluation.breakdown.formattingStructure}%`,
      `- Role Alignment: ${activeAnalysis.atsEvaluation.breakdown.roleAlignment}%`,
      ``,
      `MATCHED KEYWORDS: ${activeAnalysis.atsEvaluation.matchedKeywords.join(', ')}`,
      `MISSING KEYWORDS: ${activeAnalysis.atsEvaluation.missingKeywords.map((k) => `${k.keyword} (${k.importance})`).join(', ')}`,
      ``,
      `CAREER GUIDANCE`,
      `Primary Recommendation: ${activeAnalysis.careerGuidance.primaryRecommendation}`,
      ...activeAnalysis.careerGuidance.suggestedRoles.map(
        (r) => `- ${r.roleTitle} (${r.matchPercentage}% readiness · ${r.compensationRange}): ${r.whyItFits}`
      ),
      ``,
      `SKILL GAP ANALYSIS`,
      ...activeAnalysis.skillGapAnalysis.map(
        (g) => `- [${g.priority}] ${g.skillName} (${g.currentLevel} -> ${g.targetLevel}): ${g.gapReason}`
      ),
      ``,
      `RECOMMENDED COURSES`,
      ...activeAnalysis.courseRecommendations.map(
        (c) => `- ${c.title} (${c.provider} · ${c.durationLabel} · ${c.level}) — Addresses: ${c.addressesSkills.join(', ')}`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeAnalysis.candidateProfile.name.toLowerCase().replace(/\s+/g, '-')}-career-report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sidebarItems: Array<{
    id: WorkspaceTab;
    label: string;
    metric?: string;
    icon: typeof LayoutDashboard;
  }> = activeAnalysis
    ? [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        {
          id: 'ats',
          label: 'ATS Match',
          metric: `${activeAnalysis.atsEvaluation.overallScore}%`,
          icon: Target,
        },
        {
          id: 'career',
          label: 'Career Paths',
          metric: String(activeAnalysis.careerGuidance.suggestedRoles.length),
          icon: Compass,
        },
        {
          id: 'gaps',
          label: 'Skill Gaps',
          metric: String(activeAnalysis.skillGapAnalysis.length),
          icon: Layers,
        },
        {
          id: 'courses',
          label: 'Courses',
          metric: String(activeAnalysis.courseRecommendations.length),
          icon: GraduationCap,
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        hasAnalysis={Boolean(activeAnalysis)}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== 'courses') setCourseSearchSeed('');
          setActiveTab(tab);
        }}
        onNewAnalysis={handleNewAnalysis}
        onLoadSample={handleLoadSamplePreset}
      />

      <main className="flex-1">
        {!activeAnalysis ? (
          <ResumeInputStudio
            resumeText={resumeText}
            onChangeResumeText={setResumeText}
            uploadedFile={uploadedFile}
            onChangeUploadedFile={setUploadedFile}
            jobTitle={jobTitle}
            onChangeJobTitle={setJobTitle}
            jobDescription={jobDescription}
            onChangeJobDescription={setJobDescription}
            onSubmitAnalysis={() => void runAnalysis()}
            isAnalyzing={isAnalyzing}
            errorMessage={errorMessage}
            savedHistory={savedHistory}
            onLoadHistoryItem={(record) => {
              setJobTitle(record.targetRoleInput);
              setActiveAnalysis(record.result);
              setActiveTab('overview');
              setErrorMessage(null);
            }}
            onDeleteHistoryItem={(id) => {
              setSavedHistory((prev) => prev.filter((item) => item.id !== id));
            }}
          />
        ) : (
          <div className="mx-auto max-w-[1380px] px-6 py-7">
            {errorMessage && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Mobile section tabs */}
            <div className="mb-5 flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-200/70 p-1 md:hidden">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id !== 'courses') setCourseSearchSeed('');
                    setActiveTab(item.id);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    activeTab === item.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-7 lg:flex-row lg:items-start">
              {/* Workspace Sidebar (256px) */}
              <aside className="w-full shrink-0 lg:w-64 lg:sticky lg:top-20 space-y-5">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <button
                    type="button"
                    onClick={handleNewAnalysis}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit Resume / Job Input
                  </button>

                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <p className="font-display text-sm font-semibold text-slate-900 truncate">
                      {activeAnalysis.candidateProfile.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      {jobTitle || activeAnalysis.careerGuidance.suggestedRoles[0]?.roleTitle}
                    </p>
                  </div>

                  <nav aria-label="Report Sections" className="mt-4 space-y-1">
                    {sidebarItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (item.id !== 'courses') setCourseSearchSeed('');
                            setActiveTab(item.id);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.metric && (
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                              {item.metric}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsCoachOpen(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      Ask Career Advisor
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadReport}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download Report (.txt)
                    </button>
                  </div>
                </div>
              </aside>

              {/* Main Content Viewport */}
              <div className="min-w-0 flex-1">
                {activeTab === 'overview' && (
                  <OverviewView
                    analysis={activeAnalysis}
                    targetRole={jobTitle}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                  />
                )}
                {activeTab === 'ats' && (
                  <AtsMatchView
                    analysis={activeAnalysis}
                    targetRole={jobTitle}
                  />
                )}
                {activeTab === 'career' && (
                  <CareerPathsView
                    analysis={activeAnalysis}
                    onRetargetRole={(roleTitle) => void runAnalysis(roleTitle)}
                    isAnalyzing={isAnalyzing}
                  />
                )}
                {activeTab === 'gaps' && (
                  <SkillGapsView
                    analysis={activeAnalysis}
                    onJumpToCoursesForSkill={handleJumpToCoursesForSkill}
                  />
                )}
                {activeTab === 'courses' && (
                  <CoursesView
                    key={courseSearchSeed}
                    analysis={activeAnalysis}
                    courseProgress={courseProgress}
                    onUpdateCourseProgress={handleUpdateCourseProgress}
                    initialSearchQuery={courseSearchSeed}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {activeAnalysis && (
        <CareerCoachPanel
          analysis={activeAnalysis}
          isOpen={isCoachOpen}
          onClose={() => setIsCoachOpen(false)}
        />
      )}
    </div>
  );
}
