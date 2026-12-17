import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-3.5-flash-lite';
const REQUEST_TIMEOUT_MS = 40000;

export interface ApiRequestLike extends IncomingMessage {
  body?: unknown;
}

export interface ApiResponseLike extends ServerResponse {
  status?: (code: number) => ApiResponseLike;
  json?: (payload: unknown) => void;
}

function sendJson(res: ApiResponseLike, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const statusRes = res.status(statusCode);
    if (typeof statusRes.json === 'function') {
      statusRes.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody<T>(req: ApiRequestLike): Promise<T> {
  if (req.body && typeof req.body === 'object') {
    return req.body as T;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as T;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    return {} as T;
  }
  return JSON.parse(raw) as T;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' }, timeout: REQUEST_TIMEOUT_MS },
  });
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('AI request timed out. Please try again.')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 500,
      message: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets (or Vercel Environment Variables).',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key is invalid or lacks permission. Please verify GEMINI_API_KEY.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: rawMessage || 'Failed to complete AI analysis.',
  };
}

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    candidateProfile: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Candidate full name or "Candidate" if omitted.' },
        currentTitle: { type: 'string', description: 'Most recent or primary role title.' },
        experienceYears: { type: 'string', description: 'Estimated total experience, e.g. "4+ years".' },
        educationSummary: { type: 'string', description: 'Highest degree or certification summary.' },
        summary: { type: 'string', description: 'Concise 2-3 sentence executive summary of the candidate profile.' },
      },
      required: ['name', 'currentTitle', 'experienceYears', 'educationSummary', 'summary'],
    },
    atsEvaluation: {
      type: 'object',
      properties: {
        overallScore: { type: 'integer', description: 'ATS match score from 0 to 100.' },
        verdict: {
          type: 'string',
          enum: ['Strong Match', 'Competitive', 'Needs Tailoring', 'Low Match'],
        },
        breakdown: {
          type: 'object',
          properties: {
            keywordMatch: { type: 'integer', description: '0-100 score for keyword alignment.' },
            impactMetrics: { type: 'integer', description: '0-100 score for quantified achievements.' },
            formattingStructure: { type: 'integer', description: '0-100 score for ATS readability and structure.' },
            roleAlignment: { type: 'integer', description: '0-100 score for overall role and seniority fit.' },
          },
          required: ['keywordMatch', 'impactMetrics', 'formattingStructure', 'roleAlignment'],
        },
        matchedKeywords: {
          type: 'array',
          items: { type: 'string' },
          description: 'Important role/industry keywords found in the resume.',
        },
        missingKeywords: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              keyword: { type: 'string' },
              importance: { type: 'string', enum: ['Critical', 'High', 'Medium'] },
              suggestedSection: { type: 'string', description: 'Where to add this keyword, e.g. Experience or Skills.' },
            },
            required: ['keyword', 'importance', 'suggestedSection'],
          },
        },
        formattingChecks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              check: { type: 'string' },
              status: { type: 'string', enum: ['Pass', 'Warning', 'Fail'] },
              note: { type: 'string' },
            },
            required: ['check', 'status', 'note'],
          },
        },
      },
      required: ['overallScore', 'verdict', 'breakdown', 'matchedKeywords', 'missingKeywords', 'formattingChecks'],
    },
    skillsInventory: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          category: {
            type: 'string',
            enum: ['Technical', 'Tools & Platforms', 'Domain', 'Leadership & Soft'],
          },
          proficiency: {
            type: 'string',
            enum: ['Expert', 'Proficient', 'Foundational'],
          },
        },
        required: ['name', 'category', 'proficiency'],
      },
    },
    resumeCritique: {
      type: 'object',
      properties: {
        strengths: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              detail: { type: 'string' },
              impact: { type: 'string' },
            },
            required: ['title', 'detail', 'impact'],
          },
        },
        weaknesses: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              detail: { type: 'string' },
              originalSnippet: { type: 'string', description: 'Excerpt or section from the resume that needs improvement.' },
              fixRecommendation: { type: 'string', description: 'Specific actionable rewrite instruction.' },
            },
            required: ['title', 'detail', 'originalSnippet', 'fixRecommendation'],
          },
        },
      },
      required: ['strengths', 'weaknesses'],
    },
    careerGuidance: {
      type: 'object',
      properties: {
        primaryRecommendation: { type: 'string', description: 'Best strategic career move right now.' },
        trajectoryNote: { type: 'string', description: '12-24 month career progression outlook.' },
        suggestedRoles: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              roleTitle: { type: 'string' },
              matchPercentage: { type: 'integer', description: 'Readiness match 0-100.' },
              seniority: { type: 'string' },
              compensationRange: { type: 'string', description: 'Typical market range, e.g. "$115k - $145k".' },
              whyItFits: { type: 'string' },
              keyBridgingSkills: { type: 'array', items: { type: 'string' } },
              immediateNextStep: { type: 'string' },
            },
            required: [
              'roleTitle',
              'matchPercentage',
              'seniority',
              'compensationRange',
              'whyItFits',
              'keyBridgingSkills',
              'immediateNextStep',
            ],
          },
        },
      },
      required: ['primaryRecommendation', 'trajectoryNote', 'suggestedRoles'],
    },
    skillGapAnalysis: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          skillName: { type: 'string' },
          priority: { type: 'string', enum: ['Critical', 'High', 'Moderate'] },
          currentLevel: { type: 'string' },
          targetLevel: { type: 'string' },
          gapReason: { type: 'string' },
          practiceProject: { type: 'string', description: 'Concrete portfolio project or exercise to close this gap.' },
        },
        required: ['skillName', 'priority', 'currentLevel', 'targetLevel', 'gapReason', 'practiceProject'],
      },
    },
    courseRecommendations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Unique slug ID such as course-1.' },
          title: { type: 'string', description: 'Realistic, high-value course or certification title.' },
          provider: { type: 'string', description: 'Platform such as Coursera, edX, DeepLearning.AI, Udemy, AWS Training, Google Cloud Skills Boost, MIT OpenCourseWare.' },
          instructorOrOrg: { type: 'string' },
          durationHours: { type: 'integer' },
          durationLabel: { type: 'string', description: 'e.g. "18 hours · 4 weeks"' },
          level: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] },
          addressesSkills: { type: 'array', items: { type: 'string' } },
          rationale: { type: 'string' },
          syllabusHighlights: { type: 'array', items: { type: 'string' } },
          courseType: {
            type: 'string',
            enum: ['Specialization', 'Hands-on Project', 'Certification Prep', 'Deep Dive'],
          },
        },
        required: [
          'id',
          'title',
          'provider',
          'instructorOrOrg',
          'durationHours',
          'durationLabel',
          'level',
          'addressesSkills',
          'rationale',
          'syllabusHighlights',
          'courseType',
        ],
      },
    },
    studyPlan: {
      type: 'object',
      properties: {
        totalWeeks: { type: 'integer' },
        weeklyHours: { type: 'integer' },
        milestones: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              weekRange: { type: 'string', description: 'e.g. "Weeks 1-2"' },
              focus: { type: 'string' },
              deliverable: { type: 'string' },
            },
            required: ['weekRange', 'focus', 'deliverable'],
          },
        },
      },
      required: ['totalWeeks', 'weeklyHours', 'milestones'],
    },
  },
  required: [
    'candidateProfile',
    'atsEvaluation',
    'skillsInventory',
    'resumeCritique',
    'careerGuidance',
    'skillGapAnalysis',
    'courseRecommendations',
    'studyPlan',
  ],
};

