import { 
  Project, 
  Service, 
  ExperienceItem, 
  Testimonial, 
  SkillCategory,
  ProofScreenshot,
  DemoTemplate,
  TemplateCustomization
} from '../types';

export const PERSONAL_INFO = {
  name: "Ashish Shahi Thakuree",
  title: "Freelance Web Developer",
  roleSubtitle: "Full-Stack Engineer & UI/UX Craftsman",
  tagline: "Engineering bespoke, high-performance web applications with precision, modern aesthetic minimalism, and robust architecture.",
  shortBio: "I partner with ambitious startups, agencies, and forward-thinking founders worldwide to build polished digital products, headless storefronts, and web platforms that drive tangible impact.",
  email: "ashish.thakuree.dev@gmail.com",
  phone: "+977 980-0000000",
  location: "Kathmandu, Nepal / Remote Worldwide",
  availabilityStatus: "Available for select freelance contracts & consulting (Q3/Q4)",
  experienceYears: "1",
  projectsCompleted: "1",
  clientSatisfaction: "99%",
  socialLinks: {
    github: "https://github.com",
    facebook: "https://facebook.com",
    linkedin: "https://linkedin.com",
    twitter: "https://x.com",
    telegram: "https://t.me",
    instagram: "https://instagram.com"
  }
};

