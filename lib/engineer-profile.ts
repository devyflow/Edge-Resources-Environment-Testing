// Professional content synchronized with the September 30, 2026 master resume.
export const engineerProfile = {
  email: "i.devyanshv@gmail.com",
  resumeUrl: "/devyanshu-agrawal-master-resume-public.pdf",
  x: { handle: "@devyflow", url: "https://x.com/devyflow" },
  summary: "I build backend APIs with Java, Python, and SQL. My work includes factory energy analysis, retail analytics, and real-time applications.",
  education: {
    institution: "University of Lucknow",
    degree: "B.Tech in Computer Science",
    expectedGraduation: "June 2027",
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
  experience: {
    company: "Itransition Group", role: "Software Engineer Trainee", period: "Aug 2026 - Present",
    details: ["Develop Java and Python API endpoints with SQL for a factory energy-analysis platform.", "Build frontend-facing APIs that retrieve data for machines that overheated within a specified time window.", "Contribute backend functionality for consumption analysis, waste identification, energy-cost calculations, and efficiency recommendations."],
  },
};