const BULLET_SCHEMA = {
  type: 'object',
  properties: {
    improvedBullets: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          versionLabel: { type: 'string', description: 'e.g. "Metrics-Focused", "ATS Keyword-Rich", "Leadership Framing"' },
          bulletText: { type: 'string' },
          rationale: { type: 'string' },
        },
        required: ['versionLabel', 'bulletText', 'rationale'],
      },
    },
  },
  required: ['improvedBullets'],
};

export async function handleAnalyze(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  if (req.method && req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const { resumeText, fileData, jobTitle, jobDescription } = await readJsonBody<{
      resumeText?: string;
      fileData?: { mimeType: string; base64: string; fileName: string };
      jobTitle?: string;
      jobDescription?: string;
    }>(req);

    const hasText = typeof resumeText === 'string' && resumeText.trim().length > 20;
    const hasFile = Boolean(fileData && fileData.base64 && fileData.mimeType);

    if (!hasText && !hasFile) {
      sendJson(res, 400, { error: 'Please provide resume text or upload a resume document.' });
      return;
    }

    const ai = getGeminiClient();

    const targetSection = [
      jobTitle?.trim() ? `Target Role Title: ${jobTitle.trim()}` : '',
      jobDescription?.trim()
        ? `Target Job Description:\n${jobDescription.trim()}`
        : 'No specific job description was provided. Evaluate the resume against industry-standard ATS benchmarks for the target role (or the candidate’s strongest apparent target role).',
    ]
      .filter(Boolean)
      .join('\n\n');

    const promptText = `Analyze the candidate's resume thoroughly against the target role / job description below.
Provide an honest, evidence-based, and highly actionable evaluation covering:
1. Candidate Profile & Skills Inventory (categorized clearly).
2. ATS Evaluation (strict, realistic 0-100 score; breakdown scores; exact matched keywords; prioritized missing keywords with suggested resume sections; and ATS formatting/structure checks).
3. Resume Critique (3-5 concrete strengths and 3-5 specific weaknesses with exact excerpts or section references and actionable fixes).
4. Career Guidance (strategic recommendation, trajectory outlook, and 4 suitable job roles ranked by readiness match %, with compensation context and bridging skills).
5. Skill Gap Analysis (4-6 prioritized skill gaps with current vs target proficiency and a concrete hands-on practice project for each).
6. Course Recommendations (5-7 well-matched, real-world courses/certifications from reputable providers like Coursera, DeepLearning.AI, Google Cloud, AWS, edX, MIT OCW, Udemy, Frontend Masters, etc., directly mapped to the skill gaps, plus a structured multi-week study plan).

${targetSection}

${hasText ? `Candidate Resume Text:\n${resumeText!.trim()}` : 'The candidate resume is attached as a document. Read every section carefully.'}`;

    const inputContent = hasFile
      ? [
          {
            type: 'document' as const,
            mime_type: fileData!.mimeType,
            data: fileData!.base64,
          },
          {
            type: 'text' as const,
            text: promptText,
          },
        ]
      : promptText;

    const interaction = await withTimeout(
      ai.interactions.create({
        model: MODEL_NAME,
        input: inputContent,
        system_instruction:
          'You are an expert executive recruiter, ATS optimization specialist, and technical career advisor. Be rigorous, accurate, grounded strictly in the provided resume and job description, and provide practical, non-generic guidance. Never fabricate experience the candidate does not have.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_SCHEMA,
        },
      }),
      REQUEST_TIMEOUT_MS
    );

    const output = interaction.output_text?.trim();
    if (!output) {
      throw new Error('Model returned an empty response.');
    }

    const parsed = JSON.parse(output);
    sendJson(res, 200, { analysis: parsed });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    sendJson(res, status, { error: message });
  }
}