export const MOCK_PROJECTS: Project[] = [
  {
    id: "proj-1",
    title: "Apex Finance — Real-Time Wealth & Portfolio Intelligence",
    slug: "apex-finance-platform",
    short_description: "An institutional-grade portfolio dashboard with real-time asset tracking, predictive analytics, and instant multi-currency rebalancing.",
    full_description: "Apex Finance is an enterprise-grade fintech platform engineered for wealth managers and high-net-worth investors. The application handles high-frequency data streams, sub-second chart rendering, and automated tax-loss harvesting analytics through an obsessively refined dark-mode interface.",
    cover_image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80"
    ],
    tech_stack: ["React 19", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL", "WebSocket", "Recharts"],
    live_url: "https://apex-finance-demo.example.com",
    github_url: "https://github.com/ashish-thakuree/apex-finance",
    created_at: "2025-01-15T10:00:00Z",
    featured: true,
    client_name: "Apex Wealth Partners (Zurich)",
    role: "Lead Full-Stack Architect",
    timeline: "3 Months (Q4 2024)",
    category: "fullstack",
    challenge: "The client needed to consolidate fragmented banking APIs and crypto wallets into a single, cohesive dashboard that rendered 10,000+ data points smoothly without dropping framerates or lagging user interactions.",
    solution: "Architected a custom WebSocket aggregation microservice, combined with virtualized DOM data grids and canvas-backed financial charting. Designed an ultra-clean, information-dense dark UI with instant filtering and custom risk heatmaps.",
    architecture_highlights: [
      "Sub-50ms WebSocket streaming pipeline for real-time asset price updates",
      "Canvas-accelerated chart components capable of rendering 50k historical ticks",
      "Row-level encrypted multi-tenant data architecture with PostgreSQL",
      "Zero-bundle-bloat bespoke UI components built with Tailwind CSS"
    ],
    key_metrics: [
      { label: "Data Latency", value: "< 45ms" },
      { label: "Lighthouse Performance", value: "99/100" },
      { label: "Assets Tracked", value: "$42M+" },
      { label: "Client NPS Score", value: "10/10" }
    ]
  },
  {
    id: "proj-2",
    title: "Velox Studio — Headless Luxury E-Commerce Engine",
    slug: "velox-luxury-store",
    short_description: "Ultra-fast headless commerce platform for high-end designer apparel with interactive 3D fabric previews and sub-second checkout.",
    full_description: "Velox is a bespoke luxury fashion retail web platform built to replace an outdated monolithic store. Leveraging headless Shopify APIs, Next-gen image pipelines, and fluid motion animations, the store delivers an editorial magazine-like purchasing experience.",
    cover_image_url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=80"
    ],
    tech_stack: ["React", "Shopify Storefront API", "Tailwind CSS", "Framer Motion", "Stripe Connect", "Cloudflare Workers"],
    live_url: "https://velox-atelier.example.com",
    github_url: "https://github.com/ashish-thakuree/velox-commerce",
    created_at: "2024-11-20T12:00:00Z",
    featured: true,
    client_name: "Velox Atelier (Milan & NYC)",
    role: "Frontend Engineer & E-Commerce Consultant",
    timeline: "2.5 Months",
    category: "ecommerce",
    challenge: "High cart abandonment due to sluggish page speeds on high-resolution lookbooks and rigid template constraints on product customization.",
    solution: "Constructed an edge-cached headless storefront with dynamic image optimization, optimistic cart mutations, and frictionless one-click Apple Pay & Google Pay checkout flows.",
    architecture_highlights: [
      "Edge-rendered product pages achieving 0.4s First Contentful Paint globally",
      "Custom interactive colorway switcher and high-res zoom loupe",
      "Framer Motion shared-layout page transitions for runway collections",
      "Automated inventory sync with regional fulfillment centers"
    ],
    key_metrics: [
      { label: "Conversion Lift", value: "+38%" },
      { label: "Avg Page Load", value: "480ms" },
      { label: "Mobile Bounce Rate", value: "-44%" },
      { label: "Organic Search Lift", value: "+62%" }
    ]
  },
  {
    id: "proj-3",
    title: "Luminary AI — Generative Prompt & Workflow Studio",
    slug: "luminary-ai-studio",
    short_description: "A collaborative workspace for creative teams to compose, test, and orchestrate multimodal AI pipelines with node-based graphs.",
    full_description: "Luminary AI empowers product teams and creative directors to visually engineer AI agent pipelines. Featuring an infinite canvas node editor, live LLM benchmarking, and instant webhook deployment, it bridges the gap between raw models and consumer workflows.",
    cover_image_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80"
    ],
    tech_stack: ["React", "TypeScript", "Tailwind CSS", "Gemini API", "Supabase", "React Flow", "Framer Motion"],
    live_url: "https://luminary-ai.example.com",
    github_url: "https://github.com/ashish-thakuree/luminary-studio",
    created_at: "2025-02-01T08:30:00Z",
    featured: true,
    client_name: "Luminary Labs Inc. (San Francisco)",
    role: "Full-Stack Lead Developer",
    timeline: "6 Weeks",
    category: "ai-app",
    challenge: "Visualizing complex multi-step prompting graphs while keeping the client interface responsive during streaming token generation.",
    solution: "Engineered an asynchronous streaming engine integrated with React Flow, supporting real-time token diffing, branch testing, and drag-and-drop model chaining.",
    architecture_highlights: [
      "Interactive node graph canvas with custom snapping & bezier curves",
      "Server-sent events (SSE) token streaming with zero stutter",
      "Supabase vector embeddings index for semantic workflow recall",
      "Export directly to production Python/TypeScript SDK snippets"
    ],
    key_metrics: [
      { label: "Active Workspaces", value: "1,200+" },
      { label: "Pipeline Executions", value: "2.4M/mo" },
      { label: "Token Latency", value: "18ms" },
      { label: "User Retention", value: "88%" }
    ]
  },
  {
    id: "proj-4",
    title: "Aura Spatial — Architectural Studio & Visual Index",
    slug: "aura-architects-portfolio",
    short_description: "A minimal, typography-driven digital monograph and interactive archive for an award-winning Scandinavian architecture practice.",
    full_description: "Aura Spatial is an ultra-minimalist digital showcase designed to celebrate negative space, structural brutalism, and editorial photography. Every interaction is tuned to feel weightless and deliberate.",
    cover_image_url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    tech_stack: ["React", "Tailwind CSS", "Framer Motion", "Sanity CMS", "WebGL/GLSL", "Vite"],
    live_url: "https://aura-spatial.example.com",
    github_url: "https://github.com/ashish-thakuree/aura-spatial",
    created_at: "2024-09-10T14:20:00Z",
    featured: false,
    client_name: "Aura Arkitekter (Copenhagen)",
    role: "Design Engineer",
    timeline: "4 Weeks",
    category: "frontend",
    challenge: "Presenting massive 4K architectural photography without causing bandwidth strain or jittery momentum scrolling.",
    solution: "Implemented adaptive blurhash placeholders, progressive WebP/AVIF decoding, and a physics-smoothed horizontal and vertical masonry archive.",
    architecture_highlights: [
      "Awwwards Site of the Day nominee in Craft & Typography",
      "Zero-layout-shift image hydration with blurhash vectors",
      "Fluid cursor tracking and magnetic typography hover reveals"
    ],
    key_metrics: [
      { label: "Average Session", value: "4m 12s" },
      { label: "Inquiries Generated", value: "3x MoM" },
      { label: "Page Weight", value: "< 1.2MB" }
    ]
  },
  {
    id: "proj-5",
    title: "Krypton Protocol — Decentralized Liquidity Management",
    slug: "krypton-defi-ui",
    short_description: "Non-custodial yield optimization interface featuring visual position simulations, gas-fee forecasting, and instant wallet connectivity.",
    full_description: "Krypton Protocol provides liquidity providers with deep market depth visualizers and simulated slippage calculators. Built with privacy and clarity as first principles.",
    cover_image_url: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?auto=format&fit=crop&w=1200&q=80"
    ],
    tech_stack: ["React", "TypeScript", "Ethers.js", "Tailwind CSS", "Wagmi", "Node.js"],
    live_url: "https://krypton-protocol.example.com",
    github_url: "https://github.com/ashish-thakuree/krypton-protocol",
    created_at: "2024-07-18T16:00:00Z",
    featured: false,
    client_name: "Krypton DAO",
    role: "Frontend Web3 Architect",
    timeline: "2 Months",
    category: "fullstack",
    challenge: "Complex on-chain contract transactions needed clear, intuitive UX safeguards to eliminate costly user errors.",
    solution: "Created interactive liquidity range selectors with live visual APR projection and transaction simulation warnings.",
    architecture_highlights: [
      "Multi-chain wallet connection with seamless fallback RPCs",
      "Gas estimation algorithm saving users up to 22% on peak network fees",
      "WCAG AAA contrast compliance across all trade data tables"
    ],
    key_metrics: [
      { label: "Total Value Locked", value: "$18.5M" },
      { label: "Tx Failure Rate", value: "< 0.2%" },
      { label: "Daily Active Users", value: "4,500+" }
    ]
  },
  {
    id: "proj-6",
    title: "Zenith Care — Next-Gen Telehealth Patient Experience",
    slug: "zenith-telehealth",
    short_description: "HIPAA-compliant patient portal featuring secure WebRTC video consultations, automated prescription tracking, and digital triage.",
    full_description: "Zenith Care modernizes primary medical consultations by pairing empathetic UI design with resilient real-time audio/video infrastructure and automated calendar scheduling.",
    cover_image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80"
    ],
    tech_stack: ["React", "TypeScript", "Tailwind CSS", "WebRTC", "PostgreSQL", "Express", "Docker"],
    live_url: "https://zenith-care.example.com",
    github_url: "https://github.com/ashish-thakuree/zenith-care",
    created_at: "2024-05-12T09:00:00Z",
    featured: false,
    client_name: "Zenith Health Technologies",
    role: "Full-Stack Developer",
    timeline: "3.5 Months",
    category: "fullstack",
    challenge: "Building a rock-solid, HIPAA-compliant patient communication portal that remained intuitive for non-tech-savvy elderly patients.",
    solution: "Designed high-legibility typographic hierarchies, simple 2-click video room joining, and automated SMS reminders.",
    architecture_highlights: [
      "End-to-end encrypted WebRTC audio/video consultations",
      "Automated time zone detection & calendar integration",
      "High-contrast accessibility mode with keyboard-only navigation"
    ],
    key_metrics: [
      { label: "Patient Onboarding Time", value: "-60%" },
      { label: "Call Connection Rate", value: "99.8%" },
      { label: "Appointments Completed", value: "45,000+" }
    ]
  }
];

