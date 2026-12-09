import type { Project } from "../types/project";
import { desktopProjectOrder, mobileProjectOrder } from "./projectOrder";

import libreDeskCover from "../assets/projects/LibreDeskCover.webp";
import libreDeskUI from "../assets/projects/UI.webp";
import libreDeskArchitecture from "../assets/projects/Systemarchitektur.webp";
import libreDeskLearningLoop from "../assets/projects/LearningLoop.webp";
import libreDeskLearningUI from "../assets/projects/LearningUI.webp";
import libreDeskPrivacy from "../assets/projects/dsgvo.webp";
import libreDesk3 from "../assets/projects/VsCode_Docker.webp";
import bewerbiusCover from "../assets/projects/BewerbiusCover.webp";
import bewerbiusEditor from "../assets/projects/BewerbiusEditor.webp";
import bewerbiusApplication from "../assets/projects/BewerbiusApplication.webp";
import bewerbiusWorkflow from "../assets/projects/BewerbiusWorkflow.webp";

import photolabCover from "../assets/projects/ProfotoStartseite.webp";
import profoto_editor from "../assets/projects/ProfotoEditor.webp";
import profotoLP from "../assets/projects/ProfotoLP.webp";
import profoto_shopware from "../assets/projects/ProfotoShopware.webp";
import profotoPBX from "../assets/projects/ProfotoPBX.webp";

import portfoliocover from "../assets/projects/PortfolioCover.webp";
import wireframessmart1 from "../assets/projects/WireframesSmartphone.webp";
import wireframessmart2 from "../assets/projects/WireframesSmartphone2.webp";
import wireframesdesktop1 from "../assets/projects/WireframesDesktop.webp";
import wireframesdesktop2 from "../assets/projects/WireframesDesktop2.webp";

import artScreen1 from "../assets/projects/artScreen1.webp";
import artScreen2 from "../assets/projects/artScreen2.webp";
import artWireframes from "../assets/projects/artWireframes.webp";

import PBXdownloaderCover from "../assets/projects/PBXDownloaderCover.webp";
import pbxdownload from "../assets/projects/PBXdownloader.webp";

import FitKnightCover from "../assets/projects/FitKnightCover.webp";
import FitKnightScreens from "../assets/projects/FitKnightScreens.webp";
import FitKnightColors from "../assets/projects/FitKnightColors.webp";
import FitKnightFirstDesigns from "../assets/projects/FitKnightFirstDesigns.webp";
import FitKnightGameloop from "../assets/projects/FitKnightGameloop.webp";


import { techStackMap } from "./techStack";

