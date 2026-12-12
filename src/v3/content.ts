// Copy for the portfolio. Plain, first person. Every number is from the resume.

export const EMAIL = 'ps4896@nyu.edu'

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/pratham-shah-',
  github: 'https://github.com/Pratham-Shah',
  resume: '/resume/',
}

export const story = [
  'I studied computer science at VIT, then an M.S. at NYU.',
  'I interned at Cantor Fitzgerald, then spent a year at Chess.com building the AI coach and the evals behind it.',
  'I’m now a forward deployed engineer at InstaLILY, on scheduling and ML for an urgent-care network.',
  'Most weeks I’m with the practice managers who use it.',
]

export interface Sheet {
  title: string
  text: string
  fact: string
}

export interface Folder {
  id: string
  company: string
  role: string
  dates: string
  sheets: Sheet[]
}

export const folders: Folder[] = [
  {
    id: 'instalily',
    company: 'InstaLILY AI',
    role: 'Forward Deployed Engineer',
    dates: 'Oct 2026 – now',
    sheets: [
      {
        title: 'Scheduling engine',
        text: 'I built the scheduling engine on Google OR-Tools CP-SAT. Staffing policy is the constraints, and I shipped the pipelines, APIs and admin UI around it.',
        fact: '54 clinics · 1,035+ clinicians and staff',
      },
      {
        title: 'Find Cover',
        text: 'Find Cover fills call-outs on its own. The scheduler also handles shift trades, contract clinicians, delegated preferences and audit trails.',
        fact: 'Multi-state urgent-care network',
      },
      {
        title: 'Churn and Outlook',
        text: 'I revived the churn model in a week. AUC went from 0.685 to 0.886, and false labels from 71% to 20%. Precision went from 0.111 to 0.198 at 92% recall, with a staged rollout and rollback. Outlook is in production: Graph sync, idempotent delivery, mailbox isolation, and drafts with hallucination guardrails.',
        fact: 'AUC 0.685 → 0.886',
      },
    ],
  },
  {
    id: 'chess',
    company: 'Chess.com',
    role: 'AI/ML Engineer',
    dates: 'Jun 2025 – Aug 2026',
    sheets: [
      {
        title: 'Chess Coach',
        text: 'I architected a production LangGraph Chess Coach: a ReAct orchestrator, 15+ typed tools, routing, memory and grounded answers.',
        fact: '15+ tools',
      },
      {
        title: 'Evals and reports',
        text: 'I built a 93-case eval suite: grounding checks, multi-axis LLM-as-judge scoring, sampled online evals and LangFuse tracing. Weekly coaching reports go to 1.5M+ users.',
        fact: '93 cases · 1.5M+ weekly reports',
      },
      {
        title: 'Models and moderation',
        text: 'I trained human-like models past Maia. Mixed precision raised experiment throughput by 80%+. I moved avatar abuse detection from Perl to a Python service on Azure, so high-severity cases go from 4–5 days to near-instant.',
        fact: '+80% experiment throughput',
      },
    ],
  },
  {
    id: 'cantor',
    company: 'Cantor Fitzgerald',
    role: 'Software Engineer Intern',
    dates: 'Jun – Aug 2024',
    sheets: [
      {
        title: 'Tooling and CI',
        text: 'I automated Jira workflows in Java, and set up Jenkins, Gradle and GitLab CI. I also added Spring heap alerting.',
        fact: '+20% team efficiency from the Jira automation',
      },
      {
        title: 'kACE',
        text: 'I helped redesign the kACE sales platform and fixed XSS along the way. I onboarded 50+ engineers to a Playwright proof of concept.',
        fact: '50+ engineers on the Playwright POC',
      },
    ],
  },
  {
    id: 'nyu',
    company: 'New York University',
    role: 'MS Computer Science · TA',
    dates: 'Sep 2023 – May 2025',
    sheets: [
      {
        title: 'Teaching',
        text: 'I built the GenAI module for ML for Applications, with LangChain and LangGraph labs, and mentored 70+ students.',
        fact: '70+ students · M.S. Computer Science, May 2025',
      },
      {
        title: 'Research',
        text: 'I modelled air-temperature maps from NASA satellite data, comparing ResNet, DenseNet, XGBoost and SVM. I presented the work at the AIMS Conference.',
        fact: 'ResNet loss below 1.2 · SVM MSE below 2',
      },
    ],
  },
]

export const projects = [
  {
    name: 'Collaborative Code Editor',
    text: 'Several people edit the same file in real time, then run it in a sandbox that scales on its own.',
    tools: 'Y.js CRDTs · WebSockets · AWS ECS, Lambda, Fargate',
  },
  {
    name: 'Multimodal Chest X-ray Classification',
    text: 'Three architectures on 112,000+ chest X-rays, measuring how much patient data adds to the image.',
    tools: 'InceptionResNetV2 · CNN-RNN · DAFT CNN',
  },
]

export const life = [
  { id: 'tennis', label: 'Tennis', value: '[player / whether you play]' },
  { id: 'f1', label: 'Formula 1', value: '[team or driver]' },
  { id: 'movies', label: 'Movies', value: '[three favourites]' },
]