export const MOCK_SERVICES: Service[] = [
  {
    id: "serv-1",
    title: "Full-Stack Web Application Development",
    description: "End-to-end engineering of custom SaaS platforms, customer portals, and internal tools with modern React, Node.js/Express, and scalable database architectures.",
    icon: "Layers",
    starting_price: 2500,
    deliverables: [
      "Custom React/TypeScript frontend architecture",
      "Scalable REST or GraphQL API & server setup",
      "Database schema design (PostgreSQL/Supabase)",
      "Authentication & Role-Based Access Control",
      "Third-party integrations (Stripe, AI, CRM)",
      "CI/CD deployment pipeline & monitoring"
    ],
    timeline_estimate: "3 - 8 weeks",
    popular: true
  },
  {
    id: "serv-2",
    title: "Bespoke UI/UX Design & Frontend Engineering",
    description: "Transforming brand visions into high-end, responsive web interfaces with pixel-perfection, smooth micro-interactions, and accessible typography.",
    icon: "Palette",
    starting_price: 1800,
    deliverables: [
      "Modern dark/light bespoke UI system",
      "Framer Motion interactive page animations",
      "100% Mobile & tablet responsive layouts",
      "Tailwind CSS custom design token architecture",
      "Micro-interactions & state feedback",
      "Lighthouse 95+ performance optimization"
    ],
    timeline_estimate: "2 - 4 weeks",
    popular: false
  },
  {
    id: "serv-3",
    title: "Headless E-Commerce Solutions",
    description: "High-converting online stores built on headless Shopify, Medusa, or custom Stripe backends that load instantly and provide seamless buying journeys.",
    icon: "ShoppingBag",
    starting_price: 2800,
    deliverables: [
      "Headless Storefront setup & Shopify integration",
      "Instant search & smart filtering system",
      "Custom checkout flows & multiple payment gateways",
      "Inventory management & webhook synchronization",
      "Conversion rate optimization (CRO) architecture",
      "SEO structured data & rich snippets"
    ],
    timeline_estimate: "3 - 6 weeks",
    popular: false
  },
  {
    id: "serv-4",
    title: "Performance Optimization & Code Audit",
    description: "In-depth diagnostic and surgical refactoring of slow or bloated web applications to achieve 95+ Core Web Vitals and lightning-fast user experiences.",
    icon: "Zap",
    starting_price: 950,
    deliverables: [
      "Comprehensive Core Web Vitals audit report",
      "Bundle size reduction & code splitting",
      "Server response time & database query tuning",
      "Image/asset caching & CDN configuration",
      "Accessibility & WCAG compliance fixes",
      "1-month post-optimization verification"
    ],
    timeline_estimate: "1 - 2 weeks",
    popular: false
  },
  {
    id: "serv-5",
    title: "Ongoing Maintenance, Retainers & SLA",
    description: "Dedicated monthly engineering support, feature enhancements, security patches, and emergency bug fixes to keep your mission-critical platform flourishing.",
    icon: "ShieldCheck",
    starting_price: 800,
    deliverables: [
      "Dedicated developer hours every month",
      "Priority same-day emergency bug fixes",
      "Dependency & security vulnerability updates",
      "Continuous uptime & error logging monitoring",
      "Monthly performance & analytics reports",
      "Direct Slack/Discord private channel support"
    ],
    timeline_estimate: "Monthly Retainer",
    popular: false
  }
];

