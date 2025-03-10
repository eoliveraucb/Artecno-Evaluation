import { create } from 'zustand'

export type Language = 'es' | 'en'

export const translations = {
  es: {
    welcome: "Bienvenido a la Evaluación de Estilo de Aprendizaje",
    enterName: "Por favor ingresa tu nombre",
    selectLanguage: "Selecciona tu idioma",
    start: "Comenzar",
    spanish: "Español",
    english: "Inglés",
    namePlaceholder: "Tu nombre",
    questionPrefix: "Pregunta",
    of: "de",
    complete: "Completo",
    nextQuestion: "Siguiente Pregunta",
    viewResults: "Ver Resultados",
    tryAgain: "Intentar de Nuevo",
    confidenceScore: "Puntaje de Confianza",
    shareResults: "Compartir Resultados",
    learningStyleBreakdown: "Desglose de Estilo de Aprendizaje",
    decisionConfidence: "Confianza en las Decisiones",
    primaryLearningStyle: "Estilo de Aprendizaje Principal",
    takeAgain: "Realizar Evaluación Nuevamente",
  },
  en: {
    welcome: "Welcome to the Learning Style Assessment",
    enterName: "Please enter your name",
    selectLanguage: "Select your language",
    start: "Start",
    spanish: "Spanish",
    english: "English",
    namePlaceholder: "Your name",
    questionPrefix: "Question",
    of: "of",
    complete: "Complete",
    nextQuestion: "Next Question",
    viewResults: "View Results",
    tryAgain: "Try Again",
    confidenceScore: "Confidence Score",
    shareResults: "Share Results",
    learningStyleBreakdown: "Learning Style Breakdown",
    decisionConfidence: "Decision Confidence",
    primaryLearningStyle: "Primary Learning Style",
    takeAgain: "Take Assessment Again",
  }
} as const

interface LanguageStore {
  language: Language
  userName: string
  setLanguage: (lang: Language) => void
  setUserName: (name: string) => void
}

export const useLanguageStore = create<LanguageStore>((set) => ({
  language: 'es',
  userName: '',
  setLanguage: (lang) => set({ language: lang }),
  setUserName: (name) => set({ userName: name })
}))
