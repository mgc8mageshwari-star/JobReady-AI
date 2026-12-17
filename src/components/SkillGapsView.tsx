import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, ArrowRight, Info } from 'lucide-react';
import { ResumeAnalysisResult } from '../types';

interface SkillGapsViewProps {
  analysis: ResumeAnalysisResult;
  onJumpToCoursesForSkill: (skillName: string) => void;
}

type PriorityFilter = 'All' | 'Critical' | 'High' | 'Moderate';

export const SkillGapsView: React.FC<SkillGapsViewProps> = ({
  analysis,
  onJumpToCoursesForSkill,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');

  const filteredGaps =
    priorityFilter === 'All'
      ? analysis.skillGapAnalysis
      : analysis.skillGapAnalysis.filter((g) => g.priority === priorityFilter);

  const renderPriorityLabel = (priority: 'Critical' | 'High' | 'Moderate') => {
    if (priority === 'Critical') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Critical Gap
        </span>
      );
    }
    if (priority === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          High Priority
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
        Moderate Priority
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h1 className="font-display text-lg font-semibold text-slate-900">
            Skill Gap Analysis
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Targeted capabilities to build for your target role, paired with practical portfolio exercises
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter skill gaps by priority"
          className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {(['All', 'Critical', 'High', 'Moderate'] as PriorityFilter[]).map((level) => (
            <button
              key={level}
              type="button"
              role="tab"
              aria-selected={priorityFilter === level}
              onClick={() => setPriorityFilter(level)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                priorityFilter === level
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </section>

      {filteredGaps.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No skill gaps match the selected priority filter.
        </div>
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {filteredGaps.map((gap) => (
            <article key={gap.skillName} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      {gap.skillName}
                    </h2>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    {renderPriorityLabel(gap.priority)}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Current: <span className="font-medium text-slate-700">{gap.currentLevel}</span>
                    <span aria-hidden="true"> → </span>
                    Target: <span className="font-medium text-slate-900">{gap.targetLevel}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToCoursesForSkill(gap.skillName)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  Find matching courses
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {gap.gapReason}
              </p>

              <p className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                <span className="font-semibold text-slate-900">Suggested practice project: </span>
                {gap.practiceProject}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