export const MOCK_EXPERIENCE: ExperienceItem[] = [
  {
    id: "exp-1",
    period: "2022 — Present",
    role: "Senior Freelance Full-Stack Engineer",
    company: "Independent Consultant / Contractor",
    location: "Global / Remote",
    description: "Partnering with international tech startups, digital agencies, and independent founders across the US, Europe, and Asia to architect and deploy modern web apps, SaaS tools, and headless stores.",
    technologies: ["React", "TypeScript", "Node.js", "Tailwind CSS", "Supabase", "PostgreSQL", "Next.js", "REST APIs"],
    highlight: true
  },
  {
    id: "exp-2",
    period: "2020 — 2022",
    role: "Frontend Software Engineer",
    company: "Nexus Digital Agency",
    location: "Kathmandu, Nepal",
    description: "Led frontend development for 20+ client projects. Standardized the agency's React + Tailwind design system starter, boosting development velocity across teams by 40%.",
    technologies: ["React", "JavaScript (ES6+)", "Tailwind CSS", "Redux", "RESTful APIs", "Figma", "Git"],
    highlight: false
  },
  {
    id: "exp-3",
    period: "2019 — 2020",
    role: "Junior Web Developer",
    company: "Innovatech Labs",
    location: "Kathmandu, Nepal",
    description: "Developed responsive web interfaces, implemented dynamic form workflows, created custom WordPress themes, and optimized cross-browser compatibility.",
    technologies: ["JavaScript", "HTML5 / SCSS", "PHP", "WordPress", "MySQL", "Webpack"],
    highlight: false
  }
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: "Frontend Engineering",
    description: "Building responsive, accessible, and high-performance user interfaces.",
    skills: [
      { name: "React 19 / 18", level: 95, highlight: true },
      { name: "TypeScript", level: 92, highlight: true },
      { name: "Tailwind CSS v4 / v3", level: 98, highlight: true },
      { name: "Framer Motion", level: 90, highlight: true },
      { name: "Next.js / Vite", level: 88 },
      { name: "HTML5 / Semantic Web", level: 96 },
      { name: "CSS Architecture & animations", level: 94 },
      { name: "State Management (Zustand/Redux)", level: 86 }
    ]
  },
  {
    title: "Backend & Database",
    description: "Designing reliable APIs, data pipelines, and scalable database schemas.",
    skills: [
      { name: "Node.js & Express", level: 90, highlight: true },
      { name: "PostgreSQL & SQL", level: 85, highlight: true },
      { name: "Supabase & Firebase", level: 92, highlight: true },
      { name: "REST & GraphQL APIs", level: 90 },
      { name: "Authentication (JWT / OAuth / Auth0)", level: 88 },
      { name: "WebSockets & Real-Time Sync", level: 82 }
    ]
  },
  {
    title: "UI/UX & Workflow",
    description: "Bridging the gap between aesthetic design and production code.",
    skills: [
      { name: "Figma to Pixel-Perfect Code", level: 96, highlight: true },
      { name: "Responsive & Mobile-First UI", level: 98, highlight: true },
      { name: "Web Performance & Core Web Vitals", level: 92, highlight: true },
      { name: "Git / GitHub / CI/CD Actions", level: 89 },
      { name: "Docker & Cloud Run / Vercel", level: 84 },
      { name: "SEO & Accessibility (WCAG)", level: 90 }
    ]
  }
];

