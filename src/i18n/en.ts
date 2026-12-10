/**
 * English dictionary, the source of truth for the translation shape.
 *
 * `ar.ts` is typed as `typeof en`, so the TypeScript compiler fails if any key
 * here is missing or misspelled there. Run `npm run typecheck` to prove that
 * nothing is left untranslated.
 *
 * Visual metadata (icons, colours, GSAP coordinates) deliberately stays in the
 * components. Only user-facing copy lives here, index-matched to the arrays the
 * components already declare.
 */
export const en = {
  // ── Chrome ───────────────────────────────────────────────────────────────
  nav: {
    home: "Home",
    about: "About",
    team: "Team",
    services: "Services",
    caseStudies: "Case Studies",
    contact: "Contact",
    cta: "Let's Shift Up!",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    logoAlt: "Shift Up Logo",
  },

  lang: {
    switchTo: "Switch language",
    en: "EN",
    ar: "AR",
  },

  /** Custom-cursor bubble label shown over previewable media. */
  cursor: {
    view: "VIEW",
  },

  footer: {
    logoAlt: "Shift Up logo",
    blurb:
      "We build the LMS platforms, websites, apps, and ERP systems that help educators, startups, and companies shift up.",
    quickLinks: "Quick Links",
    servicesTitle: "Services",
    serviceLinks: [
      "Web Development",
      "Mobile Development",
      "UI/UX Design",
      "Software Testing",
      "AI Solutions",
      "AR / VR",
    ],
    emailLabel: "Email",
    email: "info@shiftup-solutions.com",
    addressLabel: "Address",
    address: "El Shorouk City, Cairo, Egypt",
    rights: "Shift Up. All rights reserved.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
  },

  // ── Home / Hero ──────────────────────────────────────────────────────────
  hero: {
    badge: "Available for new projects",
    tagline: "Shift Up Your Potential",
    /** One entry per headline line. Even indices render in the brand gradient.
     *  Short lines so the display type never overflows on 375px viewports. */
    headline: ["Digital solutions", "for your", "business growth"],
    headlineLabel: "Digital solutions for your business growth",
    sub: "From LMS platforms to websites, apps, and ERP systems, we build the digital backbone that helps educators, startups, and companies scale with confidence.",
    ctaPrimary: "Let's Shift Up!",
    ctaSecondary: "View Our Work",
    aside: "SHIFT UP · YOUR POTENTIAL",
    scroll: "Scroll to explore",
  },

  // ── Home / Benefits ──────────────────────────────────────────────────────
  benefits: {
    eyebrow: "Why Shift Up",
    /** Rendered one line per entry; the final line gets the gradient. */
    heading: ["YOUR", "SECRET", "WEAPON"],
    lede: "Four reasons teams stay with us long after launch, and why the systems we build keep earning their place.",
    items: [
      {
        title: "Built Around You",
        desc: "No off-the-shelf templates, every system is designed around how you actually work, not the other way around.",
      },
      {
        title: "Reliable From Day One",
        desc: "Rigorous testing and careful engineering mean what launches is stable, secure, and ready for real users.",
      },
      {
        title: "A Partner, Not a Vendor",
        desc: "We stay close after launch, with support, updates, and guidance as your needs evolve.",
      },
      {
        title: "Built to Scale",
        desc: "Whether you're a solo trainer or a growing company, your system grows with you instead of holding you back.",
      },
    ],
  },

  // ── Home / Shift Engine ──────────────────────────────────────────────────
  engine: {
    eyebrow: "Our Game Plan",
    heading: "HOW WE BUILD",
    allServices: "All Services",
    scroll: "Scroll to explore",
    stageLabel: "Stage",
    stages: [
      {
        name: "UNDERSTAND",
        title: "We\nUnderstand",
        tag: "Research",
        desc: "We start by understanding your goals, your users, and your challenges, every system we build begins with real research, not assumptions.",
      },
      {
        name: "DESIGN",
        title: "We\nDesign",
        tag: "Design",
        desc: "We translate insight into intuitive, on-brand interfaces, designing experiences that feel effortless for the people who use them every day.",
      },
      {
        name: "BUILD",
        title: "We\nBuild",
        tag: "Development",
        desc: "Our engineers turn designs into robust, scalable systems, clean architecture built to grow with your business, not against it.",
      },
      {
        name: "TEST",
        title: "We\nTest",
        tag: "Test",
        desc: "Every system is rigorously tested for performance, security, and usability, so what launches is stable, reliable, and ready for real users.",
      },
      {
        name: "LAUNCH",
        title: "We\nLaunch",
        tag: "Launch",
        desc: "We manage a smooth, confident go-live, deployment, monitoring, and support in place from the very first moment your users log in.",
      },
      {
        name: "SUPPORT",
        title: "We\nSupport",
        tag: "Support",
        desc: "Our relationship doesn't end at launch. We stay close with ongoing maintenance, updates, and support as your needs evolve.",
      },
      {
        name: "SCALE",
        title: "YOU\nScale",
        tag: "Scale",
        desc: "With a solid system behind you, you're free to focus on what matters most, growing your reach, your revenue, and your impact.",
      },
    ],
  },

  // ── Home / Services ──────────────────────────────────────────────────────
  servicesSection: {
    eyebrow: "What We Build",
    headingLead: "OUR",
    headingAccent: "SERVICES",
    subtext:
      "Full-spectrum digital services for educators, startups, and companies, from LMS to ERP.",
    viewAll: "View all capabilities",
    /** `{name}` is replaced with the active service's short name. */
    explore: "Explore {name}",
    items: [
      {
        name: "Web Development",
        shortName: "Web Dev",
        desc: "Fast, accessible, and infinitely scalable websites and web platforms, built for the long haul, from architecture to deployment.",
        tags: ["React", "Next.js", "TypeScript"],
      },
      {
        name: "Mobile Development",
        shortName: "Mobile",
        desc: "Native-quality iOS and Android apps that users actually keep, return to, and recommend, built to perform at scale.",
        tags: ["React Native", "Swift", "Kotlin"],
      },
      {
        name: "Desktop Development",
        shortName: "Desktop",
        desc: "Reliable, high-performance desktop software tailored to how your team actually works day to day.",
        tags: ["Cross-platform", "Performance", "Integration"],
      },
      {
        name: "UI/UX Design",
        shortName: "Design",
        desc: "Interfaces users fall in love with. Every pixel has purpose, every interaction earns trust, design that converts and delights simultaneously.",
        tags: ["Figma", "Prototyping", "User Research"],
      },
      {
        name: "Software Testing",
        shortName: "Testing",
        desc: "Rigorous QA across performance, security, and usability, so what ships is stable, reliable, and ready for real users.",
        tags: ["QA", "Automation", "Security"],
      },
      {
        name: "Software Consultancy",
        shortName: "Consultancy",
        desc: "Research-backed technical guidance that turns ambiguity into a clear, actionable roadmap for your product or system.",
        tags: ["Strategy", "Architecture", "Roadmapping"],
      },
      {
        name: "Software Maintenance",
        shortName: "Maintenance",
        desc: "Ongoing updates, monitoring, and support that keep your systems running smoothly long after launch.",
        tags: ["Support", "Updates", "Monitoring"],
      },
      {
        name: "Augmented Reality",
        shortName: "AR",
        desc: "Immersive AR experiences that layer digital content onto the real world for training, retail, and engagement.",
        tags: ["AR", "3D", "Immersive"],
      },
      {
        name: "Virtual Reality",
        shortName: "VR",
        desc: "Fully immersive VR environments built for simulation, education, and next-generation experiences.",
        tags: ["VR", "Simulation", "3D"],
      },
      {
        name: "Artificial Intelligence",
        shortName: "AI",
        desc: "Integrating intelligence into your workflows to multiply your team's output, from LLMs to computer vision, real results not demos.",
        tags: ["LLMs", "Computer Vision", "Automation"],
      },
    ],
  },

  // ── Home / Work ──────────────────────────────────────────────────────────
  work: {
    eyebrow: "Selected Work",
    heading: "My Projects",
    allProjects: "All Projects",
    scroll: "Scroll",
    viewCaseStudy: "View Case Study",
  },

  // ── Home / Selected Work (circular gallery) ──────────────────────────────
  selectedWork: {
    eyebrow: "Curated Selection",
    heading: "Selected",
    headingAccent: "Work",
    description:
      "Five projects that capture how we turn ambitious ideas into shipped digital products. Scroll to spin the gallery, or let it drift on its own.",
    viewAll: "Explore All Case Studies",
  },

  // ── Home / Gallery (3D photography tunnel) ───────────────────────────────
  gallery: {
    eyebrow: "Immersive Gallery",
    heading: "Step Inside",
    headingAccent: "The Work",
    description:
      "A living tunnel of the products we have shipped. Scroll to travel through it, or let it drift on its own.",
    hint: "Scroll or use arrow keys",
  },

  // ── Home / Testimonials ──────────────────────────────────────────────────
  testimonials: {
    heading: "WHAT CLIENTS SAY",
    items: [
      {
        text: "Shift Up gave me a complete system to manage my students, content, and payments, something I always needed but never had.",
        author: "Mr. Ahmed",
        role: "Math Teacher",
      },
      {
        text: "They understood our startup's needs and built a tech foundation we could actually scale on.",
        author: "Sarah",
        role: "Startup Founder",
      },
      {
        text: "Our operations went from scattered spreadsheets to one connected system. It changed how we work.",
        author: "Eng. Mahmoud",
        role: "Operations Manager",
      },
      {
        text: "As an independent trainer, I finally have a platform that feels professional and grows with me.",
        author: "Rana",
        role: "Independent Trainer",
      },
      {
        text: "Shift Up doesn't just deliver software, they deliver a shift in how you run your business.",
        author: "Karim",
        role: "Business Consultant",
      },
    ],
  },

  // ── Home / CTA ───────────────────────────────────────────────────────────
  cta: {
    eyebrow: "Start Today",
    headingTop: "READY TO",
    headingBottom: "SHIFT UP?",
    sub: "Let's build your next product together. From idea to execution, we're ready to partner with you.",
    button: "Let's Shift Up!",
  },

  // ── About page ───────────────────────────────────────────────────────────
  about: {
    wordmark: "about us",
    breadcrumb: "Based worldwide, Digital Product Company",
    marquee: [
      "Premium Digital Products",
      "Since 2016",
      "50+ Products Shipped",
      "100% Client Success",
      "AI-Powered Innovation",
    ],
    manifesto: {
      badge: "Worldwide, Building Digital Products",
      lead: "we are the digital partner behind your",
      leadAccent: "LMS, websites, apps, and ERP systems.",
      copy: "We work closely with educators, startups, and companies to build the digital systems that turn everyday operations into a genuine shift, from idea to a working, scaling product.",
      stats: ["Products", "Industries", "Yrs Experience"],
    },
    workWith: {
      eyebrow: "Who We Work With",
      headingParts: ["TEACHERS.", "STARTUPS.", "COMPANIES."],
      items: [
        {
          title: "Teachers, Educators & Trainers",
          desc: "Independent educators and academies who need a modern LMS to manage students, content, and payments at scale.",
        },
        {
          title: "Startups",
          desc: "Early-stage founders who need reliable tech infrastructure to launch, validate, and scale their ideas.",
        },
        {
          title: "Companies",
          desc: "Established businesses ready to move beyond spreadsheets into full digital transformation and ERP systems.",
        },
      ],
    },
    whoWeAre: {
      eyebrow: "Who We Are",
      title: "A digital product development company built for real growth.",
      copy1:
        "Shift Up is a digital product development company that helps educators, startups, and companies replace outdated tools and disconnected processes with modern, scalable systems.",
      copy2:
        "LMS platforms, websites, mobile apps, and ERP solutions, built around how our clients actually work.",
      tags: ["LMS", "Web", "Mobile", "ERP", "Design", "Automation"],
    },
    challenges: {
      heading: "Challenges We've Solved",
      items: [
        {
          title: "Outdated Education",
          desc: "Replacing manual, disconnected teaching tools with modern LMS platforms built for real engagement.",
        },
        {
          title: "Weak Startup Tech",
          desc: "Giving startups the solid technical foundation they need to scale without rebuilding from scratch.",
        },
        {
          title: "Spreadsheet-Stuck Companies",
          desc: "Moving companies off scattered spreadsheets and into unified, automated digital systems.",
        },
      ],
    },
    process: {
      eyebrow: "Our Process",
      label: "process.",
      steps: [
        {
          label: "analysis",
          desc: "We analyse your product and market to identify the core message and set the direction for the next steps.",
        },
        {
          label: "concept",
          desc: "We create unique concepts for each project, bringing ideas to life with strategic road maps and visual thinking.",
        },
        {
          label: "visuals & design",
          desc: "We provide pixel-perfect designs and interactive prototypes to convey the key message and ensure lasting impact.",
        },
        {
          label: "build & launch",
          desc: "We offer transparent engineering delivery with no hidden costs and full post-launch support.",
        },
      ],
    },
    mission: {
      missionLabel: "Mission",
      missionCopy:
        "To equip educators, startups, and companies with the digital systems they need to operate smarter and grow faster.",
      visionLabel: "Vision",
      visionCopy:
        "To be the go-to digital shift partner for education, startups, and businesses across the region.",
      purposeLabel: "Our Purpose",
      purposeCopy:
        "We exist to turn outdated processes into working systems, so our clients can focus on growth, not admin.",
    },
    values: {
      eyebrow: "What We Stand For",
      headingTop: "CORE",
      headingBottom: "VALUES",
      items: [
        {
          title: "Innovation",
          desc: "We bring fresh thinking and modern technology to every system we build",
        },
        {
          title: "Collaboration",
          desc: "We work as an extension of your team, not a distant vendor",
        },
        {
          title: "Agility",
          desc: "We adapt quickly as your needs evolve, without losing momentum",
        },
        {
          title: "Empowerment",
          desc: "We build systems that give you control, clarity, and room to grow",
        },
      ],
    },
    why: {
      eyebrow: "Why Shift Up",
      statementLead: "Because a system that just",
      statementQuote: "“works”",
      statementMid: "isn’t enough anymore,",
      statementTail: "you deserve one that helps you",
      statementAccent: "shift up.",
    },
    cta: {
      headingTop: "READY TO TAKE",
      headingBottom: "YOUR PROJECT HIGHER?",
      sub: "From idea to execution, we're ready to work with you as a partner throughout your journey.",
      button: "Take Your Project Higher",
    },
    cards: {
      studio: "Company",
      digitalStudio: "Software Company",
      since: "Since 2016",
      breadcrumb: "main / about us",
      products: "PRODUCTS",
      aiLabel: "AI",
      aiSub: "Powered since 2023",
    },
  },

  // ── Services page ────────────────────────────────────────────────────────
  servicesPage: {
    heroWords: ["WHAT", "WE", "BUILD"],
    heroLabel: "What we build",
    heroSub:
      "End-to-end digital services for teachers, startups, and companies, LMS, web, mobile, and ERP systems built around how you work.",
    marquee: [
      "Web Development",
      "Mobile Development",
      "Desktop Development",
      "UI/UX Design",
      "Software Testing",
      "Software Consultancy",
      "Software Maintenance",
      "AR",
      "VR",
      "AI",
    ],
    deliverablesLabel: "Deliverables",
    audiences: [
      {
        name: "For Teachers & Trainers",
        ctaText: "Build My LMS",
        desc: "Whether you're an independent teacher or run a training academy, you need more than a website, you need a system. We build LMS platforms that manage your students, content, payments, and communication in one place.",
        deliverables: [
          "Student & Content Management",
          "Payments & Subscriptions",
          "Live & Recorded Classes",
          "Progress Tracking",
          "Mobile Access",
        ],
      },
      {
        name: "For Startups",
        ctaText: "Build My Tech",
        desc: "Startups need to move fast without cutting corners on the tech that carries them to scale. We build the websites, apps, and product infrastructure that turn your idea into something investors and users can trust.",
        deliverables: [
          "MVP Development",
          "Scalable Architecture",
          "Web & Mobile Apps",
          "UI/UX Design",
          "API Integrations",
        ],
      },
      {
        name: "For Companies",
        ctaText: "Start My Transformation",
        desc: "If your operations still run on spreadsheets and manual processes, it's time for a shift. We build ERP systems and digital transformation solutions that connect your teams and automate the busywork.",
        deliverables: [
          "ERP Systems",
          "Process Automation",
          "Internal Dashboards",
          "Data Migration",
          "Team Training & Support",
        ],
      },
      {
        name: "For Custom Project Needs",
        ctaText: "Discuss My Project",
        desc: "Have a project that doesn't fit a neat category? We take on custom software, web, mobile, and emerging-tech builds, scoped and delivered around your exact requirements.",
        deliverables: [
          "Custom Software",
          "AR / VR Experiences",
          "AI Integration",
          "Software Consultancy",
          "Ongoing Maintenance",
        ],
      },
    ],
    core: {
      eyebrow: "What We Offer",
      headingTop: "OUR CORE",
      headingBottom: "SERVICES",
      lede: "Ten disciplines, one team. Every engagement pulls from whichever mix your product actually needs.",
      countLabel: "Capabilities",
      cta: "Let's talk",
      items: [
        {
          name: "Web Development",
          desc: "Fast, accessible, and scalable websites and web platforms built for the long haul.",
        },
        {
          name: "Mobile Development",
          desc: "Native-quality iOS and Android apps that users keep, return to, and recommend.",
        },
        {
          name: "Desktop Development",
          desc: "Reliable desktop software tailored to how your team actually works.",
        },
        {
          name: "UI/UX Design",
          desc: "Interfaces users fall in love with, every pixel has purpose.",
        },
        {
          name: "Software Testing",
          desc: "Rigorous QA across performance, security, and usability before launch.",
        },
        {
          name: "Software Consultancy",
          desc: "Research-backed guidance that turns ambiguity into a clear roadmap.",
        },
        {
          name: "Software Maintenance",
          desc: "Ongoing updates, monitoring, and support long after launch.",
        },
        {
          name: "Augmented Reality",
          desc: "Immersive AR experiences for training, retail, and engagement.",
        },
        {
          name: "Virtual Reality",
          desc: "Fully immersive VR environments for simulation and education.",
        },
        {
          name: "Artificial Intelligence",
          desc: "Integrating intelligence into your workflows to multiply output.",
        },
      ],
    },
    finalCta: {
      heading: "Ready to build your next product?",
      button: "Let's Shift Up!",
    },
  },

  // ── Projects page (the 4 featured client builds) ─────────────────────────
  projects: {
    badge: "The Shift Sphere",
    heroWords: ["OUR", "WORK"],
    heroSub: "An immersive 3D journey through our most transformative digital products.",
    scroll: "Scroll to explore",
    sphereLabel: "THE SHIFT SPHERE · DIGITAL MUSEUM",
    viewFullCaseStudy: "View Full Case Study",
    allWork: "ALL WORK",
    /** `{count}` is replaced with the number of projects. */
    projectCount: "{count} projects",
    viewCaseStudy: "View Case Study",
    items: [
      {
        category: "EDU MANAGEMENT",
        name: "BIG HERO",
        tagline: "Smart Management Center for Educational Entities",
        desc: "BIG HERO needed a more connected way to manage daily educational operations, attendance, payments, instructors, communication, and follow-ups, all in one organized system.",
        tags: ["Web & Mobile", "UI/UX Design", "Software Consultancy"],
      },
      {
        category: "LIVE LMS",
        name: "Bit W Byte",
        tagline: "Live Interactive Learning Platform",
        desc: "A children's coding academy needed live education, real-time interaction, flexible payment models, and student management in one seamless experience.",
        tags: ["Web Development", "UI/UX Design", "Software Testing"],
      },
      {
        category: "AI LMS",
        name: "Sherbini's Academy",
        tagline: "Full LMS Platform for Independent Education",
        desc: "Mr. Omar ElSherbiny, one of Egypt's top math teachers with 20,000+ students yearly, needed a stronger digital ecosystem to manage his academy, content, students, payments, and learning follow-up at scale.",
        tags: ["Web & Mobile", "AI Integration", "UI/UX Design"],
      },
      {
        category: "MEDICAL LMS",
        name: "Sigma",
        tagline: "Premium Medical Learning Platform",
        desc: "A premium medical education platform for Egyptian medical and dental students, organizing academic content, references, video learning, assessments, and protected access in one advanced ecosystem.",
        tags: ["LMS Development", "AI Integration", "Software Consultancy"],
      },
    ],
  },

  // ── Project detail page ──────────────────────────────────────────────────
  projectDetail: {
    notFound: "Project not found",
    backToProjects: "← Back to Projects",
    breadcrumb: "Projects",
    galleryEyebrow: "Project Gallery",
    galleryOpen: "Open the project file",
    galleryClose: "Close the file",
    galleryFile: "Project file",
    viewFullSize: "View Full Size",
    challengeEyebrow: "The Challenge",
    challengeHeading: "What we set out\nto solve.",
    researchEyebrow: "Research & Discovery",
    researchHeading: "Understanding\nbefore building.",
    researchSub: "We never assume. We research, validate, and discover.",
    designEyebrow: "Design Process",
    quote: "The best products feel inevitable, not designed.",
    quoteAttribution: "The Shift Up team",
    developmentEyebrow: "Development",
    technologiesEyebrow: "Technologies Used",
    resultsEyebrow: "Results",
    nextProject: "Next Project",
    exploreCaseStudy: "Explore Case Study",
    lightboxClose: "Close",
    lightboxPrev: "Previous image",
    lightboxNext: "Next image",
    overviewEyebrow: "The Project",
    metaIndustry: "Industry",
    metaPlatform: "Platform",
    metaServices: "Services",
    metaYear: "Year",
    researchSteps: [
      { title: "Understand", desc: "Live inside the daily operation before proposing anything." },
      { title: "Map", desc: "Chart every stakeholder, workflow and hand-off point." },
      { title: "Validate", desc: "Test assumptions with the people who use the system." },
      { title: "Define", desc: "Lock the product scope the business actually needs." },
    ],
    /** Keyed by project id, matches SPHERE_PROJECTS ids. */
    studies: {
      "big-hero": {
        challenge:
          "BIG HERO needed a more connected way to manage daily educational operations, attendance, payments, instructors, communication, and follow-ups were scattered across spreadsheets and manual processes that couldn't scale.",
        research:
          "We spent time inside the day-to-day operations of the educational entity, mapping how administrators, instructors, and parents actually interacted with the business. The core insight: every stakeholder needed a different view of the same data, in real time.",
        designProcess: [
          "Operational Mapping, Documented every daily workflow across admin, instructor, and communication touchpoints",
          "Role-Based Interfaces, Designed distinct dashboards for administrators, instructors, and support staff",
          "Communication Flows, Built messaging and notification patterns that replaced manual follow-ups",
          "Usability Testing, Iterated with real staff until the system felt faster than their old spreadsheets",
        ],
        devProcess: [
          "Built a unified web and mobile management center covering attendance, payments, and instructor scheduling",
          "Implemented automated payment tracking and reconciliation replacing manual bookkeeping",
          "Developed a centralized communication layer for parent and student follow-up",
          "Delivered ongoing software consultancy to evolve the system as operations grew",
        ],
        technologies: [
          { name: "Web App", category: "Frontend" },
          { name: "Mobile App", category: "Frontend" },
          { name: "UI/UX Design", category: "Design" },
          { name: "Consultancy", category: "Strategy" },
        ],
        results: [
          {
            metric: "Operations Unified",
            value: "1 System",
            desc: "Attendance, payments, and instructors in one place",
          },
          {
            metric: "Manual Work",
            value: "-70%",
            desc: "Reduction in manual follow-up and reconciliation tasks",
          },
          {
            metric: "Staff Onboarding",
            value: "Days",
            desc: "Time for new staff to become fully productive",
          },
          {
            metric: "Parent Communication",
            value: "Real-time",
            desc: "Automated updates replacing manual calls",
          },
        ],
      },
      "bit-w-byte": {
        challenge:
          "Bit W Byte, a children's coding academy, needed live education, real-time interaction, flexible payment models, and student management in one seamless experience, not a patchwork of disconnected tools.",
        research:
          "We studied how young students and their parents engage with live online classes, identifying friction points in scheduling, payment, and progress tracking that were losing families before they ever attended a second class.",
        designProcess: [
          "Kid-Friendly UX, Designed playful, simple interfaces appropriate for young learners and their parents",
          "Live Session Flows, Mapped the end-to-end experience from booking to live class to follow-up",
          "Payment Flexibility, Designed subscription and pay-per-class models side by side",
          "Progress Visualization, Built simple visual progress tracking parents could understand at a glance",
        ],
        devProcess: [
          "Built a live interactive learning platform supporting real-time video and classroom interaction",
          "Implemented flexible payment models including subscriptions and single-session bookings",
          "Developed student management tools for tracking attendance and progress",
          "Ran rigorous software testing to ensure reliability during live sessions",
        ],
        technologies: [
          { name: "Web Development", category: "Frontend" },
          { name: "Live Video", category: "Realtime" },
          { name: "UI/UX Design", category: "Design" },
          { name: "Software Testing", category: "QA" },
        ],
        results: [
          {
            metric: "Live Sessions",
            value: "Seamless",
            desc: "Reliable real-time interaction for young learners",
          },
          {
            metric: "Payment Options",
            value: "Flexible",
            desc: "Subscription and pay-per-class models supported",
          },
          {
            metric: "Student Tracking",
            value: "Automated",
            desc: "Attendance and progress tracked without manual work",
          },
          {
            metric: "Family Retention",
            value: "Improved",
            desc: "Smoother booking-to-class experience",
          },
        ],
      },
      "sherbini-academy": {
        challenge:
          "Mr. Omar ElSherbiny, one of Egypt's top math teachers with 20,000+ students yearly, needed a stronger digital ecosystem to manage his academy, content, students, payments, and learning follow-up at scale.",
        research:
          "We analyzed how thousands of students consumed content, paid for courses, and tracked their own progress, identifying where the existing setup broke down under volume and where AI could meaningfully reduce manual follow-up.",
        designProcess: [
          "Content Architecture, Structured course and lesson content for tens of thousands of concurrent students",
          "Student Journey Mapping, Designed enrollment, payment, and progress-tracking flows end to end",
          "AI-Assisted Follow-Up, Designed interfaces for AI-powered student support and recommendations",
          "Mobile-First Design, Ensured the full experience worked seamlessly on the devices students actually use",
        ],
        devProcess: [
          "Built a full LMS platform across web and mobile serving 20,000+ students yearly",
          "Integrated AI to power personalized learning follow-up and support at scale",
          "Developed secure payment and content-access infrastructure protecting premium course material",
          "Delivered a management dashboard giving Mr. ElSherbiny full visibility into academy performance",
        ],
        technologies: [
          { name: "Web & Mobile", category: "Frontend" },
          { name: "AI Integration", category: "AI" },
          { name: "UI/UX Design", category: "Design" },
          { name: "LMS Architecture", category: "Backend" },
        ],
        results: [
          {
            metric: "Students Served",
            value: "20,000+",
            desc: "Students managed through the platform yearly",
          },
          {
            metric: "AI-Powered Support",
            value: "24/7",
            desc: "Automated follow-up available to every student",
          },
          {
            metric: "Content Protection",
            value: "Secure",
            desc: "Premium course material protected at scale",
          },
          {
            metric: "Academy Visibility",
            value: "Full",
            desc: "Real-time insight into enrollment and performance",
          },
        ],
      },
      sigma: {
        challenge:
          "Egyptian medical and dental students needed a premium platform to organize academic content, references, video learning, assessments, and protected access in one advanced ecosystem, not scattered files and shared links.",
        research:
          "We studied how medical and dental students study, revise, and get assessed, identifying the need for structured content organization, secure access to premium material, and reliable video delivery for dense academic content.",
        designProcess: [
          "Academic Content Structuring, Organized references, videos, and assessments into a coherent learning path",
          "Premium Interface, Designed a polished, trustworthy interface fitting a premium medical education brand",
          "Assessment Flows, Built quiz and evaluation interfaces suited to rigorous academic standards",
          "Access Control, Designed protected content access to safeguard premium academic material",
        ],
        devProcess: [
          "Built a premium LMS for medical and dental education with structured academic content",
          "Integrated AI to support content organization and personalized study recommendations",
          "Implemented protected access and secure video delivery for premium learning material",
          "Provided ongoing software consultancy as the platform's content library grew",
        ],
        technologies: [
          { name: "LMS Development", category: "Backend" },
          { name: "AI Integration", category: "AI" },
          { name: "Software Consultancy", category: "Strategy" },
          { name: "Secure Video", category: "Infrastructure" },
        ],
        results: [
          {
            metric: "Content Organized",
            value: "Structured",
            desc: "References, video, and assessments unified",
          },
          {
            metric: "Access Protection",
            value: "Secure",
            desc: "Premium academic content safeguarded",
          },
          {
            metric: "Student Experience",
            value: "Premium",
            desc: "Polished platform matching brand standards",
          },
          {
            metric: "Assessment Tools",
            value: "Built-in",
            desc: "Rigorous evaluation flows for medical students",
          },
        ],
      },
    },
  },

  // ── Case studies index ───────────────────────────────────────────────────
  caseStudies: {
    selectedProjects: "Selected projects",
    viewCaseStudy: "View case study",
    controls: "Drag · Scroll · Arrows",
    prevProject: "Previous project",
    nextProject: "Next project",
    /** `{title}` is replaced with the case study title. */
    goTo: "Go to {title}",
    nextCollaboration: "Next collaboration",
    ctaHeading: "Ready to build your next product?",
    ctaButton: "Let's work together",
    heroEyebrow: "The Shift Sphere",
    heroTitleTop: "Our",
    heroTitleBottom: "Work",
    heroP1:
      "At Shift Up, every project starts with a clear goal: build a system that works, scales, and supports the people using it every day.",
    heroP2:
      "From LMS platforms and AI-powered learning tools to ERP systems, mobile apps, and multi-brand websites, our work is not just about development. It's about creating digital ecosystems that make operations smarter, experiences smoother, and growth easier.",
    heroCta: "Download Full Portfolio",
    scrollToExplore: "Scroll to explore",
  },

  // ── Case study detail ────────────────────────────────────────────────────
  caseStudyDetail: {
    notFound: "Case study not found",
    backToIndex: "Back to case studies",
    allCaseStudies: "All case studies",
    challenge: "The challenge",
    approach: "Our approach",
    outcome: "The outcome",
    client: "Client",
    year: "Year",
    focus: "Focus",
    scope: "Scope",
    /** `{count}` is replaced with the number of services. */
    disciplines: "{count} disciplines",
    gallery: "Gallery",
    /** `{title}` and `{n}` are replaced per image. */
    galleryAlt: "{title} interface screen {n}",
    previousStudy: "Previous case study",
    nextStudy: "Next case study",
    startProject: "Start your project",

    // ── Immersive project detail page ──────────────────────────────────────
    scrollHint: "Scroll",
    category: "Category",
    industry: "Industry",
    stackLabel: "Stack",
    overviewEyebrow: "Project overview",
    goalsEyebrow: "Project goals",
    goalsTitle: "What the project had to achieve",
    goals: [
      {
        title: "Improve user experience",
        body: "Remove friction from the journeys people repeat every single day.",
      },
      {
        title: "Automate operations",
        body: "Replace manual, error-prone steps with reliable automated workflows.",
      },
      {
        title: "Increase performance",
        body: "Keep the product fast and responsive as usage and data grow.",
      },
      {
        title: "Create a scalable architecture",
        body: "Build a foundation the team can extend without rewriting it.",
      },
    ],
    designEyebrow: "UX / UI design",
    designTitle: "Designed around the user",
    designIntro:
      "Before a single screen was styled, we mapped the real journeys, who uses the product, what they need in the first ten seconds, and where the current process breaks.",
    designItems: ["Wireframes", "User flows", "UI screens", "Design system", "Interface decisions"],
    showcaseEyebrow: "Product showcase",
    showcaseTitle: "The product in use",
    showcaseFeatures: [
      {
        name: "Dashboard",
        body: "A centralized dashboard giving users complete visibility over their operations at a glance.",
      },
      {
        name: "User management",
        body: "Manage users, permissions and account activity from one controlled place.",
      },
      {
        name: "Analytics",
        body: "Track performance through live insights and reports that answer real questions.",
      },
    ],
    devEyebrow: "Development",
    devTitle: "From design to production",
    devGroups: [
      {
        label: "Frontend",
        body: "A component-driven interface with a shared design system, accessible patterns and performance budgets held from the first commit.",
      },
      {
        label: "Backend",
        body: "Documented APIs, clear business logic, role-aware authentication and a normalized database designed around real workflows.",
      },
      {
        label: "Infrastructure",
        body: "Automated deployments, monitoring, backups and caching, so releases are routine and scaling is a configuration change.",
      },
    ],
    keyFeaturesEyebrow: "Key features",
    keyFeaturesTitle: "Built into the product",
    keyFeatures: [
      {
        name: "Real-time analytics",
        body: "Live operational data, without waiting on exports or manual reporting.",
      },
      {
        name: "Role-based access",
        body: "Every team sees exactly what they need, and nothing they shouldn't.",
      },
      {
        name: "Advanced search",
        body: "Find any record, user or document in seconds across the whole system.",
      },
      {
        name: "Automated reports",
        body: "Scheduled summaries delivered to the people who act on them.",
      },
      {
        name: "Secure payments",
        body: "Reliable transaction flows with clear states and full traceability.",
      },
      {
        name: "Notifications",
        body: "Timely, relevant alerts that keep operations moving without noise.",
      },
    ],
    challengesEyebrow: "Challenges & solutions",
    challengePairs: [
      {
        challenge:
          "Scattered data across disconnected tools made a single source of truth impossible.",
        solution:
          "We modelled one shared data layer and migrated the existing records into it, so every screen reads from the same place.",
      },
      {
        challenge: "Peak-hour traffic degraded the experience exactly when it mattered most.",
        solution:
          "Caching, query tuning and asset delivery were reworked until load stayed flat under the heaviest real-world usage.",
      },
      {
        challenge: "Non-technical staff had to be productive on day one, with no training budget.",
        solution:
          "The interface was simplified around the three tasks that make up most of the day, with guardrails instead of manuals.",
      },
    ],
    resultsEyebrow: "Results",
    resultsTitle: "The measurable outcome",
    fullShowcaseEyebrow: "Full product showcase",
    fullShowcaseTitle: "The finished product",
    techEyebrow: "Technology & disciplines",
    techDisciplines: "Disciplines",
    techDelivery: "Scope of delivery",
    nextProjectLabel: "Next project",
    viewProject: "View project",
  },

  // ── Editorial project page (src/pages/CaseStudyDetail.tsx) ───────────────
  // PLACEHOLDER CONTENT: engineering, stack, architecture and feature copy
  // below is representative, not verified per client. Replace with real data.
  projectPage: {
    backToWork: "Back to work",
    category: "Category",
    overview: "Project overview",
    client: "Client",
    industry: "Industry",
    year: "Year",
    projectType: "Project type",
    services: "Services",
    platform: "Platform",
    duration: "Duration",
    weeks: "{n} weeks",
    challengeTitle: "The challenge",
    solutionTitle: "The solution",
    engineeringTitle: "How we built it",
    engineeringLead:
      "The product runs on a deliberately boring, well-understood stack, chosen so the team can ship changes safely years after launch.",
    technologyTitle: "Technology",
    architectureTitle: "System architecture",
    architectureLead: "How the pieces talk to each other in production.",
    featuresTitle: "Key features",
    featuresHeading: "{count} capabilities, one system",
    showcaseTitle: "Visual showcase",
    impactTitle: "The impact",
    processTitle: "How we work",
    whatWeDidTitle: "What we did",
    ctaLine1: "Like what",
    ctaLine2: "you see?",
    ctaBody1: "Let's build",
    ctaBody2: "something",
    ctaBody3: "like this.",
    ctaButton: "Start a project",
    nextProject: "Next project",
    next: "Next",
    viewProject: "View project",
    groups: {
      frontend: "Frontend",
      backend: "Backend",
      database: "Database",
      infrastructure: "Infrastructure",
      apis: "APIs",
      auth: "Authentication",
      integrations: "Integrations",
      deployment: "Deployment",
    },
    roles: {
      frontend: "Frontend",
      backend: "Backend",
      database: "Database",
      infrastructure: "Infrastructure",
      api: "API",
      auth: "Auth",
      integration: "Integration",
      deployment: "Deployment",
    },
    terms: {
      // Categories
      "web-saas": "Web / SaaS",
      "web-ai": "Web / AI",
      mobile: "Mobile / AI",
      commerce: "Web / Commerce",
      ops: "Web / Operations",
      // Industries
      education: "Education",
      edtech: "EdTech",
      healthcare: "Healthcare",
      logistics: "Logistics",
      realestate: "Real estate",
      retail: "Retail",
      tourism: "Tourism",
      engineering: "Engineering",
      // Project types
      "type-lms": "Learning management system",
      "type-mobile": "Mobile application",
      "type-commerce": "E-commerce platform",
      "type-ops": "Internal operations platform",
      // Platforms
      "p-web": "Web",
      "p-ios": "iOS",
      "p-android": "Android",
      "p-admin": "Admin panel",
    },
    architectureNodes: {
      client: "Client",
      frontend: "Frontend",
      api: "API layer",
      auth: "Auth service",
      database: "Database",
      external: "External services",
      storage: "Media storage",
      queue: "Background jobs",
    },
    process: [
      { label: "Discovery", body: "Understanding the operation before touching a screen." },
      { label: "Architecture", body: "Data model, system boundaries and delivery plan." },
      { label: "Design", body: "Flows, interface and a reusable design system." },
      { label: "Development", body: "Iterative delivery in reviewable increments." },
      { label: "Testing", body: "Functional, performance and edge-case coverage." },
      { label: "Deployment", body: "Automated releases, monitoring and handover." },
    ],
    presetFeatures: {
      lms: [
        "Protected video delivery",
        "Course and cohort management",
        "Subscriptions and payments",
        "Progress tracking and assessments",
        "Role-based admin control",
      ],
      mobile: [
        "Conversational AI assistant",
        "Personalized study reminders",
        "Offline-ready content access",
        "Push notification engine",
        "Cross-device account sync",
      ],
      commerce: [
        "Fast product discovery",
        "One-step checkout",
        "Inventory and stock control",
        "Order and delivery tracking",
        "Merchandising and promotions",
      ],
      ops: [
        "Real-time operations dashboard",
        "Automated workflow routing",
        "Role-based access control",
        "Reporting and exports",
        "Third-party integrations",
      ],
    },
  },

  // ── Shared case study data (src/data/caseStudies.ts) ─────────────────────
  caseStudyData: {
    rows: [
      {
        title: "Sherbini's Academy",
        tagline: "AI-Powered Learning Ecosystem",
        built:
          "A full LMS ecosystem serving 20,000+ students yearly, combining protected content, payments and AI-powered follow-up in one platform.",
        services: ["Web & Mobile", "AI Integration", "UI/UX Design"],
        metrics: [
          { label: "Active students", value: "20K+" },
          { label: "Lessons delivered", value: "180K" },
          { label: "Support load", value: "-46%" },
          { label: "Uptime", value: "99.9%" },
        ],
      },
      {
        title: "Sherbo Assistant",
        tagline: "AI Mobile Companion",
        built:
          "An always-available AI companion giving students personalized support, study reminders and seamless access to their academy on the move.",
        services: ["Mobile Development", "AI Integration"],
        metrics: [
          { label: "Daily sessions", value: "8.4K" },
          { label: "Answer accuracy", value: "94%" },
          { label: "Retention lift", value: "+31%" },
          { label: "Avg. response", value: "1.2s" },
        ],
      },
      {
        title: "Bit W Byte",
        tagline: "Kids Coding LMS",
        built:
          "A live interactive learning platform for a children's coding academy with real-time classes, flexible payments and progress tracking.",
        services: ["Web Development", "UI/UX Design", "Software Testing"],
        metrics: [
          { label: "Live classes / wk", value: "320" },
          { label: "Parent NPS", value: "72" },
          { label: "Checkout success", value: "97%" },
          { label: "Churn", value: "-22%" },
        ],
      },
      {
        title: "Big Hero",
        tagline: "Education Management System",
        built:
          "A unified operational center for attendance, payments, instructors and parent communication, replacing fragmented daily workflows.",
        services: ["Web & Mobile", "UI/UX Design", "Consultancy"],
        metrics: [
          { label: "Branches managed", value: "12" },
          { label: "Admin time saved", value: "-58%" },
          { label: "Payment errors", value: "-89%" },
          { label: "Staff onboarded", value: "140" },
        ],
      },
      {
        title: "Kitopia Lab",
        tagline: "Educational Commerce",
        built:
          "A conversion-focused commerce redesign that makes educational products easier to discover, purchase and trust on every screen.",
        services: ["Web Development", "UI/UX Design"],
        metrics: [
          { label: "Conversion rate", value: "+64%" },
          { label: "Bounce rate", value: "-28%" },
          { label: "Avg. order value", value: "+19%" },
          { label: "LCP", value: "1.4s" },
        ],
      },
      {
        title: "Sigma",
        tagline: "Medical Learning Platform",
        built:
          "A protected premium learning environment organizing references, video lessons and assessments for medical and dental students.",
        services: ["LMS Development", "AI Integration", "Consultancy"],
        metrics: [
          { label: "Protected hours", value: "1.2K" },
          { label: "Piracy reports", value: "-95%" },
          { label: "Exam completion", value: "88%" },
          { label: "Subscribers", value: "6.5K" },
        ],
      },
      {
        title: "NashAcademy",
        tagline: "High-Performance LMS",
        built:
          "A high-concurrency learning platform powered by global video delivery for fast, reliable education at scale.",
        services: ["Web Development", "LMS Architecture", "Testing"],
        metrics: [
          { label: "Peak concurrency", value: "9K" },
          { label: "Video start time", value: "0.8s" },
          { label: "Infra cost", value: "-34%" },
          { label: "Uptime", value: "99.95%" },
        ],
      },
      {
        title: "Perfect",
        tagline: "Engineering QA / ISO",
        built:
          "A digital quality-assurance system transforming inspections, compliance documentation and audit reporting into one controlled workflow.",
        services: ["Consultancy", "Web Development", "Testing"],
        metrics: [
          { label: "Audit prep time", value: "-70%" },
          { label: "Inspections / mo", value: "1.1K" },
          { label: "Compliance score", value: "98%" },
          { label: "Paper forms", value: "0" },
        ],
      },
      {
        title: "CEO Business School",
        tagline: "Course Sales Platform",
        built:
          "A course sales and delivery ecosystem designed to turn visitors into enrolled students and automate the entire journey.",
        services: ["Web Development", "UI/UX Design"],
        metrics: [
          { label: "Enrollment lift", value: "+82%" },
          { label: "Funnel steps", value: "3" },
          { label: "Refund rate", value: "-41%" },
          { label: "Automated emails", value: "24" },
        ],
      },
      {
        title: "Development Set",
        tagline: "Multi-Brand Tourism",
        built:
          "A family of distinct tourism websites sharing a scalable booking and content infrastructure beneath their individual identities.",
        services: ["Web Development", "UI/UX Design"],
        metrics: [
          { label: "Brands launched", value: "6" },
          { label: "Launch time", value: "-65%" },
          { label: "Bookings / mo", value: "2.3K" },
          { label: "Shared codebase", value: "1" },
        ],
      },
      {
        title: "Hope Team",
        tagline: "Real Estate CRM",
        built:
          "A focused CRM connecting leads, listings, follow-up automation and team reporting in a single trackable sales pipeline.",
        services: ["Consultancy", "Web Development"],
        metrics: [
          { label: "Lead response", value: "-73%" },
          { label: "Deals tracked", value: "4.8K" },
          { label: "Close rate", value: "+27%" },
          { label: "Agents", value: "60" },
        ],
      },
      {
        title: "The Best",
        tagline: "Educational E-Commerce",
        built:
          "A mobile-first educational book store built for fast browsing, ordering, inventory control and delivery tracking.",
        services: ["Web Development", "UI/UX Design"],
        metrics: [
          { label: "Mobile traffic", value: "78%" },
          { label: "Orders / mo", value: "5.1K" },
          { label: "Stock accuracy", value: "99%" },
          { label: "Delivery SLA", value: "48h" },
        ],
      },
      {
        title: "HEST ENGLIZY",
        tagline: "English Learning LMS",
        built:
          "A structured language-learning journey combining courses, assessment, subscriptions and progress tracking across devices.",
        services: ["LMS Development", "UI/UX Design", "Testing"],
        metrics: [
          { label: "Learners", value: "11K" },
          { label: "Course completion", value: "76%" },
          { label: "Renewals", value: "+38%" },
          { label: "Levels", value: "8" },
        ],
      },
      {
        title: "Mr. Ghoniem",
        tagline: "Healthcare Booking Suite",
        built:
          "A patient-first booking and records suite unifying appointments, reminders and clinical notes across multiple clinic branches.",
        services: ["Web & Mobile", "UI/UX Design", "Consultancy"],
        metrics: [
          { label: "Bookings / mo", value: "3.7K" },
          { label: "No-shows", value: "-44%" },
          { label: "Branches", value: "9" },
          { label: "Setup time", value: "2 wk" },
        ],
      },
      {
        title: "Dr. Hesham",
        tagline: "Fleet Operations Platform",
        built:
          "A live operations platform for dispatch, driver tracking and delivery proof, replacing spreadsheets with one real-time control room.",
        services: ["Web Development", "LMS Architecture", "Testing"],
        metrics: [
          { label: "Deliveries / day", value: "1.9K" },
          { label: "Dispatch time", value: "-52%" },
          { label: "Drivers", value: "210" },
          { label: "Uptime", value: "99.9%" },
        ],
      },
    ],
    /** Long-form narrative, generated per case study so each language reads naturally. */
    overview: (title: string, built: string) =>
      `${built} We partnered with ${title} end-to-end, from discovery and product architecture through interface design, engineering and post-launch iteration, shipping a platform their team can operate confidently every day.`,
    challenge: (title: string) =>
      `${title} was operating across disconnected tools that slowed their team down: manual workflows, inconsistent data and an experience that could not keep pace with growing demand. Every new user added friction instead of value.`,
    solution: (services: string[]) =>
      `We designed a single coherent system around the real day-to-day journey, a clear information architecture, a fast and accessible interface, and a resilient backend covering ${services.join(", ").toLowerCase()}. Everything was built to scale without adding operational overhead.`,
    outcome: (title: string) =>
      `The result is a measurably faster, calmer product: fewer support requests, higher completion and a foundation the team keeps building on. ${title} now runs its core operations on one platform.`,
  },

  // ── Contact page ─────────────────────────────────────────────────────────
  contact: {
    eyebrow: "Get In Touch",
    heroPhrase: "LET'S TAKE THE NEXT STEP TOGETHER",
    heroSub:
      "Whether you're an educator, a startup founder, or running a growing company, tell us where you are, and we'll help you shift up.",
    form: {
      name: "Name",
      namePlaceholder: "John Doe",
      email: "Email",
      emailPlaceholder: "john@example.com",
      company: "Company (Optional)",
      companyPlaceholder: "Acme Inc",
      service: "I'm interested in",
      servicePlaceholder: "Select an option",
      serviceOptions: {
        lms: "LMS for Schools/Teachers/Trainers",
        website: "Website Development",
        mobile: "Mobile App Development",
        uiux: "UI/UX Design",
        erp: "ERP / Digital Transformation",
      },
      budget: "Budget Range",
      budgetPlaceholder: "Select budget",
      budgetOptions: {
        under10k: "Under $10k",
        "10k25k": "$10k – $25k",
        "25k50k": "$25k – $50k",
        "50k100k": "$50k – $100k",
        "100kPlus": "$100k+",
      },
      details: "Project Details",
      detailsPlaceholder: "Tell us about your goals, timeline, and what you're trying to achieve.",
      submit: "Let's Shift Up! →",
      submitting: "Sending…",
    },
    validation: {
      name: "Name must be at least 2 characters",
      email: "Invalid email address",
      service: "Please select a service",
      details: "Please provide more details",
      budget: "Please select a budget range",
    },
    toast: {
      successTitle: "Message Sent!",
      successBody: "We'll get back to you within 24 hours.",
      errorTitle: "Error",
      errorBody: "Something went wrong. Please try again.",
      networkBody: "Could not reach the server. Please try again.",
    },
    info: {
      heading: "Direct Contact",
      emailLabel: "Email",
      emailValue: "info@shiftup-solutions.com",
      locationLabel: "Location",
      locationValue: "El Shorouk City, Cairo, Egypt",
      responseLabel: "Response Time",
      responseValue: "Within 24 Hours",
      socials: "Socials",
      available: "Currently accepting new projects",
    },
    faq: {
      eyebrow: "Answers",
      heading: "Frequently Asked Questions",
      items: [
        {
          q: "What services does Shift Up provide?",
          a: "We provide end-to-end software solutions including Learning Management Systems (LMS), web and mobile applications, ERP systems, MVP development, and custom software tailored to each project's needs.",
        },
        {
          q: "Do you offer ready-made or custom LMS solutions?",
          a: "We offer both. We can customize an existing LMS solution to fit your needs or build a fully custom learning platform from scratch when your project requires unique features or experiences.",
        },
        {
          q: "Can I work with you if I only have an idea?",
          a: "Absolutely. You don't need technical knowledge or complete requirements to get started. We help turn your idea into clear requirements, define the essential features, and choose the right technical approach before development begins.",
        },
        {
          q: "How much does a project cost?",
          a: "There is no fixed price because every project differs in scope, requirements, and features. Once we understand your idea and project scope, we provide a clear proposal tailored to your needs.",
        },
        {
          q: "Do you only work with educators and educational organizations?",
          a: "No. While we have strong expertise in LMS and educational platforms, we also work with businesses, startups, and entrepreneurs who need an MVP, custom system, or complete digital product.",
        },
        {
          q: "Can you build an MVP for my startup?",
          a: "Yes. We help identify the essential features for your first release and build an MVP that can be tested and evolved, allowing you to launch, gather real feedback, and grow from there.",
        },
        {
          q: "Can my system grow and have new features added later?",
          a: "Yes. We build solutions with scalability and future development in mind, allowing new features and capabilities to be added as your business grows and your needs evolve.",
        },
        {
          q: "Do you provide support after launch?",
          a: "Yes. Our work doesn't have to end at launch. We provide ongoing support, maintenance, updates, and further development based on your project's needs.",
        },
        {
          q: "Does Shift Up work with clients outside Egypt?",
          a: "Yes. Although we're based in El Shorouk City, Egypt, we can work with clients and projects anywhere and collaborate remotely throughout the entire development process.",
        },
        {
          q: "How do I start my project with Shift Up?",
          a: "Start by getting in touch and sharing your idea, even if it's still at an early stage. We'll discuss your goals and requirements and help you define the right steps to turn your idea into a real product.",
        },
      ],
    },
    closing: "Every message is the beginning of a new collaboration, let's shift up, together!",
  },

  // ── Case studies page (src/pages/CaseStudies.tsx) ────────────────────────
  caseStudiesPage: {
    heroEyebrow: "The Shift Sphere",
    heroTitleA: "Work that",
    heroTitleB: "shifts",
    heroCaption: "Platforms, apps and systems we built to move businesses forward.",
    heroP1:
      "At Shift Up, every project starts with a clear goal: build a system that works, scales, and supports the people using it every day.",
    heroP2:
      "From LMS platforms and AI-powered learning tools to ERP systems, mobile apps, and multi-brand websites, our work is not just about development. It’s about creating digital ecosystems that make operations smarter, experiences smoother, and growth easier.",
    heroCta: "Download Full Portfolio",
    heroCtaAria: "Download Shift Up Full Portfolio PDF",
    selectedEyebrow: "Selected Work",
    selectedTitleA: "Five Projects.",
    selectedTitleB: "One Shift.",
    selectedDesc:
      "A selection of projects that represent how we approach products, platforms, and digital experiences.",
    allEyebrow: "The Complete Work",
    allTitleA: "Everything We’ve",
    allTitleB: "Built.",
    allDesc:
      "Explore the full collection of digital products, platforms, experiences, and systems we’ve designed and developed.",
    viewCaseStudy: "View Case Study",
  },

  // ── Section headings ─────────────────────────────────────────────────────
  headings: {
    clients: {
      eyebrow: "Our Partners",
      lead: "Our",
      accent: "Partners",
      supporting: "Trusted by teams building what's next together.",
    },
    benefits: {
      eyebrow: "Why Shift Up",
      lead: "Your",
      accent: "Secret Weapon",
      supporting: "Built Around You. Designed to Scale.",
    },
    engine: { eyebrow: "Our process", lead: "How We", accent: "Build" },
    services: { eyebrow: "What we build", lead: "Our", accent: "Services" },
    work: { eyebrow: "Selected projects", lead: "Selected", accent: "Work" },
    testimonials: { eyebrow: "Client voices", lead: "What Clients", accent: "Say" },
    faq: {
      eyebrow: "Good to know",
      lead: "Frequently Asked",
      accent: "Questions",
      supporting: "Everything founders and teams usually ask us before a project starts.",
    },
  },

  // ── 404 ──────────────────────────────────────────────────────────────────
  notFound: {
    title: "404 Page Not Found",
    body: "The page you're looking for doesn't exist or has been moved.",
    back: "Back to home",
  },
};

/**
 * Deliberately NOT `as const`: widening to `string` is what lets `ar.ts`
 * declare `const ar: Dictionary` and get a missing/extra-key check without
 * demanding the Arabic strings be identical literals to the English ones.
 */
export type Dictionary = typeof en;
