import type {
  CareerOSState,
  OpportunityItem,
  StudentProfile,
} from "../types/career";

export const STUDENT_PRESETS: Array<{
  label: string;
  subtitle: string;
  profile: StudentProfile;
}> = [
  {
    label: "1st-Year Explorer",
    subtitle: "Discovering tracks & building fundamentals",
    profile: {
      name: "Maya Patel",
      educationYear: "1st Year (Freshman)",
      major: "Computer Science",
      targetRole: "Software Engineer",
      targetCompany: "Stripe",
      interests: ["Web Development", "Product Design", "Problem Solving"],
      skills: ["Python", "HTML", "CSS", "Git"],
      strengths: ["Curiosity", "Visual Thinking", "Quick Learner"],
      careerGoals: "Build my first real-world software portfolio and land a freshman discovery internship.",
      weeklyHours: 8,
      workStyle: "Product & User-Facing",
    },
  },
  {
    label: "3rd-Year Intern Seeker",
    subtitle: "Closing skill gaps for summer internships",
    profile: {
      name: "Ananya Rao",
      educationYear: "3rd Year (Junior)",
      major: "Computer Science & AI",
      targetRole: "Full-Stack AI Engineer",
      targetCompany: "Vercel",
      interests: ["Full-Stack Systems", "Applied AI", "Developer Tools"],
      skills: ["TypeScript", "React", "Python", "SQL", "Node.js", "Git"],
      strengths: ["System Thinking", "Rapid Prototyping", "Technical Writing"],
      careerGoals: "Secure a high-impact summer software engineering internship working on AI-powered web products.",
      weeklyHours: 14,
      workStyle: "Product & User-Facing",
    },
  },
  {
    label: "Final-Year Placement Ready",
    subtitle: "Targeting full-time new-grad engineering roles",
    profile: {
      name: "Rohan Verma",
      educationYear: "4th Year (Final Year)",
      major: "Information Technology",
      targetRole: "Backend & Cloud Engineer",
      targetCompany: "Datadog",
      interests: ["Distributed Systems", "Cloud Infrastructure", "APIs"],
      skills: ["Java", "Go", "PostgreSQL", "Docker", "REST APIs", "Linux", "Redis"],
      strengths: ["Debugging", "Backend Architecture", "Collaboration"],
      careerGoals: "Convert placement interviews into a full-time new-grad backend role at a cloud-native company.",
      weeklyHours: 18,
      workStyle: "Systems & Infrastructure",
    },
  },
];

export const SAMPLE_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: "opp-1",
    title: "Software Engineering Intern, Web Platform",
    company: "Northstar Cloud",
    location: "San Francisco, CA",
    type: "Internship",
    workMode: "Hybrid",
    compensation: "$48/hr",
    durationOrLevel: "12 Weeks · Summer 2027",
    description:
      "Build interactive developer dashboards and optimize React rendering pipelines alongside senior platform engineers.",
    requiredSkills: ["TypeScript", "React", "Node.js", "Git", "REST APIs"],
    recommendedYears: ["2nd Year (Sophomore)", "3rd Year (Junior)"],
    sourceType: "sample",
    postedLabel: "Sample demonstration listing",
  },
  {
    id: "opp-2",
    title: "Applied AI Engineering Intern",
    company: "Lumen Labs",
    location: "Remote (US / Global)",
    type: "Internship",
    workMode: "Remote",
    compensation: "$45/hr",
    durationOrLevel: "10–12 Weeks · Summer 2027",
    description:
      "Prototype structured-output workflows, evaluate LLM retrieval quality, and ship internal student-facing tools.",
    requiredSkills: ["Python", "TypeScript", "SQL", "LLM APIs", "Evaluation"],
    recommendedYears: ["3rd Year (Junior)", "4th Year (Final Year)", "Graduate Student"],
    sourceType: "sample",
    postedLabel: "Sample demonstration listing",
  },
  {
    id: "opp-3",
    title: "First-Year Engineering Discovery Fellow",
    company: "Horizon Fintech",
    location: "New York, NY",
    type: "Internship",
    workMode: "Hybrid",
    compensation: "$38/hr",
    durationOrLevel: "8 Weeks · Early Career Cohort",
    description:
      "Mentored engineering rotational program designed for 1st and 2nd-year students building foundational APIs and UI components.",
    requiredSkills: ["Python", "HTML", "CSS", "Git"],
    recommendedYears: ["1st Year (Freshman)", "2nd Year (Sophomore)"],
    sourceType: "sample",
    postedLabel: "Sample demonstration listing",
  },
  {
    id: "opp-4",
    title: "Associate Backend Systems Engineer",
    company: "VectorGrid",
    location: "Seattle, WA",
    type: "Entry-Level",
    workMode: "On-site",
    compensation: "$128,000 / yr",
    durationOrLevel: "New Grad · 0–1 YOE",
    description:
      "Design low-latency telemetry ingestion services, manage PostgreSQL schemas, and deploy containerized microservices.",
    requiredSkills: ["Go", "PostgreSQL", "Docker", "Linux", "Redis", "REST APIs"],
    recommendedYears: ["4th Year (Final Year)", "Graduate Student"],
    sourceType: "sample",
    postedLabel: "Sample demonstration listing",
  },
  {
    id: "opp-5",
    title: "Data & Analytics Engineering Intern",
    company: "PulseHealth Analytics",
    location: "Boston, MA",
    type: "Internship",
    workMode: "Hybrid",
    compensation: "$42/hr",
    durationOrLevel: "12 Weeks · Summer 2027",
    description:
      "Transform healthcare metrics into clean SQL data models and interactive cohort visualizations for product teams.",
    requiredSkills: ["Python", "SQL", "Data Modeling", "Pandas", "Git"],
    recommendedYears: ["2nd Year (Sophomore)", "3rd Year (Junior)", "4th Year (Final Year)"],
    sourceType: "sample",
    postedLabel: "Sample demonstration listing",
  },
  {
    id: "opp-6",
    title: "Junior Product Engineer",
    company: "CanvasWorks",
    location: "Remote",
    type: "Entry-Level",
    workMode: "Remote",
    compensation: "$115,000 / yr",
    durationOrLevel: "New Grad · Full-Time",
    description:
      "Own end-to-end user-facing features from Figma spec to production TypeScript services with automated testing.",
    requiredSkills: ["TypeScript", "React", "Node.js", "PostgreSQL", "Testing"],
    recommendedYears: ["4th Year (Final Year)", "Graduate Student"],
    sourceType: "sample",
    postedLabel: "Sample demonstration listing",
  },
];