export const MOCK_TESTIMONIALS: Testimonial[] = [
  {
    id: "test-1",
    name: "Marcus Lindqvist",
    role: "Co-Founder & CTO",
    company: "Apex Wealth Partners",
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    quote: "Ashish is one of the rare developers who truly understands both deep technical architecture and nuanced visual design. He delivered our financial dashboard ahead of schedule, with zero regressions and stunning performance.",
    project_title: "Apex Finance Platform",
    rating: 5
  },
  {
    id: "test-2",
    name: "Elena Rossi",
    role: "Creative Director",
    company: "Velox Atelier",
    avatar_url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
    quote: "Our e-commerce conversion rates jumped 38% immediately after launching the new store Ashish built. His attention to detail on micro-animations and mobile speed set a new benchmark for our brand.",
    project_title: "Velox Luxury Store",
    rating: 5
  },
  {
    id: "test-3",
    name: "David Chen",
    role: "Head of Product",
    company: "Luminary Labs",
    avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    quote: "Ashish took our complex AI node canvas concept and transformed it into a super slick, intuitive web product. Fast communication, clean modular code, and an absolute pleasure to collaborate with.",
    project_title: "Luminary AI Studio",
    rating: 5
  }
];

export const FAQ_ITEMS = [
  {
    question: "What is your typical process for a freelance project?",
    answer: "Every project goes through 4 clear phases: 1) Discovery & Strategy (understanding goals, scope & requirements), 2) Architecture & UI Design (wireframes, prototypes & tech choices), 3) Development & Iteration (clean code with milestone check-ins), and 4) Testing, Deployment & Handover (performance audits, SEO check, and client onboarding)."
  },
  {
    question: "How do you handle pricing and contracts?",
    answer: "I offer fixed-price project quotes with defined milestones for well-scoped projects, as well as weekly or monthly retainers for ongoing development. Payments are typically split into milestones (e.g. 50% upfront, 50% upon final delivery and verification)."
  },
  {
    question: "Can you collaborate with existing design or backend teams?",
    answer: "Absolutely. I regularly integrate with established engineering teams via GitHub, Slack, Linear, or Jira, building out frontend architectures from Figma files or developing dedicated full-stack modules."
  },
  {
    question: "What tech stack do you recommend for new projects in 2025/2026?",
    answer: "For most modern web applications, I recommend React/Next.js or Vite with TypeScript and Tailwind CSS on the frontend, paired with Node.js/Express or Supabase/PostgreSQL on the backend. This stack guarantees extreme velocity, reliability, and top-tier performance."
  },
  {
    question: "How do we communicate throughout the project?",
    answer: "I maintain clear, asynchronous communication via Slack, Discord, or Email, paired with weekly milestone video calls on Google Meet or Zoom. You'll also receive access to a live staging preview link to test progress in real-time."
  }
];

// --------------------------------------------------------------------------
// BUSINESS ANALYTICS & CRM SEED DATA
// --------------------------------------------------------------------------

export const MOCK_CLIENTS = [
  {
    id: "client-1",
    name: "Marcus Lindqvist",
    email: "marcus@apexwealth.com",
    company: "Apex Wealth Partners",
    status: "closed" as const,
    source: "referral",
    notes: "High-value wealth management client. Scaled real-time trading dashboards.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 120).toISOString(),
    closed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString()
  },
  {
    id: "client-2",
    name: "Elena Rossi",
    email: "elena@veloxatelier.it",
    company: "Velox Atelier",
    status: "closed" as const,
    source: "website",
    notes: "Italian luxury fashion house. E-commerce conversion overhaul.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString(),
    closed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString()
  },
  {
    id: "client-3",
    name: "David Chen",
    email: "david@luminaryai.com",
    company: "Luminary Labs",
    status: "closed" as const,
    source: "social",
    notes: "AI workflow nodes and canvas interactive visualizer.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
    closed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString()
  },
  {
    id: "client-4",
    name: "Sarah Jenkins",
    email: "sarah@hyperioncapital.co",
    company: "Hyperion Capital",
    status: "in_progress" as const,
    source: "website",
    notes: "Private equity LP investor portal with secure document vaults.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 22).toISOString(),
    closed_at: null
  },
  {
    id: "client-5",
    name: "Alexandre Dubois",
    email: "alex@kronoswatch.fr",
    company: "Kronos Haute Horlogerie",
    status: "in_progress" as const,
    source: "referral",
    notes: "3D watch customizer and bespoke timepiece builder.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
    closed_at: null
  },
  {
    id: "client-6",
    name: "Tariq Al-Mansoor",
    email: "tariq@omninext.ae",
    company: "OmniNext Logistics",
    status: "lead" as const,
    source: "inbound",
    notes: "Autonomous fleet tracking and geospatial telemetry system.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    closed_at: null
  },
  {
    id: "client-7",
    name: "Sophie Vandermeer",
    email: "sophie@nordicgreen.se",
    company: "Nordic Green Ventures",
    status: "lead" as const,
    source: "website",
    notes: "Clean tech carbon offset index and sustainability portal.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    closed_at: null
  },
  {
    id: "client-8",
    name: "Liam O'Connor",
    email: "liam@dublinfintech.ie",
    company: "Dublin Fintech Hub",
    status: "lost" as const,
    source: "social",
    notes: "Internal budget frozen prior to contract execution.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString(),
    closed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40).toISOString()
  }
];

