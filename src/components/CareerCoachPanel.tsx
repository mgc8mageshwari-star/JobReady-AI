import React, { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { CareerChatMessage, ResumeAnalysisResult } from '../types';
import { parseJsonResponse } from '../utils/apiClient';

interface CareerCoachPanelProps {
  analysis: ResumeAnalysisResult;
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_QUESTIONS = [
  'How should I sequence these courses to be job-ready fastest?',
  'What interview questions should I prepare for my top recommended role?',
  'Which 2 resume edits will lift my ATS score most?',
];

export const CareerCoachPanel: React.FC<CareerCoachPanelProps> = ({
  analysis,
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<CareerChatMessage[]>([
    {
      role: 'assistant',
      text: `I have reviewed ${analysis.candidateProfile.name}'s profile (ATS Score: ${analysis.atsEvaluation.overallScore}/100). Ask me about resume positioning, interview prep, or sequencing your course roadmap.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const nextMessages: CareerChatMessage[] = [
      ...messages,
      { role: 'user', text: trimmed },
    ];
    setMessages(nextMessages);
    setInput('');
    setIsSending(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/career-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisContext: {
            candidateProfile: analysis.candidateProfile,
            atsEvaluation: analysis.atsEvaluation,
            careerGuidance: analysis.careerGuidance,
            skillGapAnalysis: analysis.skillGapAnalysis,
            courseRecommendations: analysis.courseRecommendations,
          },
          messages: nextMessages,
        }),
      });
      const data = await parseJsonResponse<{ reply: string }>(
        res,
        'Could not reach Career Advisor.'
      );
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <aside
      aria-label="Career Guidance Advisor"
      className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Career & Learning Advisor
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Career Advisor"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'ml-8 bg-slate-900 text-white'
                : 'mr-4 border border-slate-200 bg-slate-50 text-slate-800 whitespace-pre-line'
            }`}
          >
            {msg.text}
          </div>
        ))}

        {isSending && (
          <div className="mr-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
            Drafting tailored guidance...
          </div>
        )}

        {errorMsg && (
          <p className="text-xs text-red-600">{errorMsg}</p>
        )}
      </div>

      <div className="border-t border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isSending}
              onClick={() => void sendMessage(q)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about roles, skills, or courses..."
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Send message"
            className="inline-flex items-center justify-center rounded-lg bg-blue-700 p-2.5 text-white transition-colors hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </aside>
  );
};
