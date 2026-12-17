import React from 'react';
import { Compass, ArrowRight, RefreshCw } from 'lucide-react';
import { ResumeAnalysisResult } from '../types';

interface CareerPathsViewProps {
  analysis: ResumeAnalysisResult;
  onRetargetRole: (roleTitle: string) => void;
  isAnalyzing: boolean;
}

export const CareerPathsView: React.FC<CareerPathsViewProps> = ({
  analysis,
  onRetargetRole,
  isAnalyzing,
}) => {
  const { careerGuidance } = analysis;

  return (
    <div className="space-y-8">
      {/* Strategic Direction */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Compass className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <h1 className="font-display text-lg font-semibold text-slate-900">
            Strategic Career Direction
          </h1>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold text-slate-500">
              Primary Recommendation
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {careerGuidance.primaryRecommendation}
            </p>
          </div>
          <div>
            <h2 className="text-xs font-semibold text-slate-500">
              12–24 Month Trajectory
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {careerGuidance.trajectoryNote}
            </p>
          </div>
        </div>
      </section>

      {/* Recommended Roles */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Recommended Job Roles
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ranked by current readiness based on your verified skills, project scope, and qualifications
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {careerGuidance.suggestedRoles.map((role) => (
            <article
              key={role.roleTitle}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {role.roleTitle}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {role.seniority}
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono text-slate-700 tabular-nums">
                        {role.compensationRange}
                      </span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-xl font-semibold text-blue-700 tabular-nums">
                      {role.matchPercentage}%
                    </span>
                    <p className="text-[11px] font-medium text-slate-500">Readiness</p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  {role.whyItFits}
                </p>

                <div className="mt-4 border-t border-slate-100 pt-4 space-y-2.5 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">Bridging skills needed: </span>
                    <span className="text-slate-600">
                      {role.keyBridgingSkills.join(' · ')}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900">Immediate next step: </span>
                    <span className="text-slate-600">{role.immediateNextStep}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => onRetargetRole(role.roleTitle)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 disabled:opacity-50 whitespace-nowrap"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Re-analyzing...
                    </>
                  ) : (
                    <>
                      Tailor ATS & course plan for this role
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