export const MOCK_ORDERS = [
  {
    id: "ord-1",
    client_id: "client-1",
    client_name: "Apex Wealth Partners",
    title: "Apex Wealth Analytics Platform Build",
    amount: 9500,
    status: "completed" as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 110).toISOString(),
    completed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString()
  },
  {
    id: "ord-2",
    client_id: "client-2",
    client_name: "Velox Atelier",
    title: "Velox Luxury E-Commerce Custom Storefront",
    amount: 8200,
    status: "completed" as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 85).toISOString(),
    completed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString()
  },
  {
    id: "ord-3",
    client_id: "client-3",
    client_name: "Luminary Labs",
    title: "Luminary AI Node Visualizer & Interactive Canvas",
    amount: 11500,
    status: "completed" as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 55).toISOString(),
    completed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString()
  },
  {
    id: "ord-4",
    client_id: "client-4",
    client_name: "Hyperion Capital",
    title: "Hyperion Fund Investor Portal & LP Vault",
    amount: 7800,
    status: "in_progress" as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString(),
    completed_at: null
  },
  {
    id: "ord-5",
    client_id: "client-5",
    client_name: "Kronos Haute Horlogerie",
    title: "Kronos Interactive 3D Product Configurator",
    amount: 6400,
    status: "in_progress" as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
    completed_at: null
  },
  {
    id: "ord-6",
    client_id: "client-6",
    client_name: "OmniNext Logistics",
    title: "OmniNext Real-Time Telemetry Dashboard",
    amount: 5200,
    status: "pending" as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    completed_at: null
  },
  {
    id: "ord-7",
    client_id: "client-1",
    client_name: "Apex Wealth Partners",
    title: "Apex Monthly Engineering Retainer & Security Audits",
    amount: 3500,
    status: "completed" as const,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25).toISOString(),
    completed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString()
  }
];

export const MOCK_EXPENSES = [
  {
    id: "exp-1",
    category: "domain" as const,
    description: "Domain Registrations (.dev, .io, .com portfolio domains)",
    amount: 180,
    is_recurring: true,
    billing_cycle: "yearly" as const,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 180).toISOString()
  },
  {
    id: "exp-2",
    category: "hosting" as const,
    description: "Vercel Pro & Supabase Database Compute Tier",
    amount: 65,
    is_recurring: true,
    billing_cycle: "monthly" as const,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString()
  },
  {
    id: "exp-3",
    category: "tools" as const,
    description: "Cursor AI, Figma Enterprise & GitHub Copilot Subscriptions",
    amount: 75,
    is_recurring: true,
    billing_cycle: "monthly" as const,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString()
  },
  {
    id: "exp-4",
    category: "marketing" as const,
    description: "X/LinkedIn Developer Showcase & Sponsored Case Studies",
    amount: 350,
    is_recurring: false,
    billing_cycle: "one-time" as const,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString()
  },
  {
    id: "exp-5",
    category: "tools" as const,
    description: "Raycast Pro, Font Licensing Bundles & Icon Sets",
    amount: 120,
    is_recurring: false,
    billing_cycle: "one-time" as const,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 80).toISOString()
  },
  {
    id: "exp-6",
    category: "hosting" as const,
    description: "AWS S3 Asset Storage & Cloudflare Enterprise DNS",
    amount: 45,
    is_recurring: true,
    billing_cycle: "monthly" as const,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40).toISOString()
  },
  {
    id: "exp-7",
    category: "other" as const,
    description: "Hardware Peripheral Upgrade (4K Display Color Calibration)",
    amount: 420,
    is_recurring: false,
    billing_cycle: "one-time" as const,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 110).toISOString()
  }
];

