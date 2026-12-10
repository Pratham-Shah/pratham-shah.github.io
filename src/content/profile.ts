// Single source of truth for every word on the site.
// Both the main page and /resume/ read from here.

export type FaceId = 'work' | 'projects' | 'stack' | 'about' | 'play' | 'contact'

export interface Metric {
  value: number
  /** Value shown before the counter animates to `value`, e.g. an AUC "from". */
  from?: number
  decimals?: number
  prefix?: string
  suffix?: string
  label: string
}

export interface Role {
  company: string
  title: string
  location: string
  start: string
  end: string
  summary: string
  metrics: Metric[]
  highlights: string[]
  tags: string[]
}

export interface Project {
  name: string
  summary: string
  detail: string
  tags: string[]
  /** Glyph drawn in the card art. */
  motif: 'cursors' | 'xray'
}

export interface SkillGroup {
  name: string
  items: string[]
}

export interface Education {
  school: string
  degree: string
  location: string
  start: string
  end: string
}

export const profile = {
  name: 'Pratham Shah',
  fullName: 'Pratham Pritesh Shah',
  role: 'Forward Deployed Engineer',
  company: 'InstaLILY AI',
  location: 'New York, NY',
  headline: 'I bring order to messy problems.',
  subline:
    'Forward Deployed Engineer at InstaLILY AI. Previously AI/ML at Chess.com. I turn tangled real-world constraints into AI systems people actually use.',
  email: 'ps4896@nyu.edu',
  links: {
    linkedin: 'https://www.linkedin.com/in/pratham-shah-',
    github: 'https://github.com/Pratham-Shah',
  },
  site: 'https://pratham-shah.github.io',

  roles: [
    {
      company: 'InstaLILY AI',
      title: 'Forward Deployed Engineer',
      location: 'New York, NY',
      start: 'Oct 2026',
      end: 'Present',
      summary:
        'Core engineer on an enterprise clinical scheduling platform replacing legacy software across a multi-state urgent-care network, and the technical point of contact for the people who use it.',
      metrics: [
        { value: 54, label: 'urgent-care clinics scheduled' },
        { value: 1035, suffix: '+', label: 'clinicians and staff' },
        { value: 0.886, from: 0.685, decimals: 3, prefix: 'AUC ', label: 'churn model, revived in one week' },
      ],
      highlights: [
        'Designed and built an end-to-end telehealth scheduling engine on Google OR-Tools CP-SAT, translating clinical staffing policy into optimization constraints, generation pipelines, APIs and an admin UI.',
        'Extended scheduling with optional and cover-only roles, contract clinicians, delegated preferences, audit trails and automated shift trades; designed "Find Cover", an automated call-out coverage system.',
        'Cut false churn labels from 71% to 20% through training-data and label redesign; alert gating nearly doubled precision (0.111 to 0.198) while keeping 92% recall, shipped behind staged rollout and rollback.',
        'Owned an enterprise Outlook integration from scoping to production: Microsoft Graph sync, idempotent delivery, mailbox isolation, and AI-drafted outreach with hallucination guardrails.',
        'Run discovery with practice managers, directors, sales reps and executives, then turn what they say into scoped, shipped features.',
      ],
      tags: ['OR-Tools CP-SAT', 'Python', 'FastAPI', 'Microsoft Graph', 'ML', 'Customer discovery'],
    },
    {
      company: 'Chess.com',
      title: 'AI/ML Engineer',
      location: 'Remote',
      start: 'Jun 2025',
      end: 'Aug 2026',
      summary:
        'Built the AI coaching layer for one of the largest gaming communities on the internet, and the evaluation discipline to trust it.',
      metrics: [
        { value: 1.5, decimals: 1, suffix: 'M+', label: 'users get weekly AI reports' },
        { value: 93, label: 'case LLM evaluation suite' },
        { value: 80, suffix: '%+', label: 'faster model experimentation' },
      ],
      highlights: [
        'Architected a production LangGraph multi-agent Chess Coach: a ReAct orchestrator, 15+ Pydantic-typed tools, conditional routing, conversational memory and grounded response synthesis.',
        'Built a 93-case LLM evaluation framework with deterministic grounding checks, multi-axis LLM-as-judge scoring, sampled online evals and end-to-end LangFuse tracing.',
        'Designed a deterministic ETL and LLM pipeline for weekly coaching reports for 1.5M+ users, with schema validation and grounded generation.',
        'Pushed human-like chess models beyond Maia through architecture experiments, dataset curation and fine-tuning; mixed precision (FP32/BF16) lifted experiment throughput 80%+.',
        'Re-architected avatar abuse detection from Perl into a Python/Azure service, taking high-severity moderation from 4 to 5 days to near-instant.',
      ],
      tags: ['LangGraph', 'LLM evals', 'PyTorch', 'LangFuse', 'Azure', 'Prometheus'],
    },
    {
      company: 'Cantor Fitzgerald',
      title: 'Software Engineer Intern',
      location: 'New York, NY',
      start: 'Jun 2024',
      end: 'Aug 2024',
      summary: 'Developer tooling, CI/CD and platform work on the kACE sales platform.',
      metrics: [
        { value: 20, suffix: '%', label: 'team efficiency from Jira automation' },
        { value: 50, suffix: '+', label: 'engineers onboarded to a Playwright POC' },
      ],
      highlights: [
        'Automated Jira workflows in Java; built Jenkins, Gradle and GitLab CI/CD infrastructure.',
        'Implemented Spring-based heap alerting and helped redesign the kACE sales platform, fixing XSS issues along the way.',
      ],
      tags: ['Java', 'Spring', 'Jenkins', 'Playwright'],
    },
    {
      company: 'AI for Scientific Research',
      title: 'Machine Learning Researcher',
      location: 'New York, NY',
      start: 'Feb 2024',
      end: 'May 2024',
      summary: 'Modeled air-temperature maps from NASA satellite data; presented at the AIMS Conference.',
      metrics: [],
      highlights: [
        'Compared ResNet, DenseNet, XGBoost and SVM: loss below 1.2 with ResNet and MSE below 2 with SVM.',
      ],
      tags: ['ResNet', 'XGBoost', 'Remote sensing'],
    },
    {
      company: 'New York University',
      title: 'Teaching Assistant',
      location: 'New York, NY',
      start: 'Sep 2023',
      end: 'May 2025',
      summary: 'Built the GenAI module for ML for Applications and mentored 70+ students.',
      metrics: [],
      highlights: [
        'Wrote LangChain and LangGraph labs; mentored students across ML, HCI and Business Analytics.',
      ],
      tags: ['Teaching', 'LangChain'],
    },
  ] satisfies Role[],

  projects: [
    {
      name: 'Collaborative Code Editor',
      summary: 'Google Docs, but for code, with a run button.',
      detail:
        'Real-time multi-user editing on CRDTs (Y.js) over WebSockets, with sandboxed, horizontally scalable code execution on AWS ECS, Lambda and Fargate.',
      tags: ['Y.js CRDT', 'WebSockets', 'AWS Fargate', 'Lambda'],
      motif: 'cursors',
    },
    {
      name: 'Multimodal Chest X-ray Classification',
      summary: 'Does the patient record help the model read the scan?',
      detail:
        'Benchmarked InceptionResNetV2, CNN-RNN and DAFT CNN architectures on 112,000+ chest X-rays to measure how non-visual patient features change multiclass classification.',
      tags: ['PyTorch', 'Medical imaging', 'Multimodal'],
      motif: 'xray',
    },
  ] satisfies Project[],

  skills: [
    { name: 'Languages', items: ['Python', 'TypeScript', 'C++', 'Java', 'JavaScript', 'SQL'] },
    {
      name: 'AI / ML',
      items: ['PyTorch', 'LangGraph', 'LangChain', 'LLM Agents', 'RAG', 'MCP', 'Fine-tuning', 'LLM Evaluation', 'scikit-learn'],
    },
    {
      name: 'Backend & frontend',
      items: ['FastAPI', 'Next.js', 'React', 'PostgreSQL', 'SQLAlchemy', 'Temporal', 'Spring', 'MongoDB', 'SQL Server'],
    },
    {
      name: 'Cloud',
      items: ['GCP', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'GitHub Actions', 'Vercel', 'Prometheus', 'Grafana'],
    },
    {
      name: 'Data & integrations',
      items: ['BigQuery', 'Spark', 'Kafka', 'Microsoft Graph', 'Entra ID', 'OR-Tools'],
    },
  ] satisfies SkillGroup[],

  education: [
    {
      school: 'New York University',
      degree: 'M.S. Computer Science',
      location: 'New York, NY',
      start: 'Sep 2023',
      end: 'May 2025',
    },
    {
      school: 'Vellore Institute of Technology',
      degree: 'B.Tech. Computer Science and Engineering',
      location: 'Vellore, India',
      start: 'Jul 2019',
      end: 'May 2023',
    },
  ] satisfies Education[],

  about: {
    lead: 'I started in design and ended up in optimization solvers. Turns out it is the same job.',
    paragraphs: [
      'At VIT I led UI/UX for the ISA student chapter and designed the app and website for Spark’21, its flagship hackathon. That taught me the part most engineers skip: sit with the person who has the problem until you can describe it better than they can.',
      'NYU pulled me into machine learning. Since then I have shipped LLM agents and evaluation systems at Chess.com, and now I work forward-deployed at InstaLILY, where a clinic manager’s frustration on Monday becomes a constraint in a solver by Friday.',
      'Off the clock I solve Rubik’s cubes and play a lot of chess. Both are the same lesson: a scrambled state is just a sequence of good moves you have not made yet.',
    ],
    path: [
      { year: '2019', label: 'VIT, Vellore', note: 'B.Tech CS · UI/UX lead' },
      { year: '2023', label: 'NYU', note: 'M.S. CS · TA' },
      { year: '2024', label: 'Cantor Fitzgerald', note: 'SWE intern' },
      { year: '2025', label: 'Chess.com', note: 'AI/ML engineer' },
      { year: '2026', label: 'InstaLILY AI', note: 'Forward deployed' },
    ],
  },
} as const

/** The six faces of the cube, in scroll order, each owning a section. */
export const faces: { id: FaceId; label: string; blurb: string }[] = [
  { id: 'work', label: 'Work', blurb: 'Where I have shipped' },
  { id: 'projects', label: 'Projects', blurb: 'Things I built to learn' },
  { id: 'stack', label: 'Stack', blurb: 'Tools I reach for' },
  { id: 'about', label: 'About', blurb: 'How I got here' },
  { id: 'play', label: 'Play', blurb: 'Scramble it yourself' },
  { id: 'contact', label: 'Contact', blurb: 'Say hello' },
]
