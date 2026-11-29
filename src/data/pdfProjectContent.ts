export type ProjectLocale = "en" | "ar";

export interface PdfProjectContent {
  title: string;
  tagline: string;
  overview: string;
  challenge: string;
  solution: string;
  features: string[];
  services: string[];
  outcome: string;
}

export const PDF_PROJECT_CONTENT: Record<ProjectLocale, PdfProjectContent[]> = {
  en: [
    {
      title: "Sherbini's Academy",
      tagline: "AI-Powered Education Platform",
      overview:
        "A scalable education platform developed to support one of Egypt's leading mathematics teachers, Omar El Sherbiny, in managing content, students, educational support, and performance tracking from a single platform.",
      challenge:
        "The teacher needed a platform to organize his work and simplify student, content, and follow-up management instead of relying on traditional methods and losing time to daily administration.",
      solution:
        "A complete LMS experience across web and mobile, supported by AI, smart assessments, student dashboards, clear parent visibility, and performance analytics.",
      features: [
        "AI-powered learning assistant",
        "Smart testing and assessment system",
        "Student progress tracking",
        "Parent follow-up tools",
        "Multi-teacher content management",
        "Automated performance reports and analytics",
      ],
      services: [
        "LMS Development",
        "Web Development",
        "Mobile Development",
        "AI Integration",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A scalable learning experience that keeps students more connected, supported, and engaged beyond the classroom.",
    },
    {
      title: "Sherbo Assistant",
      tagline: "Smart Mobile Learning Assistant",
      overview:
        "An educational mobile app that helps students study, revise, and solve questions at any time.",
      challenge:
        "Students needed a complete self-learning experience that could support explanations, revision, and homework through one digital journey.",
      solution:
        "A standalone AI-powered mobile app that provides explanations, revision support, homework assistance, and self-learning guidance.",
      features: [
        "Instant educational answers",
        "Step-by-step explanations",
        "Homework and revision support",
        "Mobile-first experience",
        "24/7 study assistant",
        "AI-assisted learning guidance",
      ],
      services: [
        "Mobile Development",
        "Artificial Intelligence",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "An always-available self-learning companion that gives students fast, practical support wherever they study.",
    },
    {
      title: "Bit W Byte",
      tagline: "Interactive Coding and AI Learning Platform for Children",
      overview:
        "A learning platform focused on coding, artificial intelligence, and technology skills for children and teenagers through live classes with instructors.",
      challenge:
        "The academy needed to manage a live, interactive learning experience in one system, with flexible payments, accurate student follow-up, and a foundation ready for future growth.",
      solution:
        "A custom LMS for live education that combines streaming, real-time interaction, and student tracking with flexible sales models for each educational program.",
      features: [
        "Interactive live classes",
        "Live instructor-student interaction",
        "Flexible payment systems",
        "Attendance and progress tracking",
        "One place for instructors and parents to manage everything",
      ],
      services: [
        "LMS Development",
        "Web Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A unified live-learning experience that makes classes easier to operate and more engaging for students and parents.",
    },
    {
      title: "Big Hero",
      tagline: "Integrated Management System for Education Organizations",
      overview:
        "A company that provides courses for children in artificial intelligence and robotics.",
      challenge:
        "Operations were fragmented across different tools for attendance, payments, instructor management, and communication, making control difficult and reducing operating efficiency.",
      solution:
        "A centralized management system designed around educational operations, connecting academic and administrative workflows in one secure platform.",
      features: [
        "Human resources and attendance management",
        "Employee check-in and check-out tracking",
        "Payroll and lateness calculations",
        "Student attendance tracking",
        "Parent notifications",
        "Internal chat and communication tools",
        "Full access and information control",
        "One place to manage everything",
      ],
      services: [
        "Web Development",
        "Mobile Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A connected operational system that brings academic, administrative, and communication workflows together in one place.",
    },
    {
      title: "Kitopia Lab",
      tagline: "A Clearer Educational Commerce Experience",
      overview: "A company selling physical products such as books, tools, and equipment.",
      challenge:
        "The digital experience needed to communicate the value of educational products clearly, help parents understand the difference between products and kits, and explain the learning journey each one provides.",
      solution:
        "A clearer, better-organized educational e-commerce experience connecting product discovery with educational value and simplifying the journey from browsing to placing an order.",
      features: [
        "Modern visual language aligned with the brand",
        "Simpler product presentation",
        "More interactive educational content",
        "Comfortable mobile experience",
        "Products and lessons brought together in one experience",
      ],
      services: [
        "Web Development",
        "E-commerce Experience",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A more understandable commerce journey that helps families discover, compare, and purchase educational products with confidence.",
    },
    {
      title: "Sigma",
      tagline: "Premium Medical Learning Platform",
      overview: "A medical education platform designed for medical and dental students in Egypt.",
      challenge:
        "Academic content, references, videos, assessments, communication, and content protection needed to be organized inside one complete experience.",
      solution:
        "A specialized medical LMS that organizes learning content, protects access, supports interaction, and provides a flexible foundation for growth.",
      features: [
        "Specialized medical and educational content",
        "Educational video system",
        "Simple student-level measurement",
        "Student communication and question support",
        "AI-powered educational support",
        "Subscription and installment systems",
        "Protection against unauthorized lesson use",
      ],
      services: [
        "LMS Development",
        "Web Development",
        "Mobile Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
        "AI Integration",
      ],
      outcome:
        "A protected medical learning environment that makes dense academic content easier to access, follow, and manage.",
    },
    {
      title: "NashAcademy",
      tagline: "High-Performance Education Platform",
      overview: "A high-performance education platform.",
      challenge:
        "The platform needed to remain stable and scalable while supporting fast streaming, strong content protection, flexible payments, and growing numbers of users without compromising the learning experience.",
      solution:
        "A high-performance LMS architecture integrated with secure streaming, prepared for growth, and optimized for stronger speed, stability, and content protection.",
      features: [
        "High-quality, high-performance video delivery",
        "Screen-recording protection",
        "Secure access management",
        "Quizzes and dynamic question bank",
        "One place for students and administrators to manage everything",
        "Flexible payment systems",
        "Scalable technical architecture",
      ],
      services: [
        "LMS Development",
        "Web Development",
        "Mobile Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A faster, more resilient learning platform built to protect content and keep performance steady as usage grows.",
    },
    {
      title: "Perfect",
      tagline: "Engineering Quality and ISO Testing System",
      overview: "An engineering quality-testing and ISO certification system.",
      challenge:
        "Equipment testing and operational inspection needed to be standardized while preserving diagnostic accuracy and producing clear, organized quality certificates and technical reports for every component.",
      solution:
        "A digital quality-management system that organizes inspections, equipment tracking, engineering calculations, reports, and certificates.",
      features: [
        "Equipment tracking and registration",
        "Barcode tracking",
        "Organized inspection and testing steps",
        "Automated engineering calculations",
        "Ready-to-use reports and certificates",
        "Multi-company management",
        "Field-operation tracking",
      ],
      services: ["Web Development", "UI/UX Design", "Software Testing", "Software Consultancy"],
      outcome:
        "A controlled quality workflow that improves inspection accuracy and keeps certificates, calculations, and field operations organized.",
    },
    {
      title: "CEO Business School",
      tagline: "Training Course Sales and Enrollment Platform",
      overview:
        "A platform for selling, enrolling in, and following up on training courses designed to spread awareness and improve the administrative system.",
      challenge:
        "The digital journey needed to help students move clearly from discovering a program to registration and payment without complicated steps or confusion during purchase.",
      solution:
        "A course sales and enrollment system that simplifies the buying journey, clarifies program value, and reduces registration steps.",
      features: [
        "Simplified enrollment journey",
        "Organized program sales pages",
        "Immediate content access after payment",
        "Flexible purchase models and access levels",
        "Discounts and promotional codes",
        "Sales and conversion tracking",
        "Protected content access",
      ],
      services: [
        "Software Consultancy",
        "Software Maintenance",
        "Web Development",
        "UI/UX Optimization",
      ],
      outcome:
        "A clearer course-sales experience that reduces friction between program discovery, registration, payment, and content access.",
    },
    {
      title: "Development Set",
      tagline: "Multi-Brand Tourism Website System",
      overview:
        "A system of websites for multi-brand tourism companies managing more than one tourism brand for different audiences and markets.",
      challenge:
        "Managing multiple tourism brands on separate systems created administrative confusion and weakened the user experience.",
      solution:
        "A high-performance website system for tourism and travel companies that supports multiple brands, improves SEO, raises conversion, and enables fast expansion.",
      features: [
        "Multi-brand architecture",
        "Independent identity for each website",
        "Conversion-focused user journey",
        "Organized presentation of trips and inquiries",
        "Fast browsing and navigation",
        "Search-engine-friendly platform access",
        "Simple mobile experience",
        "Easy addition of new brands",
      ],
      services: ["Web Development", "UI/UX Design", "SEO-Ready Structure", "Software Consultancy"],
      outcome:
        "A scalable multi-brand foundation that keeps each tourism identity distinct while sharing a faster, more manageable platform.",
    },
    {
      title: "Hope Team",
      tagline: "Real Estate Sales CRM",
      overview: "A CRM for real estate sales management.",
      challenge:
        "Leads, sales, properties, and sales-stage follow-up needed to be organized inside one clear workflow instead of being spread across separate tools.",
      solution:
        "A custom CRM for the real estate sector that organizes leads, sales, and properties while coordinating work across the team.",
      features: [
        "Prospective customer management",
        "Sales-stage tracking",
        "Sales-team performance follow-up",
        "Task distribution",
        "Property management",
        "Internal team coordination",
        "Real-time view of sales activity",
      ],
      services: [
        "CRM Development",
        "Web Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A single sales workflow that gives the team clearer ownership of leads, properties, follow-up, and performance.",
    },
    {
      title: "The Best",
      tagline: "Educational Book Commerce Platform",
      overview:
        "An educational platform that builds children’s foundations from the beginning through educational books.",
      challenge:
        "The business needed to manage physical and digital educational book sales on one platform while protecting brand identity, customer data, and the buying journey.",
      solution:
        "A custom e-commerce store for educational publishers that manages book presentation, digital access, orders, and direct sales.",
      features: [
        "Professional book pages",
        "Physical and digital book sales",
        "Direct purchase journey",
        "Search-engine-friendly platform access",
        "Order and delivery management",
        "Simple mobile browsing and payment experience",
      ],
      services: [
        "Web Development",
        "E-commerce Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A focused educational bookstore experience that connects discovery, purchase, digital access, and delivery management.",
    },
    {
      title: "HEST ENGLIZY",
      tagline: "English Learning Platform for Secondary Students",
      overview:
        "An education platform specialized in teaching English to secondary-school students.",
      challenge:
        "Lessons and learning content needed to be organized while giving students smooth access across web and mobile through one system.",
      solution:
        "An integrated LMS with a dedicated mobile app that lets students access lessons, resources, and learning content at any time and from anywhere.",
      features: [
        "Organized lessons and content",
        "Dedicated mobile app",
        "Student progress tracking",
        "Access from any device",
        "Easy access to learning resources",
      ],
      services: [
        "LMS Development",
        "Web Development",
        "Mobile Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A connected web-and-mobile learning journey that makes English lessons and resources available wherever students need them.",
    },
    {
      title: "Mr. Ghoniem",
      tagline: "High-School Education Platform",
      overview:
        "A geography, economics, and history teacher for third-year secondary students with more than 25 years of teaching experience.",
      challenge:
        "He needed a complete digital system to deliver educational content and manage the student experience more effectively through a student app and an administrative dashboard.",
      solution:
        "An integrated education platform with a student application and an administrative dashboard for organized learning, content management, student management, and educational follow-up from one place.",
      features: [
        "Complete student and subject management",
        "Organized lectures and learning content",
        "Varied interactive homework",
        "Tests and quizzes to measure understanding",
        "Student submission and result tracking",
        "Simple, intelligent education management",
      ],
      services: [
        "LMS Development",
        "Web Development",
        "Mobile Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A structured teaching system that gives the educator one clear view of content, students, assignments, and results.",
    },
    {
      title: "Dr. Hesham",
      tagline: "Medical Education Personal Brand",
      overview:
        "Dr. Hesham Esmat is a physician and lecturer in medical sciences and biology who creates accessible educational content for medical-college and pre-medical students.",
      challenge:
        "He needed a strong personal brand that reflected his expertise and position in medical education while unifying how he and his content appeared to his audience.",
      solution:
        "A complete personal-branding strategy that established a clear, distinctive identity and a unified style for his presence and content, strengthening his digital presence and connection with his audience.",
      features: [
        "Specialized medical and educational content",
        "Educational video system",
        "Simple student-level measurement",
        "Student communication and question support",
        "AI-powered educational support",
        "Subscription and installment systems",
        "Protection against unauthorized lesson use",
      ],
      services: [
        "LMS Development",
        "Web Development",
        "Mobile Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A unified and credible digital presence that makes Dr. Hesham’s expertise easier to recognize, access, and follow.",
    },
    {
      title: "CEO Entrepreneurs Institute",
      tagline: "Management and Entrepreneurship Training Institute",
      overview:
        "A training institution specializing in management and entrepreneurship that provides professional programs and certificates for professionals and business owners.",
      challenge:
        "The institution needed a stronger digital presence through a complete website and dashboard for managing programs, courses, and students, while making registration and learning-content access easier.",
      solution:
        "A complete website with an administrative dashboard for presenting programs, courses, and certificates, managing students and content, and providing trainees with an organized, easy digital experience.",
      features: [
        "Academic program and course management",
        "Complete educational content and lectures",
        "Academic tests, assignments, and assessments",
        "Live courses and a complete timetable",
        "Academic progress and achievement tracking",
        "Certificate and grade management",
        "Transaction and payment management",
        "Unified dashboard for education management",
      ],
      services: [
        "LMS Development",
        "Web Development",
        "UI/UX Design",
        "Software Testing",
        "Software Consultancy",
      ],
      outcome:
        "A clear digital foundation for delivering professional training, managing learners, and growing the institute’s program portfolio.",
    },
  ],
  ar: [
    {
      title: "Sherbini's Academy",
      tagline: "منظومة تعليم مدعومة بالذكاء الاصطناعي",
      overview:
        "منظومة تعليمية قابلة للتوسع، طُوّرت لدعم واحد من أبرز مدرّسي الرياضيات في مصر، عمر الشربيني، في إدارة المحتوى والطلاب والدعم التعليمي وتتبع الأداء من منصة واحدة.",
      challenge:
        "كان المدرّس بحاجة إلى منصة تنظّم عمله وتسهّل إدارة الطلاب والمحتوى والمتابعة، بدل الاعتماد على الطرق التقليدية وإهدار الوقت في التفاصيل والإدارة اليومية.",
      solution:
        "منظومة LMS متكاملة بتجربة ويب وجوال، مدعومة بالذكاء الاصطناعي والاختبارات الذكية ولوحات تحكم للطلاب ورؤية واضحة لأولياء الأمور وتحليلات للأداء والمستوى.",
      features: [
        "مساعد تعليمي بالذكاء الاصطناعي",
        "نظام اختبارات وتقييمات ذكية",
        "متابعة تقدم الطلاب",
        "أدوات متابعة لأولياء الأمور",
        "إدارة محتوى لأكثر من مدرّس",
        "تقارير وتحليلات أداء آلية",
      ],
      services: [
        "تطوير منصات LMS",
        "تطوير الويب",
        "تطوير تطبيقات الجوال",
        "دمج الذكاء الاصطناعي",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome:
        "تجربة تعليمية قابلة للتوسع تجعل الطلاب أكثر ارتباطًا ودعمًا وتفاعلًا خارج حدود الحصة.",
    },
    {
      title: "Sherbo Assistant",
      tagline: "مساعد تعليمي ذكي على الجوال",
      overview: "تطبيق جوال تعليمي يساعد الطلاب أثناء المذاكرة والمراجعة أو حل الأسئلة في أي وقت.",
      challenge:
        "كانت هناك حاجة إلى تجربة تعلم ذاتي متكاملة تساعد الطلاب في الشروحات والمراجعات وحل الواجبات من خلال تجربة رقمية واحدة.",
      solution:
        "تم تصميم وتطوير تطبيق جوال مستقل مدعوم بالذكاء الاصطناعي يقدم الشروحات والمراجعات ومساعدة الواجبات ودعم التعلم الذاتي.",
      features: [
        "إجابات تعليمية فورية",
        "شرح خطوة بخطوة",
        "دعم في الواجبات والمراجعة",
        "تصميم مناسب للاستخدام عبر الهاتف",
        "مساعد مذاكرة متاح 24/7",
        "إرشاد تعليمي بمساعدة الذكاء الاصطناعي",
      ],
      services: [
        "تطوير تطبيقات الجوال",
        "الذكاء الاصطناعي",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "مساعد تعلم ذاتي متاح دائمًا يمنح الطلاب دعمًا سريعًا وعمليًا أينما يذاكرون.",
    },
    {
      title: "Bit W Byte",
      tagline: "منصة تعليم تفاعلي للبرمجة والذكاء الاصطناعي للأطفال",
      overview:
        "منصة تعليمية متخصصة في تعليم البرمجة والذكاء الاصطناعي والمهارات التكنولوجية للأطفال والمراهقين من خلال حصص مباشرة مع مدربين.",
      challenge:
        "كانت هناك صعوبة في إدارة تجربة تعليمية مباشرة ومتفاعلة على نظام واحد، مع الحاجة إلى نظام دفع مرن ومتابعة دقيقة للطلاب وبنية قادرة على استيعاب التوسع المستقبلي.",
      solution:
        "تم تصميم وتطوير نظام LMS مخصص للتعليم المباشر يجمع بين البث المباشر والتفاعل الفوري ومتابعة الطلبة، مع نماذج بيع مرنة تناسب طبيعة كل برنامج تعليمي.",
      features: [
        "فصول مباشرة تفاعلية",
        "تفاعل مباشر بين المدرب والطالب",
        "أنظمة دفع مرنة",
        "متابعة الحضور والتقدم",
        "إدارة كل شيء من مكان واحد للمدربين وأولياء الأمور",
      ],
      services: [
        "تطوير منصات LMS",
        "تطوير الويب",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "تجربة تعليم مباشر موحّدة تجعل تشغيل الحصص أسهل وتزيد تفاعل الطلاب وأولياء الأمور.",
    },
    {
      title: "Big Hero",
      tagline: "نظام إدارة متكامل للكيانات التعليمية",
      overview: "شركة متخصصة في تقديم كورسات للأطفال في مجالات الذكاء الاصطناعي والروبوتكس.",
      challenge:
        "توزعت العمليات على أنظمة وأدوات مختلفة، من الحضور والمدفوعات إلى إدارة المدرسين والتواصل، مما صعّب التحكم في العمليات وأثر على كفاءة التشغيل.",
      solution:
        "تم تصميم وتطوير نظام إدارة مركزي يناسب طبيعة التشغيل داخل الكيانات التعليمية ويربط بين العمليات الأكاديمية والإدارية في منصة واحدة آمنة.",
      features: [
        "إدارة الموارد البشرية والحضور",
        "تتبع مواعيد دخول وخروج الموظفين",
        "حساب الرواتب والتأخيرات",
        "متابعة حضور الطلاب",
        "إشعارات لأولياء الأمور",
        "شات داخلي وأدوات تواصل",
        "تحكم كامل في الوصول والمعلومات",
        "إدارة كل شيء من مكان واحد",
      ],
      services: [
        "تطوير الويب",
        "تطوير تطبيقات الجوال",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "نظام تشغيل مترابط يجمع العمليات الأكاديمية والإدارية والتواصلية في مكان واحد.",
    },
    {
      title: "Kitopia Lab",
      tagline: "تجربة تجارة تعليمية أكثر وضوحًا",
      overview: "شركة تبيع منتجات فعلية مثل الكتب والأدوات والمعدات.",
      challenge:
        "كانت هناك صعوبة في تقديم تجربة رقمية توضّح قيمة المنتجات التعليمية بشكل كافٍ وتساعد أولياء الأمور على فهم الفرق بين كل منتج وكل كيت والرحلة التعليمية التي يقدمها.",
      solution:
        "تم تصميم وتطوير تجربة E-commerce تعليمية أوضح ومنظمة تربط بين اكتشاف المنتج وفهم قيمته التعليمية وتسهّل رحلة الشراء من التصفح حتى إتمام الطلب.",
      features: [
        "شكل عصري يعكس هوية العلامة",
        "طريقة أسهل لعرض المنتجات",
        "محتوى تعليمي أكثر تفاعلية",
        "استخدام مريح عبر الهاتف",
        "تجميع المنتجات والدروس في تجربة واحدة",
      ],
      services: [
        "تطوير الويب",
        "تجربة التجارة الإلكترونية",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome:
        "رحلة تجارة أوضح تساعد العائلات على اكتشاف المنتجات التعليمية ومقارنتها وشرائها بثقة.",
    },
    {
      title: "Sigma",
      tagline: "منصة تعليم طبي بريميوم",
      overview: "منصة تعليم طبي مصممة لطلاب الطب والأسنان في مصر.",
      challenge:
        "كانت هناك صعوبة في تنظيم المحتوى الأكاديمي والمراجع والفيديوهات والتقييمات والتواصل وحماية المحتوى داخل تجربة واحدة متكاملة.",
      solution:
        "تم تصميم وتطوير منصة LMS متخصصة للتعليم الطبي تتيح عرض المحتوى بشكل منظم وحماية الوصول إليه ودعم التفاعل مع بنية مرنة قابلة للتوسع.",
      features: [
        "محتوى طبي وتعليمي متخصص",
        "نظام فيديوهات تعليمية",
        "قياس مستوى الطالب بسهولة",
        "التواصل مع الطلاب والإجابة على أسئلتهم",
        "دعم تعليمي بالذكاء الاصطناعي",
        "أنظمة اشتراك وتقسيط",
        "حماية الدروس من الاستخدام غير المصرح",
      ],
      services: [
        "تطوير منصات LMS",
        "تطوير الويب",
        "تطوير تطبيقات الجوال",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
        "دمج الذكاء الاصطناعي",
      ],
      outcome:
        "بيئة تعليم طبي محمية تجعل المحتوى الأكاديمي الكثيف أسهل في الوصول والمتابعة والإدارة.",
    },
    {
      title: "NashAcademy",
      tagline: "منصة تعليم عالية الأداء",
      overview: "منصة تعليمية عالية الأداء.",
      challenge:
        "كانت المنصة بحاجة إلى الاستقرار والقابلية للتوسع مع دعم Streaming سريع وحماية قوية للمحتوى وأنظمة دفع مرنة دون التأثير على تجربة التعلم مع زيادة عدد المستخدمين.",
      solution:
        "تم تصميم وتطوير بنية LMS عالية الأداء مدمجة مع Streaming آمن ومهيأة لدعم النمو وتحقيق سرعة واستقرار أعلى مع حماية المحتوى.",
      features: [
        "تشغيل فيديوهات بجودة وأداء عالٍ",
        "حماية ضد تسجيل الشاشة",
        "إدارة وصول آمنة",
        "Quizzes وبنك أسئلة ديناميكي",
        "إدارة كل شيء من مكان واحد للطلاب والإدارة",
        "أنظمة دفع مرنة",
        "بنية تقنية قابلة للتوسع",
      ],
      services: [
        "تطوير منصات LMS",
        "تطوير الويب",
        "تطوير تطبيقات الجوال",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "منصة تعليم أسرع وأكثر مرونة تحمي المحتوى وتحافظ على الأداء مع نمو الاستخدام.",
    },
    {
      title: "Perfect",
      tagline: "نظام اختبارات جودة هندسية وشهادات ISO",
      overview: "نظام اختبارات جودة هندسية وشهادات ISO.",
      challenge:
        "كانت هناك صعوبة في توحيد عمليات اختبار الأجهزة والفحص التشغيلي مع الحفاظ على دقة التشخيص وإصدار شهادات الجودة والتقارير الفنية بشكل واضح ومنظم لكل جهاز ومكوّن.",
      solution:
        "تم تصميم وتطوير منظومة رقمية لإدارة الجودة تنظّم الفحص وتتبع المعدات والحسابات الهندسية والتقارير والشهادات.",
      features: [
        "متابعة وتسجيل كل المعدات",
        "تتبع بالباركود",
        "خطوات فحص واختبار منظمة",
        "حسابات هندسية آلية",
        "تقارير وشهادات جاهزة",
        "إدارة أكثر من شركة",
        "تتبع عمليات ميدانية",
      ],
      services: [
        "تطوير الويب",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "سير عمل جودة منضبط يحسّن دقة الفحص وينظم الشهادات والحسابات والعمليات الميدانية.",
    },
    {
      title: "CEO Business School",
      tagline: "منصة بيع وتسجيل الكورسات التدريبية",
      overview: "منصة بيع وتسجيل كورسات تدريب وتأهيل ومتابعة بهدف نشر الوعي وتحسين النظام الإداري.",
      challenge:
        "كانت هناك صعوبة في تقديم تجربة رقمية واضحة وسهلة تساعد الطالب على الانتقال من اكتشاف البرنامج إلى التسجيل والدفع دون خطوات معقدة أو تشتت أثناء رحلة الشراء.",
      solution:
        "تم تصميم وتطوير منظومة بيع وتسجيل للكورسات لتبسيط رحلة الشراء وتوضيح قيمة البرامج وتقليل خطوات التسجيل.",
      features: [
        "رحلة تسجيل مبسطة",
        "صفحات بيع منظمة للبرامج",
        "دخول فوري للمحتوى بعد الدفع",
        "نماذج شراء مرنة ومستويات وصول",
        "خصومات وأكواد عروض",
        "متابعة المبيعات والتحويلات",
        "حماية الوصول للمحتوى",
      ],
      services: [
        "الاستشارات البرمجية",
        "صيانة البرمجيات",
        "تطوير الويب",
        "تحسين واجهات وتجربة المستخدم",
      ],
      outcome:
        "تجربة بيع كورسات أوضح تقلل الاحتكاك بين اكتشاف البرنامج والتسجيل والدفع والوصول إلى المحتوى.",
    },
    {
      title: "Development Set",
      tagline: "منظومة مواقع سياحية متعددة العلامات",
      overview:
        "منظومة مواقع لشركات سياحة متعددة البراندات تدير أكثر من براند سياحي يستهدف جماهير وأسواقًا مختلفة.",
      challenge:
        "كانت إدارة أكثر من براند سياحي على أنظمة مختلفة تسبب لخبطة في الإدارة وتضعف تجربة المستخدم.",
      solution:
        "تم تصميم وتطوير منظومة مواقع عالية الأداء لشركات السياحة والسفر تدعم تعدد البراندات وتحسين SEO ورفع معدلات التحويل والتوسع السريع.",
      features: [
        "بنية متعددة العلامات",
        "هوية مستقلة لكل موقع",
        "رحلة مستخدم موجهة للتحويل",
        "عرض منظم للرحلات والاستفسارات",
        "سرعة في التصفح والتنقل",
        "سهولة الوصول للمنصة من خلال محركات البحث",
        "استخدام بسيط وسهل من الموبايل",
        "سهولة إضافة براندات جديدة",
      ],
      services: [
        "تطوير الويب",
        "تصميم واجهات وتجربة المستخدم",
        "بنية جاهزة لمحركات البحث",
        "الاستشارات البرمجية",
      ],
      outcome:
        "قاعدة متعددة العلامات قابلة للتوسع تحافظ على استقلال كل هوية مع مشاركة منصة أسرع وأسهل في الإدارة.",
    },
    {
      title: "Hope Team",
      tagline: "CRM لإدارة المبيعات العقارية",
      overview: "نظام CRM لإدارة المبيعات العقارية.",
      challenge:
        "كانت هناك صعوبة في تنظيم الـ Leads والمبيعات والعقارات ومتابعة مراحل البيع ضمن Workflow واضح من مكان واحد.",
      solution:
        "تم تصميم وتطوير CRM مخصص للقطاع العقاري ينظم الـ Leads والمبيعات والعقارات وينسق العمل بين أفراد الفريق.",
      features: [
        "إدارة العملاء المحتملين",
        "تتبع مراحل البيع",
        "متابعة أداء فريق المبيعات",
        "توزيع المهام",
        "إدارة العقارات",
        "تنسيق داخلي للفريق",
        "رؤية لحظية لحركة المبيعات",
      ],
      services: [
        "تطوير CRM",
        "تطوير الويب",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "مسار مبيعات واحد يمنح الفريق رؤية أوضح للـ Leads والعقارات والمتابعة والأداء.",
    },
    {
      title: "The Best",
      tagline: "منصة تجارة إلكترونية للكتب التعليمية",
      overview: "منصة تعليمية متخصصة في تأسيس الأطفال من الصفر من خلال كتب تعليمية.",
      challenge:
        "كانت هناك صعوبة في إدارة بيع الكتب التعليمية الورقية والرقمية على منصة واحدة مع الحفاظ على هوية البراند وبيانات العملاء ورحلة البيع.",
      solution:
        "تم تصميم متجر إلكتروني مخصص لدور النشر التعليمية يدير عرض الكتب والوصول الرقمي والطلبات والبيع المباشر.",
      features: [
        "صفحات كتب احترافية",
        "بيع كتب ورقية ورقمية",
        "رحلة شراء مباشرة",
        "سهولة الوصول للمنصة من خلال محركات البحث",
        "إدارة الطلبات والتسليم",
        "تجربة موبايل سهلة للدفع والتصفح",
      ],
      services: [
        "تطوير الويب",
        "تطوير التجارة الإلكترونية",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "تجربة متجر تعليمي مركزة تربط بين الاكتشاف والشراء والوصول الرقمي وإدارة التوصيل.",
    },
    {
      title: "HEST ENGLIZY",
      tagline: "منصة تعليم اللغة الإنجليزية لطلاب المرحلة الثانوية",
      overview: "منصة تعليمية متخصصة في تدريس اللغة الإنجليزية لطلاب المرحلة الثانوية.",
      challenge:
        "كانت هناك صعوبة في تنظيم الدروس والمحتوى التعليمي وتوفير وصول سلس للطلاب عبر الويب والموبايل من خلال منظومة واحدة.",
      solution:
        "تم تصميم منظومة LMS متكاملة مع تطبيق موبايل مخصص تتيح للطلاب الوصول إلى الدروس والموارد والمحتوى التعليمي في أي وقت ومن أي مكان.",
      features: [
        "تنظيم الدروس والمحتوى",
        "تطبيق موبايل مخصص",
        "متابعة تقدم الطلاب",
        "الوصول للمنصة من أي جهاز",
        "سهولة الوصول للموارد التعليمية",
      ],
      services: [
        "تطوير منصات LMS",
        "تطوير الويب",
        "تطوير تطبيقات الجوال",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome:
        "رحلة تعلم متصلة عبر الويب والموبايل تجعل الدروس والموارد متاحة للطلاب أينما احتاجوها.",
    },
    {
      title: "أحمد غنيم",
      tagline: "منصة تعليمية لطلاب المرحلة الثانوية",
      overview:
        "مدرس جغرافيا واقتصاد وتاريخ للصف الثالث الثانوي بخبرة تمتد لأكثر من 25 عامًا في مجال التدريس.",
      challenge:
        "كان بحاجة إلى منظومة رقمية متكاملة تساعده على تقديم المحتوى التعليمي وإدارة تجربة الطلاب بشكل أكثر تنظيمًا من خلال تطبيق للطلاب وDashboard للإدارة والتحكم.",
      solution:
        "تم تصميم وتطوير منصة تعليمية متكاملة تضم تطبيقًا للطلاب وDashboard للإدارة لتوفير تجربة تعليمية منظمة وسهلة، مع إمكانية إدارة المحتوى والطلاب ومتابعة العملية التعليمية من مكان واحد.",
      features: [
        "إدارة كاملة للطلاب والمواد الدراسية",
        "محاضرات ومحتوى تعليمي منظم",
        "واجبات تفاعلية متنوعة",
        "اختبارات وكويزات لقياس الفهم",
        "متابعة تسليمات ونتائج الطلاب",
        "إدارة ذكية وسهلة للعملية التعليمية",
      ],
      services: [
        "تطوير منصات LMS",
        "تطوير الويب",
        "تطوير تطبيقات الجوال",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "نظام تدريس منظم يمنح المدرّس رؤية واضحة للمحتوى والطلاب والواجبات والنتائج.",
    },
    {
      title: "د. هشام عصمت",
      tagline: "بناء العلامة الشخصية في التعليم الطبي",
      overview:
        "دكتور هشام عصمت طبيب ومحاضر في مجال العلوم الطبية والبيولوجيا، يقدم محتوى تعليميًا مبسطًا لطلاب الكليات الطبية وطلاب مرحلة الـ Pre-Med.",
      challenge:
        "كان بحاجة إلى بناء Personal Branding قوي يعكس خبرته ومكانته في مجال التعليم الطبي ويوحّد هويته وطريقة ظهوره أمام جمهوره.",
      solution:
        "تم تطوير استراتيجية Personal Branding متكاملة شملت بناء هوية واضحة ومميزة وتطوير أسلوب موحد لظهوره ومحتواه بما يعزز حضوره الرقمي ويقوي ارتباطه بجمهوره.",
      features: [
        "محتوى طبي وتعليمي متخصص",
        "نظام فيديوهات تعليمية",
        "قياس مستوى الطلاب بسهولة",
        "التواصل مع الطلاب والإجابة على أسئلتهم",
        "دعم تعليمي بالذكاء الاصطناعي",
        "أنظمة اشتراك وتقسيط",
        "حماية الدروس من الاستخدام غير المصرح",
      ],
      services: [
        "تطوير منصات LMS",
        "تطوير الويب",
        "تطوير تطبيقات الجوال",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome: "حضور رقمي موحّد وموثوق يجعل خبرة د. هشام أسهل في التعرّف والوصول والمتابعة.",
    },
    {
      title: "CEO Entrepreneurs Institute",
      tagline: "مؤسسة تدريبية للإدارة وريادة الأعمال",
      overview:
        "مؤسسة تدريبية متخصصة في الإدارة وريادة الأعمال تقدم برامج تدريبية وشهادات احترافية للمهنيين ورجال الأعمال.",
      challenge:
        "كانت المؤسسة بحاجة إلى تطوير حضورها الرقمي من خلال موقع إلكتروني متكامل وDashboard لإدارة البرامج والدورات والطلاب مع تسهيل التسجيل والوصول إلى المحتوى التعليمي.",
      solution:
        "تم تصميم وتطوير موقع إلكتروني متكامل مع Dashboard إدارية لعرض البرامج والدورات والشهادات وإدارة الطلاب والمحتوى وتوفير تجربة رقمية منظمة وسهلة للمتدربين.",
      features: [
        "إدارة البرامج والكورسات الأكاديمية",
        "محتوى ومحاضرات تعليمية متكاملة",
        "اختبارات وواجبات وتقييمات أكاديمية",
        "Live Courses وجدول دراسي متكامل",
        "متابعة التقدم والإنجاز الأكاديمي",
        "إدارة الشهادات والدرجات",
        "إدارة المعاملات والمدفوعات",
        "لوحة تحكم موحدة لإدارة العملية التعليمية",
      ],
      services: [
        "تطوير منصات LMS",
        "تطوير الويب",
        "تصميم واجهات وتجربة المستخدم",
        "اختبار البرمجيات",
        "الاستشارات البرمجية",
      ],
      outcome:
        "أساس رقمي واضح لتقديم التدريب الاحترافي وإدارة المتعلمين وتنمية مجموعة برامج المؤسسة.",
    },
  ],
};
