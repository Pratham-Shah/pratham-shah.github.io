// All copy for v2. Plain, first person; every number is from the resume.

export const EMAIL = 'ps4896@nyu.edu'
export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/pratham-shah-',
  github: 'https://github.com/Pratham-Shah',
  resume: '/resume/',
}

export type BackdropKind = 'schedule' | 'chess' | 'ticker' | 'heat'

export interface WorkRole {
  id: string
  tab: string
  company: string
  role: string
  dates: string
  text: string
  metrics: { value: string; label: string }[]
  tools: string
  backdrop: BackdropKind
  caption: string
  /** Which side the glass card sits on, so the backdrop's action stays visible. */
  side?: 'left' | 'right'
}

export const work: WorkRole[] = [
  {
    id: 'instalily',
    tab: 'InstaLILY',
    company: 'InstaLILY AI',
    role: 'Forward Deployed Engineer',
    dates: 'Oct 2026 – now',
    text: 'I’m a core engineer on a clinical scheduling platform that is replacing legacy software across a multi-state urgent-care network. I built its scheduling engine on OR-Tools CP-SAT, and Find Cover, which fills call-outs automatically. I also rebuilt the churn model and own the Outlook integration. Most weeks I’m in discovery with the practice managers who use it.',
    metrics: [
      { value: '54', label: 'clinics scheduled' },
      { value: '1,035+', label: 'clinicians and staff' },
      { value: '0.685 → 0.886', label: 'churn model AUC' },
    ],
    tools: 'OR-Tools CP-SAT · Python · FastAPI · Microsoft Graph',
    backdrop: 'schedule',
    caption: 'Behind the glass: a week of shifts being placed, then a call-out covered.',
  },
  {
    id: 'chess',
    tab: 'Chess.com',
    company: 'Chess.com',
    role: 'AI/ML Engineer',
    dates: 'Jun 2025 – Aug 2026',
    text: 'I built the LangGraph multi-agent Chess Coach and the 93-case evaluation framework that decided when it was ready to ship. I also designed the pipeline behind weekly AI coaching reports, trained human-like chess models past Maia, and rebuilt abuse detection so high-severity cases go from days to near-instant.',
    metrics: [
      { value: '1.5M+', label: 'users get weekly AI reports' },
      { value: '93', label: 'case LLM eval suite' },
      { value: '+80%', label: 'experiment throughput' },
    ],
    tools: 'LangGraph · LangFuse · PyTorch · Azure',
    backdrop: 'chess',
    side: 'right',
    caption: 'Behind the glass: Morphy’s Opera Game (1858), with coach arrows.',
  },
  {
    id: 'cantor',
    tab: 'Cantor',
    company: 'Cantor Fitzgerald',
    role: 'Software Engineer Intern',
    dates: 'Jun – Aug 2024',
    text: 'Developer tooling and CI/CD for the kACE sales platform: Jira automation in Java, Jenkins, Gradle and GitLab pipelines, Spring heap alerting, and XSS fixes during a platform redesign.',
    metrics: [
      { value: '+20%', label: 'team efficiency from Jira automation' },
      { value: '50+', label: 'engineers onboarded to a Playwright POC' },
    ],
    tools: 'Java · Spring · Jenkins · Gradle · Playwright',
    backdrop: 'ticker',
    caption: 'Behind the glass: streaming prices.',
  },
  {
    id: 'nyu',
    tab: 'NYU',
    company: 'New York University',
    role: 'MS Computer Science · TA · Researcher',
    dates: 'Sep 2023 – May 2025',
    text: 'As a teaching assistant I built the GenAI module for ML for Applications and mentored 70+ students. As a researcher I modelled air-temperature maps from NASA satellite data and presented the work at the AIMS Conference.',
    metrics: [
      { value: '70+', label: 'students mentored' },
      { value: 'MS', label: 'Computer Science, May 2025' },
    ],
    tools: 'LangChain · LangGraph · ResNet · XGBoost',
    backdrop: 'heat',
    caption: 'Behind the glass: a temperature field, like the satellite data I modelled.',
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
  { id: 'tennis', label: 'Tennis', pick: '[player / whether you play]', note: '[a line about it]' },
  { id: 'f1', label: 'Formula 1', pick: '[team or driver]', note: '[a line about it]' },
  { id: 'movies', label: 'Movies', pick: '[three favourites]', note: '[a line about it]' },
] as const
