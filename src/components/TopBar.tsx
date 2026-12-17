import React from 'react';
import { Plus } from 'lucide-react';

export type WorkspaceTab = 'overview' | 'ats' | 'career' | 'gaps' | 'courses';

interface TopBarProps {
  hasAnalysis: boolean;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onNewAnalysis: () => void;
  onLoadSample: () => void;
}

const WORKSPACE_TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'ats', label: 'ATS Match' },
  { id: 'career', label: 'Career Paths' },
  { id: 'gaps', label: 'Skill Gaps' },
  { id: 'courses', label: 'Courses' },
];

export const TopBar: React.FC<TopBarProps> = ({
  hasAnalysis,
  activeTab,
  onSelectTab,
  onNewAnalysis,
  onLoadSample,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-6 py-3.5">
        <button
          type="button"
          onClick={onNewAnalysis}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
        >
          JobReady AI
        </button>

        <nav
          aria-label="Primary Workspace Sections"
          className="hidden md:flex items-center gap-7"
        >
          {WORKSPACE_TABS.map((tab) => {
            const isActive = hasAnalysis && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={!hasAnalysis}
                onClick={() => onSelectTab(tab.id)}
                className={`relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
                  !hasAnalysis
                    ? 'text-slate-400 cursor-default'
                    : isActive
                      ? 'text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-blue-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          {hasAnalysis ? (
            <button
              type="button"
              onClick={onNewAnalysis}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Analysis
            </button>
          ) : (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Try Sample Resume
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
