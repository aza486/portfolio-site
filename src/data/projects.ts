import type { Project } from "../types/project";

import libreDeskCover from "../assets/projects/KI_Antwort.webp";
import libreDesk2 from "../assets/projects/n8n_Workflow.webp";
import libreDesk3 from "../assets/projects/VsCode_Docker.webp";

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

import fitknightcover from "../assets/projects/FitKnighCover.webp";


import { techStackMap } from "./techStack";

export const projects: Project[] = [
  {
    id: "project-a",

    title: "KI Mail Automatisierung",

    shortDescription:
      "Entwicklung eines KI-gestützten Helpdesks auf Basis von LibreDesk. Ziel war die Automatisierung eingehender Kundenanfragen durch intelligente Ticketanalyse, n8n-Workflows und KI-gestützte Antwortvorschläge.",

    responsibilities: [
      "Frontend-Anpassungen mit React",
      "Backend-Anpassungen in Go",
      "REST-API zwischen LibreDesk und n8n",
      "PostgreSQL als Ticket-DB",
      "Docker & Linux Deployment",
    ],

    features: [
      "automatische Ticketanalyse",
      "KI-Antwortvorschläge",
      "Workflow-Integration",
      "Statussystem",
      "neue UI-Komponenten",
    ],

    techIcons: [
      techStackMap["React"],
      techStackMap["Go"],
      techStackMap["PostgreSQL"],
      techStackMap["n8n"],
      techStackMap["Git"],
      techStackMap["Docker"],
      techStackMap["openAI"],
    ],

    images: [
      {
        src: libreDeskCover,
        title: "KI-generierter Antwortsvorschlag im Ticketsystem",
      },
      {
        src: libreDesk2,
        title: "Einblick in n8n-Worklflow zur KI-Antwort",
      },
      {
        src: libreDesk3,
        title: "VSCode UI mit Code zum Individual-Libredesk",
      },
    ],

    ctaLabel: "Code auf GitHub →",
    ctaUrl: "https://github.com/aza486/libredesk_custom",
  },

  {
    id: "project-b",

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
      "Konzeption eines mobilen Exergames zur nachhaltigen Bewegungsmotivation von Jugendlichen im Alter von 12 bis 14 Jahren. Im Rahmen meiner Bachelorarbeit entstand ein wissenschaftlich fundiertes App-Konzept mit Gamification-Mechanismen, Rollenspielelementen und einem interaktiven UI/UX-Prototyp.",

    responsibilities: [
      "Wissenschaftliche Recherche zu Motivation und Bewegungsverhalten",
      "Zielgruppenanalyse und Anforderungsdefinition",
      "Konzeption der Spielmechaniken und Belohnungssysteme",
      "Entwicklung der Informationsarchitektur und User Flows",
      "Wireframing und visuelle Gestaltung",
      "Interaktiven High-Fidelity-Prototyp entwickelt",
      "Konzeption eines adaptiven Schwierigkeitssystems",
    ],

    features: [
      "Gamification zur Förderung körperlicher Aktivität",
      "Individuelle Charakter- und Avatarerstellung",
      "Tägliche Bewegungs-Challenges",
      "Adaptives Schwierigkeitssystem",
      "Sammelkarten und virtuelle Belohnungen",
      "Soziale Interaktion und Kartentausch",
      "Konzept zur Bewegungserfassung über Smartphone-Sensoren",
      "Interaktiver App-Prototyp in Adobe XD",
    ],

    techIcons: [
      techStackMap["Adobe XD"],
    ],

    images: [
      {
        src: fitknightcover,
        title: "FitKnight – App-Design und Produktkonzept",
      },
      {
        src: wireframessmart1,
        title: "UX-Research und Zielgruppenanalyse",
      },
      {
        src: wireframessmart2,
        title: "Informationsarchitektur und User Flows",
      },
      {
        src: wireframessmart1,
        title: "Entwicklung der ersten Wireframes",
      },
      {
        src: wireframessmart2,
        title: "High-Fidelity UI und visuelles Design",
      },
      {
        src: portfoliocover,
        title: "Interaktiver Adobe XD Prototyp",
      },
    ],

    ctaLabel: "",
    ctaUrl: "",
  },

  {
    id: "project-e",

    title: "KI Bewerbungsgenerator",

    shortDescription:
      "Entwicklung eines KI-gestützten Automatisierungssystems zur Erstellung individueller Bewerbungsanschreiben. Das System verbindet die Analyse von Stellenanzeigen mit einem strukturierten Kompetenzprofil und einer automatisierten PDF-Generierung im bestehenden Bewerbungsdesign.",

    responsibilities: [
      "Konzeption und Entwicklung des Automatisierungssystems",
      "Entwicklung einer webbasierten Eingabemaske",
      "Workflow-Orchestrierung mit n8n",
      "Integration von OpenAI und Web-Recherche",
      "Strukturierung einer persönlichen Kompetenz- und Projektwissensbasis",
      "Entwicklung der automatisierten PDF-Generierung",
      "Docker-Deployment und Schnittstellenintegration",
      "Optimierung der generierten Inhalte und Ausgabequalität",
    ],

    features: [
      "Automatisierte Analyse von Stellenanzeigen",
      "KI-gestützte Unternehmensrecherche",
      "Kontextbezogene Auswahl relevanter Kompetenzen",
      "Berücksichtigung individueller Benutzeranweisungen",
      "Anpassung bestehender Anschreibentexte",
      "Beibehaltung des individuellen Bewerbungsdesigns",
      "Dynamische PDF-Generierung",
      "Direkter Download des generierten Anschreibens",
    ],

    techIcons: [
      techStackMap["n8n"],
      techStackMap["openAI"],
      techStackMap["HTML5"],
      techStackMap["CSS3"],
      techStackMap["JavaScript"],
      techStackMap["Docker"],
    ],

    images: [
      {
        src: libreDesk2,
        title: "KI Bewerbungsgenerator – Systemübersicht",
      },
      {
        src: wireframesdesktop1,
        title: "Webbasierte Eingabemaske",
      },
      {
        src: libreDesk2,
        title: "Automatisierter n8n-Workflow",
      },
      {
        src: libreDesk3,
        title: "Strukturierte Kompetenz- und Projektwissensbasis",
      },
      {
        src: libreDesk3,
        title: "Automatisierte PDF-Generierung",
      },
      {
        src: portfoliocover,
        title: "Fertig generiertes Bewerbungsanschreiben",
      },
    ],

    ctaLabel: "",
    ctaUrl: "",
  },

  {
    id: "project-f",

    title: "PBX Downloader",

    shortDescription:
      "Entwicklung eines Python-basierten Automatisierungstools zum gebündelten Herunterladen von Kundenbildern aus Printbox-Projekten. Das Tool ersetzt zeitaufwendige manuelle Arbeitsschritte durch einen automatisierten, benutzerfreundlichen Downloadprozess.",

    responsibilities: [
      "Analyse und Optimierung bestehender Arbeitsprozesse",
      "Untersuchung von API-Endpunkten und Netzwerkkommunikation",
      "Entwicklung der Downloadlogik mit Python",
      "Fehleranalyse und Stabilitätsoptimierung",
    ],

    features: [
      "Automatisierter Download vollständiger Bildprojekte",
      "Unterstützung mehrerer Printbox-Instanzen",
      "Benutzerdefinierte Auswahl des Speicherorts",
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
        src: profotoPBX,
        title: "PBX Downloader – Benutzeroberfläche",
      },
      {
        src: profoto_editor,
        title: "Ursprünglicher manueller Downloadprozess",
      },
      {
        src: libreDesk3,
        title: "API-Integration und Downloadlogik",
      },
      {
        src: profotoPBX,
        title: "Automatisierter Download mit Fortschrittsanzeige",
      },
      {
        src: libreDesk2,
        title: "Zeitersparnis durch Prozessautomatisierung",
      },
    ],

    ctaLabel: "",
    ctaUrl: "",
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
    ],

    images: [
      {
        src: portfoliocover,
        title: "Kunstgalerie – Website Design",
      },
      {
        src: wireframesdesktop1,
        title: "Corporate Design und visuelle Identität",
      },
      {
        src: wireframesdesktop1,
        title: "Erste Wireframes und Layoutkonzepte",
      },
      {
        src: wireframesdesktop2,
        title: "High-Fidelity Desktop-Design",
      },
      {
        src: portfoliocover,
        title: "Interaktiver Website-Prototyp",
      },
    ],

    ctaLabel: "Zum Prototyp →",
    ctaUrl: "https://xd.adobe.com/view/384bc98f-dc88-4981-b034-1197c3e88e7b-6d18/",
  },
];