export const SAMPLE_RESUME_TEXT = `ANANYA RAO
San Jose, CA | ananya.rao@university.edu | github.com/ananyarao | linkedin.com/in/ananyarao

EDUCATION
B.S. in Computer Science & Artificial Intelligence — Expected May 2028
GPA: 3.82 / 4.00 | Relevant Coursework: Data Structures, Algorithms, Database Systems, Operating Systems

TECHNICAL SKILLS
Languages: TypeScript, Python, JavaScript, SQL, Java
Frameworks & Tools: React, Node.js, Express, Tailwind CSS, PostgreSQL, Git, Docker

EXPERIENCE
Undergraduate Software Research Assistant — Campus HCI Lab (Jan 2026 – Present)
- Built a React and TypeScript study dashboard used by 140+ students to log weekly learning experiments.
- Helped optimize backend SQL queries and improved page load performance.

PROJECTS
CampusTransit Live — Real-time Shuttle Tracker
- Created a web app using Node.js and React showing campus bus routes and estimated arrivals.
- Integrated REST APIs and deployed the frontend for student testing.

StudySync — AI Flashcard Organizer
- Built a Python and React tool that summarizes lecture notes into quiz questions.
- Worked with a team of 3 students during a 36-hour university hackathon.`;

export const INITIAL_CAREER_OS_STATE: CareerOSState = {
  profile: STUDENT_PRESETS[1].profile,
  assessment: {
    summary:
      "Ananya combines strong front-end product intuition (TypeScript, React) with analytical foundations in Python and SQL. Focusing on backend scalability, automated testing, and applied AI orchestration will position her strongly for competitive Summer 2027 product engineering internships.",
    readinessBaseline: 68,
    recommendedPaths: [
      {
        title: "Full-Stack AI Engineer",
        matchScore: 92,
        salaryRange: "$115K – $145K (New Grad) · $42–$55/hr Intern",
        demandLevel: "Very High",
        timeToReady: "10–14 weeks",
        whyItFits:
          "Directly leverages your React/TypeScript UI skills alongside Python and SQL while aligning with your interest in developer tools and applied AI.",
        keySkills: ["TypeScript", "React", "Node.js", "PostgreSQL", "LLM APIs", "Testing"],
        entryRoles: ["Full-Stack Engineering Intern", "Product Engineer Intern", "Applied AI Intern"],
      },
      {
        title: "Product Frontend Engineer",
        matchScore: 86,
        salaryRange: "$110K – $138K (New Grad) · $40–$52/hr Intern",
        demandLevel: "High",
        timeToReady: "8–10 weeks",
        whyItFits:
          "Matches your strength in rapid prototyping and user-facing systems; deepening state architecture and performance profiling will make your portfolio stand out.",
        keySkills: ["TypeScript", "React", "Accessibility", "Web Performance", "Design Systems"],
        entryRoles: ["Frontend Engineering Intern", "UI Systems Intern"],
      },
      {
        title: "Data & ML Platform Engineer",
        matchScore: 76,
        salaryRange: "$120K – $150K (New Grad) · $44–$56/hr Intern",
        demandLevel: "High",
        timeToReady: "14–18 weeks",
        whyItFits:
          "Builds on your CS & AI major and SQL background, shifting emphasis toward data pipelines, evaluation harnesses, and containerization.",
        keySkills: ["Python", "SQL", "Docker", "FastAPI", "Evaluation Metrics"],
        entryRoles: ["Data Engineering Intern", "ML Systems Intern"],
      },
    ],
    immediateNextSteps: [
      "Complete 1 end-to-end TypeScript + PostgreSQL project with unit and integration tests.",
      "Quantify impact metrics across every bullet on your resume before Fall recruiting.",
      "Practice 3 medium Data Structures problems and 1 system design prompt each week.",
    ],
    generatedAt: "2026-12-01T10:00:00.000Z",
  },
  roadmap: {
    roleTitle: "Full-Stack AI Engineer",
    estimatedWeeks: 12,
    overview:
      "A structured 12-week progression taking you from solid TypeScript and React foundations to shipping production-grade full-stack AI applications ready for technical internship interviews.",
    stages: [
      {
        stageName: "Beginner",
        duration: "Weeks 1–3",
        focusSummary: "Strengthen TypeScript discipline, relational database modeling, and clean API contracts.",
        technologies: ["TypeScript", "PostgreSQL", "REST APIs", "Git Workflows"],
        projects: [
          {
            title: "Course & Internship Tracker API",
            description: "Design a normalized PostgreSQL schema and typed Express REST API with validation.",
            deliverable: "GitHub repo with OpenAPI spec & seed script",
          },
          {
            title: "Accessible Component Kit",
            description: "Build keyboard-navigable forms, tables, and modal primitives in React + Tailwind.",
            deliverable: "Live deployed demo with Lighthouse 95+ accessibility",
          },
        ],
        milestones: [
          {
            id: "ms-b1",
            title: "Master TypeScript strict mode & generics",
            description: "Eliminate implicit any types and model API payloads cleanly.",
            estimatedHours: 6,
          },
          {
            id: "ms-b2",
            title: "Design normalized PostgreSQL schemas",
            description: "Practice joins, indexing, and pagination queries.",
            estimatedHours: 8,
          },
          {
            id: "ms-b3",
            title: "Build REST API error handling & input validation",
            description: "Implement structured 4xx/5xx responses and schema validation.",
            estimatedHours: 6,
          },
        ],
      },
      {
        stageName: "Intermediate",
        duration: "Weeks 4–8",
        focusSummary: "Integrate server-side AI workflows, automated testing, and containerized local environments.",
        technologies: ["Node.js", "Gemini API", "Docker", "Vitest / Playwright"],
        projects: [
          {
            title: "AI Study & Code Reviewer",
            description: "Full-stack app using structured JSON schemas, rate limiting, and saved history.",
            deliverable: "Deployed web app with architecture README",
          },
          {
            title: "Automated Test Suite",
            description: "Add API integration tests and end-to-end user flow verification.",
            deliverable: "CI pipeline running on every pull request",
          },
        ],
        milestones: [
          {
            id: "ms-i1",
            title: "Implement server-side AI structured outputs",
            description: "Use strict JSON schemas and retry/backoff patterns.",
            estimatedHours: 8,
          },
          {
            id: "ms-i2",
            title: "Write integration & E2E tests",
            description: "Cover critical API routes and UI flows with automated assertions.",
            estimatedHours: 9,
          },
          {
            id: "ms-i3",
            title: "Containerize full-stack app with Docker",
            description: "Create multi-stage Dockerfile and environment configuration.",
            estimatedHours: 7,
          },
        ],
      },
      {
        stageName: "Advanced",
        duration: "Weeks 9–12",
        focusSummary: "Production observability, performance optimization, and technical interview readiness.",
        technologies: ["Redis Caching", "System Design", "CI/CD", "Latency Profiling"],
        projects: [
          {
            title: "Real-Time Collaborative Workspace",
            description: "Latency-optimized application with caching, streaming responses, and telemetry.",
            deliverable: "Benchmark report & live production deployment",
          },
          {
            title: "Interview Case Study Portfolio",
            description: "Write 2 concise engineering postmortems detailing architecture tradeoffs.",
            deliverable: "Portfolio site ready for recruiter review",
          },
        ],
        milestones: [
          {
            id: "ms-a1",
            title: "Add Redis caching & request rate limiting",
            description: "Reduce repeated AI/DB latency and protect endpoints.",
            estimatedHours: 8,
          },
          {
            id: "ms-a2",
            title: "Complete 4 mock technical & behavioral interviews",
            description: "Practice STAR stories and live coding under 45-minute timers.",
            estimatedHours: 10,
          },
          {
            id: "ms-a3",
            title: "Ship final portfolio & tailor ATS resume",
            description: "Verify quantified metrics across all project descriptions.",
            estimatedHours: 6,
          },
        ],
      },
    ],
    generatedAt: "2026-12-01T10:05:00.000Z",
  },
  completedMilestoneIds: ["ms-b1", "ms-b2", "ms-b3", "ms-i1"],
  skillGap: {
    targetRole: "Full-Stack AI Engineer",
    targetCompany: "Vercel",
    matchPercentage: 72,
    readinessVerdict:
      "Strong core web and scripting foundation. Closing gaps in automated testing, Docker, and edge/API caching will push you past the internship interview bar.",
    companyInsights:
      "Developer-platform teams value clean TypeScript ergonomics, attention to latency, thoughtful error states, and evidence of shipping polished side projects end-to-end.",
    matchedSkills: [
      { name: "TypeScript", currentProficiency: 78, requiredProficiency: 85 },
      { name: "React", currentProficiency: 82, requiredProficiency: 85 },
      { name: "Node.js", currentProficiency: 68, requiredProficiency: 80 },
      { name: "SQL", currentProficiency: 70, requiredProficiency: 75 },
      { name: "Python", currentProficiency: 74, requiredProficiency: 70 },
    ],
    missingSkills: [
      {
        name: "Automated Testing (Vitest / Playwright)",
        priority: "Critical",
        currentProficiency: 25,
        requiredProficiency: 75,
        whyItMatters:
          "Production engineering teams expect interns to ship reliable code backed by unit and end-to-end tests.",
        learningResources: [
          {
            title: "Testing JavaScript & React Applications",
            provider: "Vitest Official Guide",
            type: "Documentation",
            estimatedTime: "4 hours",
            url: "https://vitest.dev/guide/",
          },
          {
            title: "End-to-End Web Testing with Playwright",
            provider: "Microsoft Playwright Docs",
            type: "Interactive Guide",
            estimatedTime: "5 hours",
            url: "https://playwright.dev/docs/intro",
          },
        ],
      },
      {
        name: "Docker & Container Workflows",
        priority: "High",
        currentProficiency: 20,
        requiredProficiency: 70,
        whyItMatters:
          "Reproducible builds and multi-service local development are standard across backend and full-stack internships.",
        learningResources: [
          {
            title: "Docker Getting Started Workshop",
            provider: "Docker Docs",
            type: "Hands-on Lab",
            estimatedTime: "6 hours",
            url: "https://docs.docker.com/get-started/",
          },
        ],
      },
      {
        name: "System Design & Caching (Redis)",
        priority: "High",
        currentProficiency: 30,
        requiredProficiency: 65,
        whyItMatters:
          "Understanding caching, rate limiting, and API latency separates standout intern candidates in technical interviews.",
        learningResources: [
          {
            title: "System Design Primer",
            provider: "GitHub Open Source",
            type: "Reference",
            estimatedTime: "8 hours",
            url: "https://github.com/donnemartin/system-design-primer",
          },
        ],
      },
    ],
    generatedAt: "2026-12-01T10:10:00.000Z",
  },
  resumeAnalysis: null,
  savedOpportunityIds: ["opp-1", "opp-2"],
  appliedOpportunityIds: [],
  mentorMessages: [
    {
      id: "msg-welcome",
      role: "assistant",
      content:
        "Welcome to CareerOS Mentor. I can see you are a 3rd Year Computer Science & AI student targeting Full-Stack AI Engineer internships.\n\nAsk me anything about closing your skill gaps, structuring a project portfolio, preparing for technical interviews, or tailoring applications.",
      timestamp: "2026-12-01T10:15:00.000Z",
      followUpQuestions: [
        "How should I structure my next portfolio project to impress recruiters?",
        "Give me a 4-week internship interview prep schedule.",
        "How do I explain a hackathon project using the STAR method?",
      ],
    },
  ],
  weeklyActivity: [
    { day: "Mon", hours: 2.0, milestones: 1 },
    { day: "Tue", hours: 1.5, milestones: 0 },
    { day: "Wed", hours: 2.5, milestones: 1 },
    { day: "Thu", hours: 1.0, milestones: 0 },
    { day: "Fri", hours: 2.5, milestones: 1 },
    { day: "Sat", hours: 3.0, milestones: 1 },
    { day: "Sun", hours: 1.5, milestones: 0 },
  ],
};
