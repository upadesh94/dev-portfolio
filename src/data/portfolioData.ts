export interface AbilityPillar {
  id: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  accentColor: string;
  lightAccentColor: string;
  orbitRadius: number;
  orbitSpeed: number;
  nodePosition: [number, number, number];
  skills: {
    name: string;
    category: string;
    highlight?: boolean;
  }[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle?: string;
  category: 'AI & Data' | 'Web & Full-Stack' | 'Mobile' | 'IoT & Systems';
  tags: string[];
  status: 'Implemented' | 'Active Exploration' | 'Prototype' | 'In Development' | 'Academic Project' | 'Concept';
  summary: string;
  highlights: string[];
  technologies: string[];
  image?: string;
  repoUrl?: string;
  note?: string;
  featured?: boolean;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  badge: string;
  scoreOrDetails: string;
  image: string;
  accent: string;
  lightAccent: string;
}

export interface TimelineItem {
  id: string;
  period: string;
  type: 'Education' | 'Sponsored Project' | 'Hackathon' | 'Hardware & Labs';
  title: string;
  organization: string;
  description: string;
  tags: string[];
  accent: string;
  lightAccent: string;
}

export const PROFILE = {
  name: 'Upadesh Gajanan Janjal',
  displayName: 'Upadesh Janjal',
  monogram: 'UJ',
  avatarImage: '/images/profile/avatar.webp',
  navAvatarImage: '/images/profile/avatar-nav.webp',
  portraitImage: '/images/profile/porfileImage.webp',
  headline: 'Final-Year AI & Data Science Engineering Student · Software Developer',
  heroHook:
    'Final-year AI & Data Science engineering student focused on AI/ML and full-stack software development. I build practical systems across intelligent applications, mobile development, and IoT.',
  shortBio:
    'I am a final-year Artificial Intelligence and Data Science engineering student at Maharashtra Institute of Technology, Chhatrapati Sambhaji Nagar. My work spans web applications, cross-platform mobile apps, RAG & machine learning prototypes, offline mesh communication concepts, and ESP32 smart-home automation.',
  extendedBio:
    'I enjoy the complete software engineering lifecycle — from understanding a problem and designing clean architecture to implementation, performance experimentation, and deployment. My core curiosity sits at the intersection of AI/ML, interactive web engineering, mobile development, cloud fundamentals, and cybersecurity.',
  location: 'Chhatrapati Sambhaji Nagar, Maharashtra, India',
  email: 'upadeshjanjal@gmail.com',
  github: 'https://github.com/upadesh94',
  linkedin: 'https://www.linkedin.com/in/upadesh-janjal-a533ba324/',
  resumeUrl: '/resume/Upadesh_Janjal_Resume.pdf',
  resumeFileName: 'Upadesh_Janjal_Resume.pdf',
  education: {
    institution: 'Maharashtra Institute of Technology (MIT), Chhatrapati Sambhaji Nagar',
    degree: 'Undergraduate Engineering (AI & Data Science)',
    branch: 'Artificial Intelligence and Data Science (AI & DS)',
    status: 'Final-Year Student · 7th Semester Completed (Dec 2026)',
    cgpa: '9.26',
    dates: 'Aug 2023 – Present',
    batch: 'A2',
  },
  careerObjective:
    'Seeking software development, AI/ML, data analytics, or full-stack engineering roles where I can apply my engineering foundation, ship meaningful products, and learn alongside experienced teams.',
  rolesOfInterest: [
    'Software Developer Intern',
    'AI / Machine Learning Intern',
    'Full-Stack Developer Intern',
    'Python Developer Intern',
    'Data Analyst Intern',
    'Web Developer Intern',
    'Android / Application Developer Intern',
  ],
};

export const ABILITY_PILLARS: AbilityPillar[] = [
  {
    id: 'ai-ds',
    title: 'AI, Machine Learning & Data Science',
    shortTitle: 'AI & Data',
    tagline: 'RAG pipelines, NLP, Computer Vision & Data Analytics',
    description:
      'Building grounded LLM workflows with Retrieval-Augmented Generation, agentic graphs, PyTorch vision classifiers, and structured data analysis.',
    accentColor: '#38BDF8',
    lightAccentColor: '#0284C7',
    orbitRadius: 2.3,
    orbitSpeed: 0.45,
    nodePosition: [2.1, 0.8, 0.6],
    skills: [
      { name: 'Python', category: 'Language', highlight: true },
      { name: 'RAG & Embeddings', category: 'GenAI', highlight: true },
      { name: 'LangGraph / Agentic AI', category: 'GenAI', highlight: true },
      { name: 'PyTorch', category: 'Deep Learning', highlight: true },
      { name: 'NLP & TF-IDF', category: 'ML' },
      { name: 'Scikit-learn', category: 'ML' },
      { name: 'TensorFlow', category: 'Deep Learning' },
      { name: 'Ollama (Local LLMs)', category: 'Tooling' },
      { name: 'Data Analytics & Colab', category: 'Data' },
    ],
  },
  {
    id: 'web-cloud',
    title: 'Full-Stack Web & Cloud Architecture',
    shortTitle: 'Web & Cloud',
    tagline: 'Interactive React, TypeScript, WebGL & Firebase Backends',
    description:
      'Crafting responsive frontends with React, TypeScript, Three.js, and FastAPI/Firebase backends backed by Docker & cloud fundamentals.',
    accentColor: '#818CF8',
    lightAccentColor: '#4F46E5',
    orbitRadius: 2.8,
    orbitSpeed: 0.35,
    nodePosition: [-2.0, 0.9, -0.7],
    skills: [
      { name: 'React & TypeScript', category: 'Frontend', highlight: true },
      { name: 'Three.js / R3F / Shaders', category: '3D & Motion', highlight: true },
      { name: 'JavaScript / HTML / CSS', category: 'Frontend', highlight: true },
      { name: 'Firebase & Firestore', category: 'Backend', highlight: true },
      { name: 'FastAPI & REST APIs', category: 'Backend' },
      { name: 'Docker & Compose', category: 'DevOps' },
      { name: 'AWS & Azure Fundamentals', category: 'Cloud' },
      { name: 'Prometheus & k6', category: 'Observability' },
    ],
  },
  {
    id: 'mobile',
    title: 'Mobile & Cross-Platform Apps',
    shortTitle: 'Mobile Apps',
    tagline: 'Expo, React Native, Android & Kotlin Multiplatform',
    description:
      'Designing accessible mobile experiences for Android and web with React Native, Expo, Redux Toolkit, and exploring Kotlin Multiplatform.',
    accentColor: '#2DD4BF',
    lightAccentColor: '#0D9488',
    orbitRadius: 3.2,
    orbitSpeed: 0.28,
    nodePosition: [1.6, -1.1, -1.2],
    skills: [
      { name: 'React Native & Expo', category: 'Cross-Platform', highlight: true },
      { name: 'Android Development', category: 'Native', highlight: true },
      { name: 'Java & Kotlin', category: 'Languages', highlight: true },
      { name: 'Redux Toolkit', category: 'State' },
      { name: 'React Navigation', category: 'Routing' },
      { name: 'Kotlin Multiplatform (KMP)', category: 'Exploration' },
      { name: 'Bluetooth & Wi-Fi P2P', category: 'Networking' },
    ],
  },
  {
    id: 'iot-security',
    title: 'IoT, Embedded & Cybersecurity',
    shortTitle: 'IoT & Sec',
    tagline: 'ESP32 Hardware Control, Sensors & Security Learning',
    description:
      'Connecting physical hardware to apps with ESP32 microcontrollers, relays, DHT11 sensors, PlatformIO, and continuous cybersecurity practice.',
    accentColor: '#F59E0B',
    lightAccentColor: '#D97706',
    orbitRadius: 2.5,
    orbitSpeed: 0.52,
    nodePosition: [-1.7, -0.9, 1.4],
    skills: [
      { name: 'ESP32 Microcontroller', category: 'Hardware', highlight: true },
      { name: 'C / C++ & PlatformIO', category: 'Embedded', highlight: true },
      { name: 'Relay & DHT11 / LCD', category: 'Hardware', highlight: true },
      { name: 'Wi-Fi Device Control', category: 'IoT' },
      { name: 'Kali Linux & Ethical Hacking', category: 'Security' },
      { name: 'Hack The Box / TryHackMe', category: 'Security' },
      { name: 'Git & GitHub', category: 'Workflow' },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'home-automation',
    title: 'Home Automation System',
    category: 'IoT & Systems',
    tags: ['ESP32', 'IoT', 'Android', 'Web Control'],
    status: 'Implemented',
    featured: true,
    image: '/images/projects/home-automation.webp',
    summary:
      'Smart-home automation built around an ESP32 controller integrating four-channel relay switching, DHT11 temperature/humidity sensing, LCD feedback, and dual web + Android interfaces.',
    highlights: [
      'ESP32 controller with 4-channel relay appliance switching (GPIO 25, 26, 32, 33)',
      'Real-time DHT11 temperature & humidity monitoring with LCD display',
      'Local Wi-Fi web interface and companion Android app integration',
      'Exploring remote Firebase synchronization and voice-assistant support',
    ],
    technologies: ['ESP32', 'Embedded C/C++', 'Wi-Fi', 'DHT11', 'LCD', 'Android', 'Firebase'],
    repoUrl: 'https://github.com/upadesh94/HomeAutomation',
    note: 'Core local relay, sensor, web, and Android control implemented; remote cloud/voice control in exploration.',
  },
  {
    id: 'quizmaster',
    title: 'QuizMaster',
    subtitle: 'Educational Quiz Application',
    category: 'Mobile',
    tags: ['EdTech', 'Expo', 'React Native', 'Firebase'],
    status: 'In Development',
    featured: true,
    image: '/images/projects/quizmaster.webp',
    summary:
      'Accessible educational quiz platform for school students and teachers, built for low-spec devices with chapter-wise daily quizzes and performance analytics.',
    highlights: [
      'Dedicated student and teacher workflows with teacher-managed accounts',
      'Chapter-wise daily quizzes with marks and quiz-date tracking',
      'Teacher dashboard featuring weekly insights and leaderboards',
    ],
    technologies: ['Expo', 'React Native', 'React Native Web', 'TypeScript', 'Firebase Auth', 'Firestore', 'Redux Toolkit'],
  },
  {
    id: 'linkora',
    title: 'Linkora',
    subtitle: 'Offline Secure Mesh Messaging Concept',
    category: 'Mobile',
    tags: ['Networking', 'Privacy', 'Android', 'P2P'],
    status: 'Concept',
    featured: true,
    image: '/images/projects/linkora.webp',
    summary:
      'Offline-first messaging concept enabling nearby device-to-device communication without relying on continuous internet connectivity.',
    highlights: [
      'Exploring Bluetooth and Wi-Fi-based nearby peer discovery',
      'Designed around private & group messaging with device identity',
      'Planned multi-hop message forwarding and end-to-end encryption research',
    ],
    technologies: ['Android', 'Java / Kotlin', 'Bluetooth', 'Wi-Fi Direct', 'Encryption Concepts'],
    repoUrl: 'https://github.com/upadesh94/Linkora',
  },
  {
    id: 'dineloop',
    title: 'DineLoop',
    subtitle: 'Restaurant Technology Platform',
    category: 'Mobile',
    tags: ['Product', 'KMP', 'QR / NFC'],
    status: 'Concept',
    image: '/images/projects/dineloop.webp',
    summary:
      'Product concept reimagining table-side dining through QR/NFC digital menus, shared table carts, loyalty rewards, and staff workflows.',
    highlights: [
      'QR/NFC instant menu discovery and customizable table orders',
      'Shared collaborative table cart and live order tracking',
      'Selected Kotlin Multiplatform (KMP) as the mobile engineering direction',
    ],
    technologies: ['Kotlin Multiplatform (KMP)', 'Mobile UI', 'Web Architecture'],
  },
  {
    id: 'farmer-nursery',
    title: 'Farmer Nursery Marketplace & Crop Guidance',
    category: 'AI & Data',
    tags: ['AgriTech', 'Marketplace', 'AI Guidance'],
    status: 'Concept',
    image: '/images/projects/farmer-nursery.webp',
    summary:
      'AgriTech academic concept connecting farmers with nearby nurseries for seasonal seedling pre-orders, disease alerts, and AI crop guidance.',
    highlights: [
      'Location-aware nursery discovery and seasonal seedling pre-ordering',
      'Community crop-disease reporting and localized alerts',
      'AI-assisted crop suitability and fertilizer recommendations',
    ],
    technologies: ['Firebase', 'Location Services', 'AI / ML', 'IoT Concepts'],
  },
  {
    id: 'gaai-rag',
    title: 'GAAI RAG Model',
    category: 'AI & Data',
    tags: ['Generative AI', 'RAG', 'LLMs', 'Python'],
    status: 'Active Exploration',
    featured: true,
    summary:
      'Retrieval-Augmented Generation pipeline exploring how language models pair semantic information retrieval with external knowledge sources for grounded, context-aware answers.',
    highlights: [
      'Document ingestion and chunking workflow for external knowledge bases',
      'Embedding-based retrieval feeding context into LLM prompts',
      'Focused on reducing hallucinations with source-grounded responses',
    ],
    technologies: ['Python', 'RAG', 'LLMs', 'Embeddings', 'Vector Retrieval'],
    repoUrl: 'https://github.com/upadesh94/GAAI_RAG_Model',
  },
  {
    id: 'chaosguard',
    title: 'ChaosGuard',
    subtitle: 'SIH 2026 Project Direction',
    category: 'Web & Full-Stack',
    tags: ['Reliability', 'DevOps', 'FastAPI', 'Gemini'],
    status: 'Prototype',
    featured: true,
    summary:
      'Smart India Hackathon 2026 prototype focused on resilience testing through controlled chaos scenarios, load generation, and observability dashboards.',
    highlights: [
      'Interactive React + Vite dashboard paired with a FastAPI control plane',
      'Containerized test orchestration using Docker Compose',
      'Load simulation with k6, metrics via Prometheus, and AI-assisted insights via Gemini',
    ],
    technologies: ['React', 'Vite', 'FastAPI', 'Docker Compose', 'k6', 'Prometheus', 'Gemini'],
  },
  {
    id: 'fake-job-detection',
    title: 'Fake Job Posting Detection',
    category: 'AI & Data',
    tags: ['Machine Learning', 'NLP', 'Classification'],
    status: 'Academic Project',
    summary:
      'Academic ML pipeline investigating fraudulent job advertisement detection across ~17,880 records and 18 structured & textual features.',
    highlights: [
      'Text preprocessing and TF-IDF feature extraction on job descriptions',
      'Structured salary parsing and exploratory data analysis',
      'Class-imbalance handling and sampling strategies for fraud classification',
    ],
    technologies: ['Python', 'NLP', 'TF-IDF', 'Scikit-learn', 'Pandas'],
  },
  {
    id: 'school-office-automation',
    title: 'School Office Automation System',
    subtitle: 'Sponsored Academic Project',
    category: 'Web & Full-Stack',
    tags: ['Web App', 'EdTech', 'Administration'],
    status: 'Academic Project',
    summary:
      'Sponsored academic project for Tuljabhavani Madhyamik Vidyalaya (Vasusaigaon) aimed at digitizing bonafide and transfer certificate workflows.',
    highlights: [
      'Streamlines manual paper-based certificate issuance and record lookup',
      'Designed with simplicity and reliability for a rural school office environment',
    ],
    technologies: ['Web Development', 'Database Design', 'Authentication'],
  },
  {
    id: 'pashu-mitra',
    title: 'Pashu Mitra',
    subtitle: 'PS25004 Vision Classification',
    category: 'AI & Data',
    tags: ['Computer Vision', 'PyTorch', 'YOLOv8m'],
    status: 'Prototype',
    summary:
      'Earlier computer-vision project direction tackling 41-class image classification paired with mobile client experimentation.',
    highlights: [
      '41-class image classification exploration with YOLOv8m and PyTorch',
      'Flask inference backend connected with Expo / React Native and Firebase',
    ],
    technologies: ['PyTorch', 'YOLOv8m', 'Flask', 'React Native / Expo', 'Firebase'],
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'nptel-ai-industrial',
    title: 'Artificial Intelligence in Industrial and Management Engineering',
    issuer: 'NPTEL · IIT Kanpur (SWAYAM)',
    date: 'Aug–Oct 2025 (8 Weeks)',
    badge: 'Elite · 73%',
    scoreOrDetails: 'Assignments 25/25 · Proctored Exam 48/75',
    image: '/images/certificates/Artifical-Intellience-in-Industrial&Management.webp',
    accent: '#38BDF8',
    lightAccent: '#0284C7',
  },
  {
    id: 'nptel-python-ds',
    title: 'Python for Data Science',
    issuer: 'NPTEL · IIT Madras (SWAYAM)',
    date: 'Jan–Feb 2025 (4 Weeks)',
    badge: 'Elite · 72%',
    scoreOrDetails: 'Assignments 17.5/25 · Proctored Exam 54.69/75',
    image: '/images/certificates/Python-for-data-science.webp',
    accent: '#34D399',
    lightAccent: '#059669',
  },
  {
    id: 'tata-forage-genai',
    title: 'GenAI Powered Data Analytics Job Simulation',
    issuer: 'Tata · Forage',
    date: 'September 6, 2026',
    badge: 'Certificate of Completion',
    scoreOrDetails: 'EDA & Risk Profiling · AI Delinquency Prediction · Storytelling',
    image: '/images/certificates/GenAi-Powerd-data-analytics.webp',
    accent: '#818CF8',
    lightAccent: '#4F46E5',
  },
];

export const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: 'mit-csn',
    period: 'Aug 2023 – Dec 2026',
    type: 'Education',
    title: 'Artificial Intelligence & Data Science Engineering',
    organization: 'Maharashtra Institute of Technology (MIT), Chhatrapati Sambhaji Nagar',
    description:
      'Final-year engineering student (7th semester completed as of December 2026, Batch A2) maintaining a 9.26 CGPA while building applied projects across AI, web, mobile, and IoT.',
    tags: ['AI & DS', '9.26 CGPA', 'Batch A2', 'Final Year'],
    accent: '#38BDF8',
    lightAccent: '#0284C7',
  },
  {
    id: 'sih-chaosguard',
    period: '2026 Direction',
    type: 'Hackathon',
    title: 'ChaosGuard — AI-Assisted Resilience Testing',
    organization: 'Smart India Hackathon (SIH) 2026 Project',
    description:
      'Prototype exploring controlled failure injection and resilience observability by combining React + Vite, FastAPI, Docker Compose, k6 load testing, Prometheus metrics, and Gemini.',
    tags: ['React', 'FastAPI', 'k6', 'Prometheus', 'Docker Compose', 'Gemini'],
    accent: '#818CF8',
    lightAccent: '#4F46E5',
  },
  {
    id: 'sponsored-school',
    period: 'Academic Milestone',
    type: 'Sponsored Project',
    title: 'School Office Automation System',
    organization: 'Tuljabhavani Madhyamik Vidyalaya, Vasusaigaon (Tal. Gangapur)',
    description:
      'Sponsored academic project digitizing manual school office workflows—focusing on bonafide and transfer certificate generation and manageable administrative records in a rural school context.',
    tags: ['Web App', 'Workflow Digitization', 'Sponsored Project'],
    accent: '#34D399',
    lightAccent: '#059669',
  },
  {
    id: 'pashu-mitra',
    period: 'PS25004 Exploration',
    type: 'Hackathon',
    title: 'Pashu Mitra — 41-Class Vision Workflow',
    organization: 'Computer Vision & Mobile Prototype',
    description:
      'Earlier AI/computer-vision project exploring 41-class image classification using PyTorch and YOLOv8m served via Flask to a React Native / Expo & Firebase client.',
    tags: ['PyTorch', 'YOLOv8m', 'Flask', 'Expo', 'Firebase'],
    accent: '#2DD4BF',
    lightAccent: '#0D9488',
  },
  {
    id: 'iot-cyber-labs',
    period: 'Continuous Practice',
    type: 'Hardware & Labs',
    title: 'ESP32 IoT Hardware, Local LLMs & Security Labs',
    organization: 'Independent Engineering Exploration',
    description:
      'Hands-on hardware builds with ESP32, 4-channel relays, DHT11 sensors, and LCDs via PlatformIO, alongside local LLM experimentation with Ollama and cybersecurity practice on Kali Linux, Hack The Box, and TryHackMe.',
    tags: ['ESP32', 'PlatformIO', 'Ollama', 'Kali Linux', 'HTB / TryHackMe'],
    accent: '#F59E0B',
    lightAccent: '#D97706',
  },
];

export const MARQUEE_ROW_ONE = [
  'Python',
  'TypeScript',
  'React',
  'Three.js',
  '@react-three/fiber',
  'PyTorch',
  'RAG & Embeddings',
  'LangGraph',
  'React Native',
  'Expo',
  'FastAPI',
  'Firebase & Firestore',
];

export const MARQUEE_ROW_TWO = [
  'ESP32 & Relays',
  'PlatformIO',
  'Docker Compose',
  'Prometheus & k6',
  'Ollama Local LLMs',
  'Scikit-learn',
  'Java & Kotlin',
  'Kotlin Multiplatform',
  'AWS & Azure Basics',
  'Git & GitHub',
  'Kali Linux',
  'GLSL Shaders',
];