const projectEntries: Project[] = [

 {
  id: "project-a",
  featured: true,

  title: "LibreDesk - AI Customer Service Platform",

  shortDescription:
    "Konzeption, individuelle Weiterentwicklung und produktiver Betrieb einer KI-gestützten Kundenservice-Plattform auf Basis des Open-Source-Helpdesks LibreDesk. Das System verbindet eine individuell angepasste Benutzeroberfläche mit agentischen KI-Workflows, intelligentem Wissensmanagement und automatisierten Geschäftsprozessen. Ziel ist die nachhaltige Entlastung des Kundenservice unter Berücksichtigung von Datenschutz, Antwortqualität und menschlicher Kontrolle.",

  responsibilities: [
    "Anforderungsanalyse und Konzeption der Systemarchitektur",
    "UI/UX-Optimierung und Entwicklung neuer Benutzeroberflächen",
    "Frontend-Entwicklung mit Vue.js und TypeScript",
    "Backend-Entwicklung und REST-API-Erweiterungen in Go",
    "Konzeption und Orchestrierung agentischer KI-Workflows",
    "Entwicklung einer Feedback- und RAG-Wissensarchitektur",
    "Datenbankdesign und systemübergreifende Schnittstellenintegration",
    "Entwicklung von Datenschutz- und Sicherheitsmechanismen",
    "Linux-Serveradministration, Docker-Deployment und Backup-Strategien",
    "Qualitätssicherung, Regressionstests und kontinuierliche Weiterentwicklung",
  ],

  features: [
    "KI-gestützte Klassifizierung und Analyse eingehender Kundenanfragen",
    "Multi-Agenten-System mit spezialisierten KI-Agenten",
    "Automatisierte Produkt- und Bestellrecherche",
    "Kontextbezogene KI-Antwortvorschläge mit menschlicher Freigabe",
    "Automatisierte Anonymisierung personenbezogener Daten",
    "Feedback-System zur Erfassung und Aufbereitung menschlicher Korrekturen",
    "Vektorbasierte Wissensdatenbank mit redaktioneller Qualitätskontrolle",
    "KI-gestützte Wissensextraktion aus Unternehmensdaten",
    "Individuelle Ticketverwaltung mit Rollen- und Berechtigungssystem",
    "KI-gestützte Anpassung von Antwortstil und Tonalität",
    "Integrierte Spracheingabe und individuelle Nachrichtenvorlagen",
    "Automatisierte Benachrichtigungs- und Zuweisungsprozesse",
    "Workflow-Steuerung mit Fehlerbehandlung und Wiederholungslogik",
    "Produktiver Mehrbenutzerbetrieb in containerisierter Serverumgebung",
  ],

  techIcons: [
    techStackMap["TypeScript"],
    techStackMap["Go"],
    techStackMap["PostgreSQL"],
    techStackMap["n8n"],
    techStackMap["Python"],
    techStackMap["openAI"],
    techStackMap["Docker"],
    techStackMap["Git"],
  ],

  images: [
    {
      src: libreDeskCover,
      title: "LibreDesk - AI Customer Service Platform",
    },
    {
      src: libreDeskUI,
      title: "LibreDesk - Ticketverwaltung und KI-gestützte Antwortvorschläge",
    },
    {
      src: libreDeskArchitecture,
      title: "Systemarchitektur - Zusammenspiel der zentralen Technologien",
    },
    {
      src: libreDeskLearningLoop,
      title: "Learning Loop - Konzept der feedbackbasierten Wissensverbesserung",
    },
    {
      src: libreDeskLearningUI,
      title: "KI-Lernverwaltung - Qualitätsprüfung und Veröffentlichung von Wissen",
    },
    {
      src: libreDeskPrivacy,
      title: "Datenschutz und Sicherheit - Schutzmaßnahmen im Überblick",
    },
    {
      src: libreDesk3,
      title: "Backend-Entwicklung in Go und containerisierte Systeminfrastruktur",
    },
  ],

  ctaLabel: "Code auf GitHub →",
  ctaUrl: "https://github.com/aza486/libredesk_custom",
  },

  {
    id: "project-b",
    featured: true,

    title: "Profotolab: E-Commerce Plattform",

    shortDescription:
      "Modernisierung und Weiterentwicklung einer produktiven E-Commerce-Plattform für Fotolabor Profotolab.",

    responsibilities: [
      "Frontend-Modernisierung (HTML, CSS, JavaScript)",
      "Integration des Printbox-Produkteditors",
      "Produktkonfiguration & Shopware-Verwaltung",
      "Landingpages & Informationsseiten entwickelt",
      "SEO-Optimierung & Content-Erstellung",
      "Technischer Ansprechpartner & Fehleranalyse",
    ],

    features: [
      "Produkteditoren für Fotoabzüge, Wandbilder, Fotogeschenke, etc.",
      "Dynamische Produktparameter (Größen, Layouts, Preise)",
      "Individuelle Landingpages",
      "Shopware-Integration mit externem Printbox-System",
      "Python-Tools zur Prozessautomatisierung",
      "Produktiv im täglichen Unternehmenseinsatz",
    ],

    techIcons: [
      techStackMap["HTML5"],
      techStackMap["CSS3"],
      techStackMap["JavaScript"],
      techStackMap["Shopware"],
      techStackMap["Python"],
      techStackMap["Django"],
      techStackMap["Photoshop"],
    ],

    images: [
      {
        src: photolabCover,
        title: "Profotolab Startseite",
      },
      {
        src: profoto_editor,
        title: "Produkteditor Fotoabzüge",
      },
      {
        src: profotoLP,
        title: "Landingpage Kleinformate",
      },
      {
        src: profoto_shopware,
        title: "Verwaltung-Backend Shopware",
      },
      {
        src: profotoPBX,
        title: "Django-Backend von Printbox",
      },
      
    ],

    ctaLabel: "Live ansehen →",
    ctaUrl: "https://www.profotolab.de/",
  },

  {
    id: "project-c",

    title: "Persönliche Website",

    shortDescription:
      "Portfolio-Case mit Designsystem und technischer Umsetzung.",

    responsibilities: [
      "UI/UX-Konzept & Wireframes erstellt",
      "Frontend mit React & TypeScript entwickelt",
      "Responsive Design für Desktop & Mobile",
      "Animationen & Micro-Interactions umgesetzt",
      "Komponentenarchitektur aufgebaut",
    ],

    features: [
      "Interaktive Projektübersicht",
      "Responsive One-Page-Design",
      "Dynamische Overlays & Navigation",
      "Animierte Benutzeroberfläche",
      "Optimiert für Performance & Benutzerfreundlichkeit",
    ],

    techIcons: [
      techStackMap["React"],
      techStackMap["TypeScript"],
      techStackMap["Vite"],
      techStackMap["CSS3"],
      techStackMap["Git"],
      techStackMap["Adobe XD"],
      techStackMap["Photoshop"],
    ],

    images: [
      {
        src: portfoliocover,
        title: "Responsive Design Portfolio Website",
      },
      {
        src: wireframessmart1,
        title: "Wireframes Smartphone Anfang",
      },
      {
        src: wireframessmart2,
        title: "Wireframes Smartphone Pre-Production",
      },
      {
        src: wireframesdesktop1,
        title: "Wireframes Desktop Anfang",
      },
      {
        src: wireframesdesktop2,
        title: "Wireframes Desktop Pre-Production",
      },
    ],

    ctaLabel: "Code auf Github →",
    ctaUrl: "https://github.com/aza486/portfolio-site",
  },
  {
    id: "project-d",

    title: "FitKnight: Gamified Fitness App",

    shortDescription:
      "Konzeption eines mobilen Exergames zur nachhaltigen Bewegungsmotivation von Jugendlichen im Alter von 12 bis 14 Jahren.",

    responsibilities: [
      "Wissenschaftliche Recherche zu Motivation und Bewegungsverhalten",
      "Zielgruppenanalyse und Anforderungsdefinition",
      "Konzeption der Spielmechaniken und Belohnungssysteme",
      "Wireframing und visuelle Gestaltung",
      "Interaktiven High-Fidelity-Prototyp entwickelt",
    ],

    features: [
      "Gamification zur Förderung körperlicher Aktivität",
      "Individuelle Charakter- und Avatarerstellung",
      "Tägliche Bewegungs-Challenges",
      "Adaptives Schwierigkeitssystem",
      "Sammelkarten und virtuelle Belohnungen",
      "Soziale Interaktion und Kartentausch",
      "Konzept zur Bewegungserfassung über Smartphone-Sensoren",
    ],

    techIcons: [
      techStackMap["Adobe XD"],
      techStackMap["Photoshop"],
      techStackMap["Illustrator"],
      techStackMap["openAI"],
    ],

    images: [
      {
        src: FitKnightCover,
        title: "FitKnight - App-Design und Produktkonzept",
      },
      {
        src: FitKnightScreens,
        title: "FitKnight - Bildschirmmockups",
      },
      {
        src: FitKnightColors,
        title: "FitKnight - Farbkonzept",
      },
      {
        src: FitKnightFirstDesigns,
        title: "FitKnight - Erste Designiterationen",
      },
      {
        src: FitKnightGameloop,
        title: "FitKnight - Spielloop Konzept Skizze",
      },
    ],

    ctaLabel: "Zum Prototyp →",
    ctaUrl: "https://xd.adobe.com/view/4542360f-610c-4595-af40-eead46651a86-1011/",
  },
  {
    id: "project-e",
    featured: true,

    title: "Bewerbius - Bewerbung in Rekordzeit",

    shortDescription:
      "Konzeption und Entwicklung einer lokal betriebenen KI-Anwendung zur Erstellung individueller Bewerbungsanschreiben. Bewerbius kombiniert eigene PDF-Vorlagen, ein strukturiertes Kompetenzprofil und Stellenanzeigen mit automatisierter Unternehmensrecherche und einer layoutgeprüften PDF-Generierung. Das Projekt befindet sich in aktiver Entwicklung.",

    responsibilities: [
      "Produktkonzeption, Branding und UI/UX-Design",
      "Entwicklung einer modularen Systemarchitektur mit Python und FastAPI",
      "Entwicklung des visuellen PDF-Editors mit JavaScript",
      "Implementierung der Textblockerkennung und PDF-Rendering-Logik",
      "Orchestrierung KI-gestützter Recherche- und Schreibprozesse mit n8n und OpenAI",
      "Konzeption eines strukturierten, wiederverwendbaren Kompetenzprofils",
      "Entwicklung von Layoutvalidierung, Fehlerbehandlung und gezielten KI-Korrekturschleifen",
      "Docker-Deployment, automatisierte Setup-Prozesse und Regressionstests",
    ],

    features: [
      "Import eigener PDF-Vorlagen mit automatischer Textblockerkennung",
      "Drag & Drop zur Zuordnung dynamischer Felder und Bearbeitungsmodi",
      "Manuelle Aufteilung von Textblöcken und Schutz unveränderlicher Inhalte",
      "Lokales Kompetenzprofil mit JSON-Schema und Validierung",
      "Stellenbezogene KI-Texterstellung und Unternehmensrecherche mit Quellenangaben",
      "Layoutprüfung und gezielte Korrektur von KI-Absätzen bei abweichender Zeilenzahl",
      "PDF-Ergebnisvorschau mit manueller Textbearbeitung ohne weitere KI-Aufrufe",
      "Automatischer Bewerbungs-E-Mail-Entwurf mit Kopierfunktion",
      "Individuelle, dauerhaft im Browser gespeicherte Download-Dateinamen",
      "Self-hosted Betrieb mit experimenteller Standalone-Installation",
    ],

    techIcons: [
      techStackMap["Python"],
      techStackMap["n8n"],
      techStackMap["openAI"],
      techStackMap["JavaScript"],
      techStackMap["HTML5"],
      techStackMap["CSS3"],
      techStackMap["Docker"],
      techStackMap["Git"],
    ],

    images: [
      {
        src: bewerbiusCover,
        title: "Bewerbius - Logo und Produktidentität",
      },
      {
        src: bewerbiusEditor,
        title: "Visueller PDF-Vorlageneditor mit Drag & Drop",
      },
      {
        src: bewerbiusApplication,
        title: "Anschreibengenerierung und Bewerbungs-E-Mail",
      },
      {
        src: bewerbiusWorkflow,
        title: "n8n-Workflow für Recherche, Generierung und Layoutkorrektur",
      },
    ],

    ctaLabel: "Code auf GitHub →",
    ctaUrl: "https://github.com/aza486/bewerbius",
  },
  {
    id: "project-f",

    title: "PBX Downloader",

    shortDescription:
      "Python-basiertes Automatisierungstools zum gebündelten Herunterladen von Kundenbildern aus Printbox-Projekten.",

    responsibilities: [
      "Analyse und Optimierung bestehender Arbeitsprozesse",
      "Untersuchung von API-Endpunkten und Netzwerkkommunikation",
      "Entwicklung der Downloadlogik mit Python",
      "Fehleranalyse und Stabilitätsoptimierung",
    ],

    features: [
      "Automatisierter Download vollständiger Bildprojekte",
      "Unterstützung mehrerer Printbox-Instanzen",
      "Fortschrittsanzeige während des Downloads",
      "Reduzierung wiederkehrender manueller Arbeitsschritte",
    ],

    techIcons: [
      techStackMap["Python"],
      techStackMap["openAI"],
      techStackMap["Git"],
      techStackMap["JavaScript"],
      techStackMap["HTML5"],
    ],

    images: [
      {
        src: PBXdownloaderCover,
        title: "PBX Downloader - Zeitersparnis durch Automatisierung",
      },
      {
        src: pbxdownload,
        title: "PBX Downloader - Benutzeroberfläche",
      },

    ],

    ctaLabel: "Github Repo →",
    ctaUrl: "https://github.com/aza486/pbx-downloader",
  },

  {
    id: "project-g",

    title: "Kunstgalerie: Webdesign Prototyp",

    shortDescription:
      "Webdesign-Prototyp-Desktop für eine fiktive Kunstgalerie. Ziel war die Entwicklung eines visuellen Gestaltungskonzepts, das die künstlerische Identität der Galerie widerspiegelt und eine ansprechende Benutzererfahrung bietet.",

    responsibilities: [
      "Entwicklung eines visuellen Gestaltungskonzepts",
      "Entwicklung der Seiten- und Navigationsstruktur",
      "Erstellung von Wireframes",
      "Entwicklung eines interaktiven Desktop-Prototyps",
    ],

    features: [
      "Einheitliche visuelle Markenidentität",
      "Kunstorientierte Bild- und Layoutgestaltung",
      "Nutzerorientierte Informationsarchitektur",
      "Konsistentes Farb- und Typografiesystem",
      "Übersichtliche Navigation",
      "Interaktiver Klickprototyp",
    ],

    techIcons: [
      techStackMap["Adobe XD"],
      techStackMap["Photoshop"],
      techStackMap["Illustrator"],
      techStackMap["openAI"],
    ],

    images: [
      {
        src: artScreen1,
        title: "Kunstgalerie - Website Design",
      },
      {
        src: artScreen2,
        title: "Corporate Design und visuelle Identität",
      },
      {
        src: artWireframes,
        title: "Erste Wireframes und Layoutkonzepte",
      },
    ],

    ctaLabel: "Zum Prototyp →",
    ctaUrl: "https://xd.adobe.com/view/384bc98f-dc88-4981-b034-1197c3e88e7b-6d18/",
  },
];

// Device-specific presentation keeps the project records and IDs unchanged.
export const projects = mobileProjectOrder(projectEntries);
export const desktopProjects = desktopProjectOrder(projects);