export const MOCK_REVIEWS = [
  {
    id: "rev-1",
    client_id: "client-1",
    client_name: "Apex Wealth Partners",
    rating: 5,
    sentiment: "positive" as const,
    comment: "Ashish delivered our financial dashboard ahead of schedule with zero regressions and stunning performance.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString()
  },
  {
    id: "rev-2",
    client_id: "client-2",
    client_name: "Velox Atelier",
    rating: 5,
    sentiment: "positive" as const,
    comment: "Our conversion rates jumped 38% immediately after launching the new store Ashish built. Impeccable craft.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString()
  },
  {
    id: "rev-3",
    client_id: "client-3",
    client_name: "Luminary Labs",
    rating: 5,
    sentiment: "positive" as const,
    comment: "Transformed our complex AI node canvas into an intuitive web product. Fast communication and clean modular code.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString()
  },
  {
    id: "rev-4",
    client_id: "client-4",
    client_name: "Hyperion Capital",
    rating: 4,
    sentiment: "positive" as const,
    comment: "Great architecture and responsive communication. Excited for final launch milestones.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString()
  },
  {
    id: "rev-5",
    client_id: "client-8",
    client_name: "Dublin Fintech Hub",
    rating: 3,
    sentiment: "neutral" as const,
    comment: "Good technical proposal, but our internal project timeline shifted before starting development.",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40).toISOString()
  }
];

export const MOCK_PROOF_SCREENSHOTS: ProofScreenshot[] = [
  {
    id: "proof-1",
    title: "Apex Terminal Live Deployment",
    project_id: "proj-1",
    project_title: "Apex Finance — Real-Time Wealth & Portfolio Intelligence",
    client_name: "Apex Wealth Partners (Zurich)",
    image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    caption: "Live production deployment of Apex Wealth terminal streaming 10k+ asset price points sub-50ms.",
    category: "live_site",
    uploaded_at: "2025-01-20T14:30:00Z",
    featured: true
  },
  {
    id: "proof-2",
    title: "Marcus Vance Client Sign-off Note",
    project_id: "proj-1",
    project_title: "Apex Finance — Real-Time Wealth & Portfolio Intelligence",
    client_name: "Marcus Vance (Managing Director)",
    image_url: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80",
    caption: "Client sign-off note: 'Latency benchmark passed all stress tests with zero dropped frames across 45 concurrent traders.'",
    category: "testimonial",
    uploaded_at: "2025-01-18T10:15:00Z",
    featured: true
  },
  {
    id: "proof-3",
    title: "PageSpeed Insights 100/100 Benchmark",
    project_id: "proj-2",
    project_title: "Velox Studio — Headless Luxury E-Commerce Engine",
    client_name: "Velox Atelier (Milan)",
    image_url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    caption: "Google PageSpeed Insights & Web Vitals audit: 99 Mobile Performance, 100 Desktop, 0.4s FCP.",
    category: "metrics",
    uploaded_at: "2024-11-28T09:00:00Z",
    featured: true
  },
  {
    id: "proof-4",
    title: "Stripe Milestone Payment Settlement",
    project_id: "proj-2",
    project_title: "Velox Studio — Headless Luxury E-Commerce Engine",
    client_name: "Velox Atelier",
    image_url: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=80",
    caption: "Stripe Connect final project milestone payment confirmation ($8,500.00 USD) settled successfully.",
    category: "payment",
    uploaded_at: "2024-12-01T16:45:00Z",
    featured: true
  },
  {
    id: "proof-5",
    title: "Worker Thread Canvas Offloading Metrics",
    project_id: "proj-3",
    project_title: "Luminary — AI Visual Workflow Studio",
    client_name: "Luminary Labs (San Francisco)",
    image_url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    caption: "Before/After architectural refactor: memory usage decreased by 64% using web worker canvas offloading.",
    category: "before_after",
    uploaded_at: "2024-10-12T11:20:00Z",
    featured: true
  },
  {
    id: "proof-6",
    title: "Edge Global Ping Test Matrix",
    project_id: null,
    project_title: "Global CDN Edge Architecture",
    client_name: "Cloudflare & Vercel Edge Verified",
    image_url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
    caption: "Global edge ping tests across 24 global regions averaging 38ms worldwide response time.",
    category: "metrics",
    uploaded_at: "2025-02-05T08:00:00Z",
    featured: false
  }
];

