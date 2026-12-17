import React, { useRef, useState } from 'react';
import {
  FileText,
  Upload,
  Briefcase,
  ArrowRight,
  Clock,
  Trash2,
  FileCheck2,
  X,
  AlertCircle,
} from 'lucide-react';
import { SAMPLE_PRESETS, SampleResumePreset } from '../data/sampleResumes';
import { SavedAnalysisRecord } from '../types';

export interface UploadedFilePayload {
  mimeType: string;
  base64: string;
  fileName: string;
  sizeBytes: number;
}

interface ResumeInputStudioProps {
  resumeText: string;
  onChangeResumeText: (val: string) => void;
  uploadedFile: UploadedFilePayload | null;
  onChangeUploadedFile: (file: UploadedFilePayload | null) => void;
  jobTitle: string;
  onChangeJobTitle: (val: string) => void;
  jobDescription: string;
  onChangeJobDescription: (val: string) => void;
  onSubmitAnalysis: () => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
  savedHistory: SavedAnalysisRecord[];
  onLoadHistoryItem: (record: SavedAnalysisRecord) => void;
  onDeleteHistoryItem: (id: string) => void;
}

export const ResumeInputStudio: React.FC<ResumeInputStudioProps> = ({
  resumeText,
  onChangeResumeText,
  uploadedFile,
  onChangeUploadedFile,
  jobTitle,
  onChangeJobTitle,
  jobDescription,
  onChangeJobDescription,
  onSubmitAnalysis,
  isAnalyzing,
  errorMessage,
  savedHistory,
  onLoadHistoryItem,
  onDeleteHistoryItem,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileReadError, setFileReadError] = useState<string | null>(null);

  const handleFileSelected = async (file: File) => {
    setFileReadError(null);
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setFileReadError('File exceeds 10 MB limit. Please upload a smaller PDF or text file.');
      return;
    }

    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
      const text = await file.text();
      onChangeUploadedFile(null);
      onChangeResumeText(text);
      return;
    }

    if (file.type === 'application/pdf' || lowerName.endsWith('.pdf')) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        onChangeUploadedFile({
          mimeType: 'application/pdf',
          base64,
          fileName: file.name,
          sizeBytes: file.size,
        });
      };
      reader.onerror = () => {
        setFileReadError('Could not read the selected PDF file.');
      };
      reader.readAsDataURL(file);
      return;
    }

    setFileReadError('Unsupported file format. Please upload a PDF, TXT, or Markdown file, or paste your resume text.');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFileSelected(file);
    }
  };

  const applyPreset = (preset: SampleResumePreset) => {
    setFileReadError(null);
    onChangeUploadedFile(null);
    onChangeResumeText(preset.resumeText);
    onChangeJobTitle(preset.targetJobTitle);
    onChangeJobDescription(preset.jobDescription);
  };

  const canAnalyze =
    !isAnalyzing && (Boolean(uploadedFile) || resumeText.trim().length > 20);

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-8 lg:py-10">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
          Evaluate your resume, uncover skill gaps, and map your next role.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Upload a PDF or paste your resume alongside a target job description. JobReady AI scores ATS alignment, diagnoses missing keywords, suggests best-fit roles, and builds a course roadmap to close critical gaps.
        </p>
      </div>

      {/* Quick Presets Bar */}
      <div className="mt-7 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-6">
        <span className="mr-2 text-xs font-semibold text-slate-500">
          Sample profiles:
        </span>
        {SAMPLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {(errorMessage || fileReadError) && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">Analysis Error</p>
            <p className="mt-0.5 text-red-700">{errorMessage || fileReadError}</p>
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left Column: Candidate Resume */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                01. Candidate Resume
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {(resumeText.length > 0 || uploadedFile) && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeResumeText('');
                    onChangeUploadedFile(null);
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap shrink-0"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload PDF / TXT
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    void handleFileSelected(file);
                  }
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          {uploadedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className="mt-5 flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-blue-300 bg-blue-50/40 p-8 text-center"
            >
              <FileCheck2 className="h-10 w-10 text-blue-700" aria-hidden="true" />
              <p className="mt-3 font-display text-sm font-semibold text-slate-900">
                {uploadedFile.fileName}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                PDF Document · {(uploadedFile.sizeBytes / 1024).toFixed(1)} KB · Ready for full-document AI extraction
              </p>
              <button
                type="button"
                onClick={() => onChangeUploadedFile(null)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Remove file & paste text instead
              </button>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`mt-4 flex flex-1 flex-col rounded-lg transition-colors ${
                isDragging ? 'ring-2 ring-blue-500 bg-blue-50/30' : ''
              }`}
            >
              <label htmlFor="resume-textarea" className="sr-only">
                Paste resume text
              </label>
              <textarea
                id="resume-textarea"
                value={resumeText}
                onChange={(e) => onChangeResumeText(e.target.value)}
                placeholder="Paste your full resume here (Experience, Skills, Education, Projects) or drag and drop a PDF / TXT file..."
                className="min-h-[340px] w-full flex-1 resize-y rounded-lg border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
                <span>Supports PDF uploads up to 10 MB or plain text</span>
                <span className="font-mono tabular-nums">
                  {resumeText.trim() ? `${resumeText.trim().split(/\s+/).length} words` : '0 words'}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Target Role & Job Description */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <Briefcase className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              02. Target Role & ATS Benchmark
            </h2>
          </div>

          <div className="mt-4 flex flex-1 flex-col gap-4">
            <div>
              <label
                htmlFor="target-job-title"
                className="block text-xs font-semibold text-slate-700"
              >
                Target Job Title (optional)
              </label>
              <input
                id="target-job-title"
                type="text"
                value={jobTitle}
                onChange={(e) => onChangeJobTitle(e.target.value)}
                placeholder="e.g. Senior Product Engineer, Data Scientist"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-1 flex-col">
              <label
                htmlFor="job-description-textarea"
                className="block text-xs font-semibold text-slate-700"
              >
                Job Description (recommended for ATS Score)
              </label>
              <textarea
                id="job-description-textarea"
                value={jobDescription}
                onChange={(e) => onChangeJobDescription(e.target.value)}
                placeholder="Paste the target job posting requirements and responsibilities to run an exact keyword & ATS alignment check. Leave blank for a general career & role-fit audit."
                className="mt-1.5 min-h-[210px] w-full flex-1 resize-y rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={!canAnalyze}
              onClick={onSubmitAnalysis}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {isAnalyzing ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analyzing Resume & Career Fit...
                </>
              ) : (
                <>
                  Analyze Resume & Career Fit
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </section>
      </div>

      {/* Capability Strip (4 columns below split) */}
      <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200 pt-7 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900">
            AI Resume Critique
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Extracts skills, surfaces high-impact strengths, and generates 1-click rewritten bullet points for weak sections.
          </p>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900">
            ATS Match Breakdown
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Scores keyword coverage, quantified metrics, and parseability against your target job description.
          </p>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Career Path Guidance
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Ranks suitable roles by readiness percentage with bridging skills and next-step transition advice.
          </p>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Skill Gaps & Courses
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Maps prioritized skill gaps directly to targeted courses, practice projects, and a weekly study plan.
          </p>
        </div>
      </div>

      {/* Recent Local Analyses History */}
      {savedHistory.length > 0 && (
        <section className="mt-10 border-t border-slate-200 pt-8">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Recent Analyses
            </h2>
          </div>
          <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {savedHistory.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50"
              >
                <button
                  type="button"
                  onClick={() => onLoadHistoryItem(item)}
                  className="flex flex-1 flex-col items-start text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
                >
                  <span className="font-display text-sm font-semibold text-slate-900">
                    {item.result.candidateProfile.name} — {item.targetRoleInput || item.result.candidateProfile.currentTitle}
                  </span>
                  <span className="mt-0.5 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}{' '}
                    · ATS Score{' '}
                    <span className="font-mono font-medium text-slate-800 tabular-nums">
                      {item.result.atsEvaluation.overallScore}/100
                    </span>{' '}
                    · {item.result.atsEvaluation.verdict}
                  </span>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadHistoryItem(item)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    Open Report
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHistoryItem(item.id)}
                    aria-label={`Delete analysis for ${item.result.candidateProfile.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
