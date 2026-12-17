import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Bookmark,
  Clock,
  Search,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CourseProgressMap, ResumeAnalysisResult } from '../types';

interface CoursesViewProps {
  analysis: ResumeAnalysisResult;
  courseProgress: CourseProgressMap;
  onUpdateCourseProgress: (
    courseId: string,
    status: 'saved' | 'in_progress' | 'completed' | null
  ) => void;
  initialSearchQuery?: string;
}

type LevelFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';
type PlanFilter = 'All' | 'My Plan' | 'Completed';

export const CoursesView: React.FC<CoursesViewProps> = ({
  analysis,
  courseProgress,
  onUpdateCourseProgress,
  initialSearchQuery = '',
}) => {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('All');
  const [planFilter, setPlanFilter] = useState<PlanFilter>('All');
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [expandedCourseIds, setExpandedCourseIds] = useState<Record<string, boolean>>({});

  const filteredCourses = useMemo(() => {
    return analysis.courseRecommendations.filter((course) => {
      if (levelFilter !== 'All' && course.level !== levelFilter) {
        return false;
      }
      const status = courseProgress[course.id];
      if (planFilter === 'My Plan' && status !== 'saved' && status !== 'in_progress') {
        return false;
      }
      if (planFilter === 'Completed' && status !== 'completed') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const haystack = [
          course.title,
          course.provider,
          course.instructorOrOrg,
          course.rationale,
          ...course.addressesSkills,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [analysis.courseRecommendations, levelFilter, planFilter, searchQuery, courseProgress]);

  const savedCount = analysis.courseRecommendations.filter(
    (c) => courseProgress[c.id] === 'saved' || courseProgress[c.id] === 'in_progress'
  ).length;
  const completedCount = analysis.courseRecommendations.filter(
    (c) => courseProgress[c.id] === 'completed'
  ).length;

  const toggleSyllabus = (id: string) => {
    setExpandedCourseIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-8">
      {/* Header & Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-lg font-semibold text-slate-900">
              Recommended Courses & Learning Path
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Curated courses mapped to your skill gaps ·{' '}
              <span className="font-mono text-slate-700 tabular-nums">{savedCount}</span> in plan ·{' '}
              <span className="font-mono text-emerald-700 tabular-nums">{completedCount}</span> completed
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by skill or provider..."
              aria-label="Filter courses by skill or provider"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div
            role="tablist"
            aria-label="Filter courses by difficulty level"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as LevelFilter[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={levelFilter === lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  levelFilter === lvl
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="Filter courses by enrollment status"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(['All', 'My Plan', 'Completed'] as PlanFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={planFilter === tab}
                onClick={() => setPlanFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  planFilter === tab
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Course Recommendations List */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            No courses match your active filter criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setLevelFilter('All');
              setPlanFilter('All');
              setSearchQuery('');
            }}
            className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredCourses.map((course) => {
            const status = courseProgress[course.id];
            const isExpanded = Boolean(expandedCourseIds[course.id]);

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display text-base font-semibold text-slate-900">
                        {course.title}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        {course.provider}
                        <span aria-hidden="true"> · </span>
                        {course.instructorOrOrg}
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{course.durationLabel}</span>
                      </p>
                    </div>
                  </div>

                  <p className="mt-2 text-xs font-medium text-slate-600">
                    {course.level}
                    <span aria-hidden="true"> · </span>
                    {course.courseType}
                    <span aria-hidden="true"> · </span>
                    Addresses: <span className="text-slate-900">{course.addressesSkills.join(', ')}</span>
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {course.rationale}
                  </p>

                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => toggleSyllabus(course.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          Hide key topics
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          View key topics ({course.syllabusHighlights.length})
                        </>
                      )}
                    </button>

                    {isExpanded && (
                      <ul className="mt-2.5 space-y-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                        {course.syllabusHighlights.map((topic, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-mono text-slate-400 tabular-nums">
                              0{i + 1}.
                            </span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCourseProgress(
                          course.id,
                          status === 'saved' ? null : 'saved'
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        status === 'saved'
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      {status === 'saved' ? 'In Plan' : 'Add to Plan'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateCourseProgress(
                          course.id,
                          status === 'in_progress' ? null : 'in_progress'
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        status === 'in_progress'
                          ? 'border-amber-600 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      In Progress
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCourseProgress(
                        course.id,
                        status === 'completed' ? null : 'completed'
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      status === 'completed'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {status === 'completed' ? 'Completed' : 'Mark Done'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Structured Multi-Week Study Plan */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Recommended Study Schedule
            </h2>
          </div>
          <p className="font-mono text-xs text-slate-600 tabular-nums">
            {analysis.studyPlan.totalWeeks} weeks · {analysis.studyPlan.weeklyHours} hrs/week
          </p>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {analysis.studyPlan.milestones.map((ms) => (
            <div
              key={ms.weekRange}
              className="grid grid-cols-1 gap-2 py-4 first:pt-1 last:pb-1 md:grid-cols-12 md:gap-6"
            >
              <div className="md:col-span-2">
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {ms.weekRange}
                </span>
              </div>
              <div className="md:col-span-5">
                <p className="text-sm font-semibold text-slate-900">{ms.focus}</p>
              </div>
              <div className="md:col-span-5">
                <p className="inline-flex items-start gap-1.5 text-xs leading-relaxed text-slate-600">
                  <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>Deliverable: {ms.deliverable}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