export const MOCK_TEMPLATES: DemoTemplate[] = [
  {
    id: "tpl-1",
    name: "Zenith Intelligence",
    category: "saas",
    preview_image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    demo_url: "https://apex-finance-demo.example.com",
    live_preview_url: "https://apex-finance-demo.example.com",
    description: "High-density SaaS & analytics dashboard architecture with real-time charts, WebSocket ready, dark aesthetic.",
    color_scheme: "#0066FF",
    color_options: ["#0066FF", "#10B981", "#8B5CF6"],
    tags: ["React 19", "Tailwind CSS", "Recharts", "TypeScript"],
    layout_style: "Bento Analytics Grid",
    features: ["Real-time Data Streaming", "Custom Timeframe Selectors", "Supabase Auth Ready", "High Contrast Dark Palette"],
    tech_stack: ["React 19", "Tailwind CSS", "Recharts", "TypeScript"],
    price: "$799 Base",
    featured: true,
    created_at: "2025-01-10T10:00:00Z"
  },
  {
    id: "tpl-2",
    name: "Atelier Runway",
    category: "ecommerce",
    preview_image_url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
    demo_url: "https://velox-atelier.example.com",
    live_preview_url: "https://velox-atelier.example.com",
    description: "Editorial magazine-style luxury storefront built for high conversion with fluid animations and rapid checkout.",
    color_scheme: "#10B981",
    color_options: ["#10B981", "#EC4899", "#D97706"],
    tags: ["Shopify", "React", "Tailwind", "Motion"],
    layout_style: "Editorial Split-Screen",
    features: ["Headless Storefront APIs", "Optimistic Cart Drawer", "Instant Product Quickview", "Mobile First Gestures"],
    tech_stack: ["React", "Shopify API", "Framer Motion", "Tailwind"],
    price: "$649 Base",
    featured: true,
    created_at: "2025-01-12T10:00:00Z"
  },
  {
    id: "tpl-3",
    name: "Aura Studio Portfolio",
    category: "portfolio",
    preview_image_url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
    demo_url: "https://aura-studio.example.com",
    live_preview_url: "https://aura-studio.example.com",
    description: "Minimalist brutalist portfolio for designers, architects, and creative directors showcasing case studies.",
    color_scheme: "#8B5CF6",
    color_options: ["#8B5CF6", "#06B6D4", "#F43F5E"],
    tags: ["Brutalist", "Portfolio", "Motion", "Tailwind"],
    layout_style: "Masonry Interactive",
    features: ["Interactive Lightbox", "Case Study Readouts", "Magnetic Cursor States", "Dynamic Project Filtering"],
    tech_stack: ["React", "Tailwind CSS", "Motion", "Supabase"],
    price: "$499 Base",
    featured: true,
    created_at: "2025-01-15T10:00:00Z"
  },
  {
    id: "tpl-4",
    name: "Stratum Enterprise",
    category: "business",
    preview_image_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    demo_url: "https://stratum-corp.example.com",
    live_preview_url: "https://stratum-corp.example.com",
    description: "Clean B2B corporate and tech agency landing page focused on lead conversion, team showcase, and trust pillars.",
    color_scheme: "#06B6D4",
    color_options: ["#06B6D4", "#2563EB", "#10B981"],
    tags: ["B2B", "Enterprise", "Next.js", "Tailwind"],
    layout_style: "Modular Enterprise Sections",
    features: ["Lead Capture Funnels", "Interactive Pricing Matrix", "Client Logos Marquee", "SEO Structured Schema"],
    tech_stack: ["Next.js/React", "Tailwind CSS", "TypeScript"],
    price: "$899 Base",
    featured: true,
    created_at: "2025-01-20T10:00:00Z"
  },
  {
    id: "tpl-5",
    name: "Chronicle Tech Blog",
    category: "blog",
    preview_image_url: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
    demo_url: "https://chronicle-blog.example.com",
    live_preview_url: "https://chronicle-blog.example.com",
    description: "Typography-first publication platform for engineering teams, founders, and technical writers.",
    color_scheme: "#F59E0B",
    color_options: ["#F59E0B", "#EF4444", "#3B82F6"],
    tags: ["Markdown", "Blog", "Tailwind", "Supabase"],
    layout_style: "Editorial Feed & Sidebar",
    features: ["Markdown Rendering", "Reading Time Calculation", "Newsletter Subscription", "Author Profiles"],
    tech_stack: ["React", "Tailwind Typography", "Supabase"],
    price: "$399 Base",
    featured: true,
    created_at: "2025-01-25T10:00:00Z"
  }
];

export const MOCK_TEMPLATE_CUSTOMIZATIONS: TemplateCustomization[] = [
  {
    id: "cust-1",
    user_id: "user-client-1",
    user_email: "marcus@vancecapital.io",
    user_name: "Marcus Vance",
    template_id: "tpl-1",
    template_name: "Zenith Intelligence",
    custom_color: "#0066FF",
    custom_text: "Vance Capital Intelligence",
    custom_tagline: "Institutional Risk Intelligence & Multi-Asset Execution",
    custom_image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    custom_notes: "We want a dark aesthetic with live WebSocket price feeds and institutional order routing.",
    status: "submitted",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString()
  },
  {
    id: "cust-2",
    user_id: "user-client-2",
    user_email: "elena@novadesign.studio",
    user_name: "Elena Rostova",
    template_id: "tpl-2",
    template_name: "Atelier Runway",
    custom_color: "#10B981",
    custom_text: "Nova Atelier Luxury",
    custom_tagline: "Sustainable Handcrafted Italian Outerwear",
    custom_image_url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
    custom_notes: "Need Shopify Storefront API integration and custom 3D product loupe preview.",
    status: "draft",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString()
  }
];


