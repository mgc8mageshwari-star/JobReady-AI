import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { ResumeAnalysisResult } from '../types';
import { AtsScoreGauge } from './AtsScoreGauge';

interface AtsMatchViewProps {
  analysis: ResumeAnalysisResult;
  targetRole: string;
}

export const AtsMatchView: React.FC<AtsMatchViewProps> = ({ analysis, targetRole }) => {
  const { atsEvaluation } = analysis;

  const breakdownItems = [
    {
      label: 'Keyword Match',
      score: atsEvaluation.breakdown.keywordMatch,
      note: 'Overlap with required technical and domain terms',
    },
    {
      label: 'Impact & Metrics',
      score: atsEvaluation.breakdown.impactMetrics,
      note: 'Presence of measurable outcomes, %, and scale',
    },
    {
      label: 'Formatting & Structure',
      score: atsEvaluation.breakdown.formattingStructure,
      note: 'Clean headings, machine-readable layout, section order',
    },
    {
      label: 'Role Alignment',
      score: atsEvaluation.breakdown.roleAlignment,
      note: 'Seniority, scope, and responsibility fit',
    },
  ];

  const renderStatusBadge = (status: 'Pass' | 'Warning' | 'Fail') => {
    if (status === 'Pass') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Pass
        </span>
      );
    }
    if (status === 'Warning') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          Warning
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Needs Fix
      </span>
    );
  };

  const renderImportance = (importance: 'Critical' | 'High' | 'Medium') => {
    if (importance === 'Critical') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Critical
        </span>
      );
    }
    if (importance === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          High
        </span>
      );
    }
    return (
      <span className="text-xs font-medium text-slate-600">Medium</span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Top Score & Sub-scores */}
      <section className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-6 lg:grid-cols-12 items-center">
        <div className="flex flex-col items-center justify-center lg:col-span-4 lg:border-r lg:border-slate-100 lg:pr-6">
          <AtsScoreGauge
            score={atsEvaluation.overallScore}
            verdict={atsEvaluation.verdict}
          />
          <p className="mt-2 text-center text-xs text-slate-500">
            Target benchmark: {targetRole || analysis.careerGuidance.suggestedRoles[0]?.roleTitle || 'General Role Fit'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
          {breakdownItems.map((item) => (
            <div key={item.label} className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {item.score}/100
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${
                    item.score >= 75
                      ? 'bg-emerald-600'
                      : item.score >= 50
                        ? 'bg-amber-500'
                        : 'bg-red-600'
                  }`}
                  style={{ width: `${Math.max(4, Math.min(100, item.score))}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Matched vs Missing Keywords */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Matched Keywords
            </h2>
            <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
              {atsEvaluation.matchedKeywords.length} found
            </span>
          </div>

          {atsEvaluation.matchedKeywords.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No strong keyword matches detected yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {atsEvaluation.matchedKeywords.map((kw) => (
                <li
                  key={kw}
                  className="flex items-center justify-between py-2.5 text-sm text-slate-800"
                >
                  <span className="font-medium">{kw}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Present
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Missing High-Impact Keywords
            </h2>
            <span className="font-mono text-xs font-semibold text-red-700 tabular-nums">
              {atsEvaluation.missingKeywords.length} missing
            </span>
          </div>

          {atsEvaluation.missingKeywords.length === 0 ? (
            <p className="mt-4 text-sm text-emerald-700">
              Your resume already covers the core keywords for this target role.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Keyword / Term</th>
                    <th className="py-2.5 px-4">Priority</th>
                    <th className="py-2.5 pl-4">Suggested Placement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {atsEvaluation.missingKeywords.map((item) => (
                    <tr key={item.keyword} className="hover:bg-slate-50/80">
                      <td className="py-3 pr-4 font-medium text-slate-900">{item.keyword}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {renderImportance(item.importance)}
                      </td>
                      <td className="py-3 pl-4 text-xs text-slate-600">{item.suggestedSection}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* ATS Formatting & Parseability Checks */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 border-b border-slate-100 pb-4">
          ATS Readability & Formatting Audit
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Audit Check</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 pl-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {atsEvaluation.formattingChecks.map((chk) => (
                <tr key={chk.check} className="hover:bg-slate-50/80">
                  <td className="py-3 pr-4 font-medium text-slate-900">{chk.check}</td>
                  <td className="py-3 px-4 whitespace-nowrap">{renderStatusBadge(chk.status)}</td>
                  <td className="py-3 pl-4 text-xs leading-relaxed text-slate-600">{chk.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
