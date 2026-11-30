interface AboutChatQuestion {
  id: string;
  question: string;
  answer: string;
  followUps: readonly string[];
}

export const aboutChatQuestions: readonly AboutChatQuestion[] = [
  {
    id: "intro",
    question: "Wer bist du?",
    answer: "Ich bin Daniel, Designer und Developer mit einer Leidenschaft für digitale Produkte. Ich verbinde kreatives Design, Webentwicklung und Automatisierung, um effiziente und nutzerfreundliche digitale Lösungen zu schaffen.",
    followUps: ["strengths", "skills"],
  },
  {
    id: "strengths",
    question: "Was zeichnet dich aus?",
    answer: "Meine Stärke liegt an der Schnittstelle zwischen Design und Technik. Ich betrachte digitale Produkte nicht ausschließlich aus gestalterischer oder technischer Perspektive, sondern verbinde beide Disziplinen miteinander. Dadurch kann ich Ideen von der ersten Konzeption über die Benutzeroberfläche bis zur technischen Umsetzung begleiten.",
    followUps: ["process", "largest-project"],
  },
  {
    id: "skills",
    question: "Welche Skills bringst du mit?",
    answer: "Meine Kompetenzen reichen von UI/UX-Design, Prototyping und Frontend-Entwicklung bis hin zu Workflow-Automatisierung, KI-Integration und Systemarchitektur. Darüber hinaus beschäftige ich mich mit Datenbanken, Schnittstellen, Docker und Linux-basierten Systemen.",
    followUps: ["ai", "process"],
  },
  {
    id: "process",
    question: "Wie arbeitest du?",
    answer: "Ich beginne mit der Analyse des Problems und der tatsächlichen Anforderungen. Anschließend entwickle ich ein Konzept, treffe gestalterische und technische Entscheidungen und setze diese iterativ um. Dabei lege ich Wert auf Benutzerfreundlichkeit, Wartbarkeit, Qualitätssicherung und nachhaltige Verbesserungen.",
    followUps: ["ai", "largest-project"],
  },
  {
    id: "ai",
    question: "Wie setzt du KI ein?",
    answer: "Ich nutze KI sowohl als Bestandteil meiner entwickelten Anwendungen als auch als Werkzeug innerhalb meines Entwicklungsprozesses. Besonders interessieren mich agentische Entwicklung, intelligente Automatisierung, die Integration spezialisierter KI-Agenten und deren Zusammenspiel mit bestehenden Systemen.",
    followUps: ["largest-project", "projects"],
  },
  {
    id: "largest-project",
    question: "Was ist dein größtes Projekt?",
    answer: "Mein umfangreichstes technisches Projekt ist die Weiterentwicklung eines KI-gestützten Helpdesks auf Basis von LibreDesk. Dabei verbinde ich individuelle Softwareentwicklung, automatisierte Workflows, Datenbanken, KI-Agenten und Wissenssysteme zu einer integrierten Kundenservice-Plattform.",
    followUps: ["projects", "studies"],
  },
  {
    id: "projects",
    question: "Welche Projekte hast du umgesetzt?",
    answer: "Meine Projekte umfassen unter anderem eine KI-gestützte Kundenservice-Plattform, eine E-Commerce-Plattform, einen automatisierten Bewerbungsgenerator, Tools zur Prozessoptimierung und verschiedene UI/UX- sowie Produktkonzepte. Eine Auswahl meiner Arbeiten findest du in der Projektübersicht.",
    followUps: ["studies", "process"],
  },
  {
    id: "studies",
    question: "Was hast du studiert?",
    answer: "Ich habe Mediendesign studiert und mich dabei unter anderem mit visueller Kommunikation, UI/UX-Design, digitalen Produkten, Prototyping und konzeptioneller Gestaltung beschäftigt. Im Rahmen meiner Bachelorarbeit entwickelte ich mit FitKnight ein wissenschaftlich fundiertes App-Konzept zur Bewegungsmotivation von Jugendlichen.",
    followUps: ["strengths", "projects"],
  },
];

export const initialAboutChatQuestion = aboutChatQuestions[0];

export function getAboutChatSuggestions(history: readonly AboutChatQuestion[]) {
  const latest = history.at(-1) ?? initialAboutChatQuestion;
  const answered = new Set(history.map(({ id }) => id));
  const remaining = aboutChatQuestions.filter(({ id }) => !answered.has(id));
  const related = latest.followUps.flatMap(id => remaining.filter(question => question.id === id));
  return [...new Set([...related, ...remaining])].slice(0, Math.min(3, Math.max(2, related.length)));
}

export type { AboutChatQuestion };
