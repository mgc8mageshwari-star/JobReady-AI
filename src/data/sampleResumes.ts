export interface SampleResumePreset {
  id: string;
  label: string;
  roleSummary: string;
  targetJobTitle: string;
  resumeText: string;
  jobDescription: string;
}

export const SAMPLE_PRESETS: SampleResumePreset[] = [
  {
    id: 'frontend-to-staff',
    label: 'Frontend Engineer -> Senior Full-Stack',
    roleSummary: '3.5 yrs React & TypeScript targeting Senior Product Engineer',
    targetJobTitle: 'Senior Full-Stack Product Engineer',
    resumeText: `MAYA LIN
San Francisco, CA · maya.lin@example.com · github.com/mayalin

SUMMARY
Frontend Engineer with 3.5 years of experience building responsive web applications with React, TypeScript, and CSS. Passionate about clean interfaces and fast load times.

EXPERIENCE
Frontend Software Engineer — Northstar Commerce (2023 – Present)
• Built product catalog, cart drawer, and checkout views using React 18, TypeScript, and Tailwind CSS.
• Worked with backend engineers to connect REST endpoints and fix UI bugs reported by QA.
• Improved page speed by optimizing images and reducing bundle size.
• Mentored two junior frontend interns during summer cohort.

Junior Web Developer — Brightleaf Digital (2021 – 2023)
• Created marketing landing pages and client dashboards using JavaScript, HTML, CSS, and React.
• Built reusable form components and integrated Stripe checkout on client storefronts.
• Participated in daily standups and sprint planning with product managers.

EDUCATION
B.S. in Computer Science — University of California, Davis (2021)

SKILLS
React, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Git, REST APIs, Figma, Jest`,
    jobDescription: `Senior Full-Stack Product Engineer
We are seeking a Senior Full-Stack Product Engineer to lead end-to-end product architecture across our customer platform.
Requirements:
- 4+ years of production experience with TypeScript, React, and Node.js / PostgreSQL.
- Proven track record owning system design, API contracts, and observability (OpenTelemetry, Datadog).
- Experience with Next.js App Router, GraphQL or tRPC, Redis caching, and CI/CD pipelines (GitHub Actions, Docker).
- Demonstrated measurable business impact (conversion lift, p95 latency reduction, test coverage).
- Experience mentoring engineers and partnering closely with product & design leadership.`,
  },
  {
    id: 'analyst-to-ml',
    label: 'Data Analyst -> Machine Learning Engineer',
    roleSummary: '3 yrs SQL & BI Dashboards targeting Applied ML Engineer',
    targetJobTitle: 'Applied Machine Learning Engineer',
    resumeText: `DAVID OKAFOR
Austin, TX · david.okafor@example.com · linkedin.com/in/davidokafor

SUMMARY
Detail-oriented Data Analyst with 3 years of experience turning business datasets into executive dashboards and predictive reports using SQL, Python, and Tableau.

EXPERIENCE
Senior Data Analyst — LedgerFlow Financial (2023 – Present)
• Wrote SQL queries across Snowflake tables to track customer churn and monthly recurring revenue.
• Built automated Tableau dashboards used weekly by finance and operations teams.
• Created a logistic regression churn prototype in scikit-learn that flagged high-risk accounts.

Data Analyst — MetroHealth Clinics (2021 – 2023)
• Cleaned patient scheduling data in Python (pandas, numpy) and identified appointment no-show trends.
• Managed weekly Excel and Power BI reports for regional clinic directors.
• Collaborated with engineering to validate ETL data pipelines.

EDUCATION
B.S. in Statistics — University of Texas at Austin (2021)

SKILLS
SQL, Python, pandas, scikit-learn, Tableau, Power BI, Snowflake, Excel, Statistics, A/B Testing`,
    jobDescription: `Applied Machine Learning Engineer
Join our Core Intelligence group to build, deploy, and monitor production ML models.
Requirements:
- Strong software engineering skills in Python, PyTorch, and FastAPI.
- Hands-on experience deploying models to cloud infrastructure (AWS SageMaker, Kubernetes, Docker).
- Familiarity with MLflow or Weights & Biases experiment tracking, feature stores, and vector databases.
- Experience with LLM fine-tuning, RAG architectures, or deep learning pipelines.
- CI/CD for ML (MLOps), automated model drift monitoring, and distributed data processing (Spark).`,
  },
  {
    id: 'marketing-to-pm',
    label: 'Growth Marketer -> Product Manager',
    roleSummary: '4 yrs Lifecycle & Analytics targeting Product Manager',
    targetJobTitle: 'Product Manager, Growth & Activation',
    resumeText: `ELENA ROSTOVA
New York, NY · elena.rostova@example.com

SUMMARY
Growth Marketing Lead with 4 years of experience running acquisition experiments, onboarding campaigns, and funnel analytics for B2B SaaS products.

EXPERIENCE
Growth Marketing Manager — HarborCloud SaaS (2023 – Present)
• Managed email lifecycle campaigns and landing page A/B tests that increased trial signups by 24%.
• Analyzed user onboarding drop-off in Mixpanel and Amplitude to recommend UX changes.
• Coordinated closely with product designers and engineers to launch referral landing pages.

Digital Marketing Specialist — PeakMetrics (2021 – 2023)
• Ran paid search and LinkedIn campaigns with a $40k monthly budget, lowering CAC by 18%.
• Conducted 15+ customer interviews to refine messaging and positioning for mid-market buyers.
• Maintained HubSpot CRM workflows and quarterly pipeline attribution reports.

EDUCATION
B.A. in Economics — New York University (2020)

SKILLS
Growth Strategy, A/B Testing, Mixpanel, Amplitude, HubSpot, SQL (Basic), User Interviews, Google Analytics, Copywriting`,
    jobDescription: `Product Manager, Growth & Activation
We are looking for a Product Manager to own user onboarding, activation, and self-serve monetization.
Requirements:
- Experience writing PRDs, defining product roadmaps, and prioritizing engineering backlogs in Jira or Linear.
- Deep fluency in product analytics, funnel experimentation, and SQL cohort analysis.
- Track record collaborating directly with engineering and UX teams through full SDLC sprints.
- Experience with pricing/packaging experiments, product-led growth (PLG) loops, and retention metrics.
- Strong technical literacy around APIs, instrumentation schemas, and release management.`,
  },
];