export async function handleRewriteBullet(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  if (req.method && req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const { originalText, targetRole, missingKeywords } = await readJsonBody<{
      originalText?: string;
      targetRole?: string;
      missingKeywords?: string[];
    }>(req);

    if (!originalText || originalText.trim().length < 5) {
      sendJson(res, 400, { error: 'Provide a resume bullet or snippet to rewrite.' });
      return;
    }

    const ai = getGeminiClient();
    const keywordsText =
      Array.isArray(missingKeywords) && missingKeywords.length > 0
        ? `Relevant keywords to weave in naturally if truthful: ${missingKeywords.slice(0, 8).join(', ')}`
        : '';

    const prompt = `Rewrite the following resume bullet or weak section into 3 distinct, high-impact, ATS-ready versions tailored for ${targetRole || 'the target role'}.
Keep all claims realistic (use bracketed placeholders like [X%] or [$Y] wherever the candidate should plug in their real metric rather than inventing numbers).

Original text / issue:
"${originalText.trim()}"

${keywordsText}`;

    const interaction = await withTimeout(
      ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction:
          'You are an expert resume writer specializing in concise, action-verb-led, quantified resume bullet points.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: BULLET_SCHEMA,
        },
      }),
      REQUEST_TIMEOUT_MS
    );

    const output = interaction.output_text?.trim();
    if (!output) {
      throw new Error('Model returned an empty response.');
    }

    sendJson(res, 200, JSON.parse(output));
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    sendJson(res, status, { error: message });
  }
}

export async function handleCareerChat(req: ApiRequestLike, res: ApiResponseLike): Promise<void> {
  if (req.method && req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const { analysisContext, messages } = await readJsonBody<{
      analysisContext?: Record<string, unknown>;
      messages?: Array<{ role: 'user' | 'assistant'; text: string }>;
    }>(req);

    if (!Array.isArray(messages) || messages.length === 0) {
      sendJson(res, 400, { error: 'Messages array is required.' });
      return;
    }

    const ai = getGeminiClient();
    const contextSummary = analysisContext ? JSON.stringify(analysisContext).slice(0, 12000) : '{}';

    const transcript = messages
      .map((m) => `${m.role === 'user' ? 'Candidate' : 'Advisor'}: ${m.text}`)
      .join('\n\n');

    const interaction = await withTimeout(
      ai.interactions.create({
        model: MODEL_NAME,
        input: `Resume & Career Analysis Context:\n${contextSummary}\n\nConversation:\n${transcript}\n\nRespond to the Candidate's latest message concisely and practically.`,
        system_instruction:
          'You are a candid, supportive career coach and curriculum advisor. Give concrete, structured, concise advice (short paragraphs or crisp bullet points) tailored specifically to the candidate analysis context.',
        store: false,
      }),
      REQUEST_TIMEOUT_MS
    );

    const reply = interaction.output_text?.trim();
    if (!reply) {
      throw new Error('Model returned an empty response.');
    }

    sendJson(res, 200, { reply });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    sendJson(res, status, { error: message });
  }
}
