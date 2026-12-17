import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Wand2,
  Copy,
  Check,
  ArrowUpRight,
} from 'lucide-react';
import { ResumeAnalysisResult, RewrittenBulletOption } from '../types';
import { AtsScoreGauge } from './AtsScoreGauge';
import { WorkspaceTab } from './TopBar';
import { parseJsonResponse } from '../utils/apiClient';

interface OverviewViewProps {
  analysis: ResumeAnalysisResult;
  targetRole: string;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

type SkillCategoryFilter =
  | 'All'
  | 'Technical'
  | 'Tools & Platforms'
  | 'Domain'
  | 'Leadership & Soft';

const SKILL_FILTERS: SkillCategoryFilter[] = [
  'All',
  'Technical',
  'Tools & Platforms',
  'Domain',
  'Leadership & Soft',
];

export const OverviewView: React.FC<OverviewViewProps> = ({
  analysis,
  targetRole,
  onNavigateTab,
}) => {
  const [skillFilter, setSkillFilter] = useState<SkillCategoryFilter>('All');
  const [rewritingIndex, setRewritingIndex] = useState<number | null>(null);
  const [rewriteResults, setRewriteResults] = useState<
    Record<number, RewrittenBulletOption[]>
  >({});
  const [rewriteErrors, setRewriteErrors] = useState<Record<number, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filteredSkills =
    skillFilter === 'All'
      ? analysis.skillsInventory
      : analysis.skillsInventory.filter((s) => s.category === skillFilter);

  const handleRewriteBullet = async (index: number, originalSnippet: string) => {
    setRewritingIndex(index);
    setRewriteErrors((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });

    try {
      const res = await fetch('/api/rewrite-bullet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText: originalSnippet,
          targetRole: targetRole || analysis.careerGuidance.suggestedRoles[0]?.roleTitle,
          missingKeywords: analysis.atsEvaluation.missingKeywords.map((k) => k.keyword),
        }),
      });
      const data = await parseJsonResponse<{ improvedBullets?: RewrittenBulletOption[] }>(
        res,
        'Could not rewrite bullet.'
      );
      setRewriteResults((prev) => ({
        ...prev,
        [index]: data.improvedBullets || [],
      }));
    } catch (err) {
      setRewriteErrors((prev) => ({
        ...prev,
        [index]: err instanceof Error ? err.message : 'Failed to rewrite snippet.',
      }));
    } finally {
      setRewritingIndex(null);
    }
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const breakdownRows = [
    { label: 'Keyword Alignment', value: analysis.atsEvaluation.breakdown.keywordMatch },
    { label: 'Quantified Impact', value: analysis.atsEvaluation.breakdown.impactMetrics },
    { label: 'ATS Structure', value: analysis.atsEvaluation.breakdown.formattingStructure },
    { label: 'Role Alignment', value: analysis.atsEvaluation.breakdown.roleAlignment },
  ];

  return (
    <div className="space-y-8">
      {/* Candidate Header & ATS Summary Split */}
      <section className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 items-stretch">
        <div className="flex flex-col justify-between lg:col-span-8 lg:pr-6 lg:border-r lg:border-slate-100">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {analysis.candidateProfile.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {analysis.candidateProfile.currentTitle}
              <span aria-hidden="true"> · </span>
              {analysis.candidateProfile.experienceYears}
              <span aria-hidden="true"> · </span>
              {analysis.candidateProfile.educationSummary}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-700 max-w-2xl">
              {analysis.candidateProfile.summary}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
            {breakdownRows.map((item) => (
              <div key={item.label}>
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {item.value}%
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center pt-2 lg:col-span-4 lg:pt-0">
          <AtsScoreGauge
            score={analysis.atsEvaluation.overallScore}
            verdict={analysis.atsEvaluation.verdict}
          />
          <button
            type="button"
            onClick={() => onNavigateTab('ats')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            Inspect full ATS keyword audit
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Extracted Skills Inventory */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Identified Skills Inventory
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {analysis.skillsInventory.length} verified skills extracted from resume experience and coursework
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {SKILL_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={skillFilter === cat}
                onClick={() => setSkillFilter(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  skillFilter === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Skill</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 pl-4 text-right">Estimated Proficiency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredSkills.map((skill) => (
                <tr key={`${skill.name}-${skill.category}`} className="hover:bg-slate-50/80">
                  <td className="py-2.5 pr-4 font-medium text-slate-900">{skill.name}</td>
                  <td className="py-2.5 px-4 text-xs text-slate-600">{skill.category}</td>
                  <td className="py-2.5 pl-4 text-right text-xs font-medium text-slate-700">
                    {skill.proficiency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Strengths & Weaknesses Critique */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
        {/* Strengths */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Key Resume Strengths
            </h2>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {analysis.resumeCritique.strengths.map((item, idx) => (
              <div key={idx} className="py-4 first:pt-1 last:pb-1">
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.detail}</p>
                <p className="mt-2 text-xs font-medium text-emerald-700">
                  Recruiter signal: {item.impact}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Weaknesses & AI Rewrite */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Weaknesses & Improvement Fixes
            </h2>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {analysis.resumeCritique.weaknesses.map((item, idx) => {
              const rewrites = rewriteResults[idx];
              const isRewriting = rewritingIndex === idx;
              const rewriteErr = rewriteErrors[idx];

              return (
                <div key={idx} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <button
                      type="button"
                      disabled={isRewriting}
                      onClick={() => handleRewriteBullet(idx, item.originalSnippet || item.detail)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <Wand2 className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                      {isRewriting ? 'Rewriting...' : 'Rewrite with AI'}
                    </button>
                  </div>

                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.detail}</p>

                  {item.originalSnippet && (
                    <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600">
                      Original: &ldquo;{item.originalSnippet}&rdquo;
                    </p>
                  )}

                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">Recommended fix: </span>
                    {item.fixRecommendation}
                  </p>

                  {rewriteErr && (
                    <p className="mt-2 text-xs text-red-600">{rewriteErr}</p>
                  )}

                  {rewrites && rewrites.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                      <p className="text-xs font-semibold text-blue-700">
                        Suggested Rewrites
                      </p>
                      {rewrites.map((opt, rIdx) => {
                        const copyId = `${idx}-${rIdx}`;
                        const isCopied = copiedKey === copyId;
                        return (
                          <div
                            key={rIdx}
                            className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-700">
                                {opt.versionLabel}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(copyId, opt.bulletText)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                    Copy
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-900">
                              {opt.bulletText}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-500">{opt.rationale}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
