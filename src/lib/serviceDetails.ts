export type ServiceOfferIcon =
  | "monitor"
  | "cart"
  | "code"
  | "layout"
  | "phone"
  | "layers"
  | "spark"
  | "plug"
  | "chat"
  | "search"
  | "workflow"
  | "link";

export type ServiceDetail = {
  slug: string;
  title: string;
  category: string;
  description: string;
  visual: "website" | "mobile" | "ai";
  offersHeading: string;
  offers: {
    title: string;
    description: string;
    icon: ServiceOfferIcon;
  }[];
  process: {
    title: string;
    description: string;
  }[];
  ctaHeading: string;
  ctaDescription: string;
};

export const serviceDetails: Record<string, ServiceDetail> = {
  "web-development": {
    slug: "web-development",
    title: "Web Development",
    category: "WEB DEVELOPMENT",
    description:
      "I design and build fast, responsive websites and web applications that help businesses establish their digital presence and grow online.",
    visual: "website",
    offersHeading: "Web Development Services",
    offers: [
      {
        title: "Business Websites",
        description: "Responsive pages that make your services and next steps easy to understand.",
        icon: "monitor"
      },
      {
        title: "E-commerce Platforms",
        description: "Product catalogs, cart flows, and checkout experiences shaped around your business.",
        icon: "cart"
      },
      {
        title: "Custom Web Applications",
        description: "Purpose-built dashboards and workflows designed around how your team works.",
        icon: "code"
      },
      {
        title: "Landing Pages",
        description: "Focused pages with clear messaging and a direct path for visitors to take action.",
        icon: "layout"
      }
    ],
    process: [
      { title: "Discover", description: "Understand goals, requirements and audience." },
      { title: "Design", description: "Create a clean, modern and user-focused design." },
      { title: "Develop", description: "Build a fast, responsive website." },
      { title: "Launch", description: "Test, optimize and deploy." }
    ],
    ctaHeading: "Ready to build your website?",
    ctaDescription: "Let's turn your idea into a fast, modern and scalable web solution."
  },
  "mobile-app-development": {
    slug: "mobile-app-development",
    title: "Mobile App Development",
    category: "MOBILE APP DEVELOPMENT",
    description:
      "I create intuitive mobile applications with thoughtful user experiences, reliable performance, and room to grow.",
    visual: "mobile",
    offersHeading: "Mobile App Development Services",
    offers: [
      {
        title: "Android & iOS Apps",
        description: "Native-feeling mobile experiences shaped for the platforms your audience uses.",
        icon: "phone"
      },
      {
        title: "Cross-platform Development",
        description: "Shared app foundations that support a consistent experience across devices.",
        icon: "layers"
      },
      {
        title: "UI/UX Implementation",
        description: "Accessible, considered interfaces translated into clear app interactions.",
        icon: "spark"
      },
      {
        title: "API Integration",
        description: "Connect app experiences to the services and data they need to work.",
        icon: "plug"
      }
    ],
    process: [
      { title: "Discover", description: "Clarify user needs, platform priorities and app requirements." },
      { title: "Design", description: "Map key journeys and shape a clear mobile interface." },
      { title: "Develop", description: "Build and refine the app for the selected platforms." },
      { title: "Launch", description: "Test on devices, prepare releases and support launch." }
    ],
    ctaHeading: "Ready to bring your app idea to life?",
    ctaDescription: "Let's shape a thoughtful mobile experience around your users and goals."
  },
  "ai-solutions": {
    slug: "ai-solutions",
    title: "AI-Powered Solutions",
    category: "AI-POWERED SOLUTIONS",
    description:
      "I bring practical AI capabilities into web and mobile products through intelligent automation, assistants, and document search.",
    visual: "ai",
    offersHeading: "AI-Powered Solutions",
    offers: [
      {
        title: "AI Assistants",
        description: "Conversational interfaces that help people find answers and complete tasks.",
        icon: "chat"
      },
      {
        title: "RAG Applications",
        description: "Search and question-answering experiences grounded in your source material.",
        icon: "search"
      },
      {
        title: "Workflow Automation",
        description: "Connect repeatable steps with useful AI capabilities and clear oversight.",
        icon: "workflow"
      },
      {
        title: "Custom AI Integrations",
        description: "Integrate suitable AI services into the products and tools you already use.",
        icon: "link"
      }
    ],
    process: [
      { title: "Discover", description: "Identify the workflow, data and user needs to address." },
      { title: "Design", description: "Define a useful AI experience with clear human oversight." },
      { title: "Develop", description: "Build and integrate the selected AI capabilities." },
      { title: "Launch", description: "Test outputs, refine the experience and prepare deployment." }
    ],
    ctaHeading: "Ready to explore an AI solution?",
    ctaDescription: "Let's find a practical way to bring useful AI capabilities into your product."
  }
};
