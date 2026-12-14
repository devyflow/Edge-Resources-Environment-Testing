import { engineeringExperience, expectedGraduation } from "./engineering-content";

// Keep the in-site resume aligned with the bundled public edition.
export const engineerProfile = {
  email: "i.devyanshv@gmail.com",
  resumeUrl: "/devyanshu-agrawal-master-resume-public.pdf",
  x: { handle: "@devyflow", url: "https://x.com/devyflow" },
  summary: "I build backend APIs with Java, Python, and SQL. My work includes factory energy analysis, retail analytics, and real-time applications.",
  resumeHeadline: "Backend and applied AI engineer.",
  resumeSummary: "I build Python and Java services for workflows ranging from hospital blood requests to supplier advisories. My applied AI work includes environment classification and glucose-scenario modelling.",
  resumeSkills: [
    { title: "Languages", text: "Python, Java 21, TypeScript, JavaScript, SQL" },
    { title: "Backend", text: "FastAPI, Pydantic, Spring Boot, Spring Data JPA, REST, WebSocket/STOMP" },
    { title: "Databases", text: "PostgreSQL, SQLite, relational schema design" },
    { title: "AI", text: "Vertex AI, Gemini 2.5 Flash, Google Agent Development Kit, OpenAI SDK, BioBERT, NLP" },
    { title: "ML", text: "Naive Bayes, logistic regression, cross-validation, model evaluation, ROC-AUC and confidence intervals" },
    { title: "Tools", text: "Docker, Cloud Run, GCP, Vercel Functions, Git" },
  ],
  resumeProjects: [
    { slug: "raktsetu", summary: "Designed a blood-donor coordination workflow with two-person approval, stale-edit protection, and an audit trail for each request." },
    { slug: "paridhi", summary: "Matched deployed versions to advisory ranges and traced affected services to owners. Across 390 synthetic cases, the environment classifier assigned 281 correctly, withheld 81, and misclassified 28." },
    { slug: "glucotwin", summary: "Built a FastAPI service to compare meals from one synthetic glucose timeline. H2 stores the scenario runs, separately from replayed readings and model scores." },
    { slug: "store-intelligence", summary: "Built five CCTV and point-of-sale APIs for ingestion, footfall, conversion, heatmaps, and alerts. Event replays leave the SQLite counts unchanged." },
  ],
  education: {
    institution: "University of Lucknow",
    degree: "B.Tech in Computer Science",
    expectedGraduation,
    cgpa: "8.8/10",
  },
  achievements: [
    { title: "Google Big Code Challenge", result: "Placed among the top 15,000", date: "2026", icon: "trophy" as const },
    { title: "Scaler x Meta x Hugging Face Hackathon", result: "Selected as a finalist", date: "2026", icon: "finalist" as const },
    { title: "Axis Institute of Technology and Management Hackathon", result: "Team participation", date: "3 November", location: "Kanpur", icon: "team" as const },
  ],
  skills: [
    {
      title: "Java & real-time systems",
      text: "Java 21, Spring Boot, Spring Data JPA, PostgreSQL, and WebSocket/STOMP.",
      proof: "Order persistence and safe retries in CraveNChat",
      projectSlug: "chit-chat-with-food"
    },
    {
      title: "Python APIs & data",
      text: "Python, FastAPI, Pydantic, SQLite, parameterized SQL, and Docker.",
      proof: "Validated ingestion and analytics boundaries in Store Intelligence",
      projectSlug: "store-intelligence"
    },
    {
      title: "Web delivery",
      text: "React, TypeScript and JavaScript interfaces backed by documented APIs and Git workflows.",
      proof: "How CraveNChat connects its React screens to the backend",
      projectSlug: "chit-chat-with-food"
    },
  ],
  experience: engineeringExperience,
};
