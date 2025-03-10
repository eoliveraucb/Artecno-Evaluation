import { Language } from './translations';

export const MOVEMENT_THROTTLE = 50;
export const INTERACTION_BATCH_SIZE = 5;

export const calculatePathLinearity = (interactionData: any[]) => {
  const movements = interactionData.filter(d => d.action === 'drag_move');
  if (movements.length < 2) return 1;

  let totalDistance = 0;
  let directDistance = 0;

  for (let i = 1; i < movements.length; i++) {
    totalDistance += Math.sqrt(
      Math.pow(movements[i].x - movements[i - 1].x, 2) +
      Math.pow(movements[i].y - movements[i - 1].y, 2)
    );
  }

  directDistance = Math.sqrt(
    Math.pow(movements[movements.length - 1].x - movements[0].x, 2) +
    Math.pow(movements[movements.length - 1].y - movements[0].y, 2)
  );

  return directDistance / totalDistance;
};

export const questions = {
  es: [
    {
      id: 1,
      question: "Al enfrentarme a nueva información, yo:",
      type: "approach_style",
      description: "Selecciona tu primera respuesta natural al encontrar nueva información.",
      quadrants: [
        { id: 'physical', label: 'Interactúo físicamente con materiales', color: 'bg-blue-900/40' },
        { id: 'social', label: 'Discuto con compañeros', color: 'bg-green-900/40' },
        { id: 'analytical', label: 'Analizo patrones/lógica', color: 'bg-purple-900/40' },
        { id: 'conceptual', label: 'Considero implicaciones más amplias', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 2,
      question: "Mi sesión de aprendizaje ideal incluye:",
      type: "session_preference",
      description: "Elige lo que hace que una sesión de aprendizaje sea más efectiva para ti.",
      quadrants: [
        { id: 'storytelling', label: 'Narración de historias en grupo', color: 'bg-blue-900/40' },
        { id: 'framework', label: 'Marcos estructurados', color: 'bg-green-900/40' },
        { id: 'experimentation', label: 'Experimentación creativa', color: 'bg-purple-900/40' },
        { id: 'discussion', label: 'Discusiones éticas', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 3,
      question: "Al resolver problemas, yo:",
      type: "problem_solving",
      description: "Selecciona tu enfoque preferido para resolver problemas.",
      quadrants: [
        { id: 'prototype', label: 'Construyo prototipos', color: 'bg-blue-900/40' },
        { id: 'plan', label: 'Desarrollo planes paso a paso', color: 'bg-green-900/40' },
        { id: 'imagine', label: 'Imagino soluciones radicales', color: 'bg-purple-900/40' },
        { id: 'systemic', label: 'Considero impactos sistémicos', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 4,
      question: "Retengo mejor la información a través de:",
      type: "retention_style",
      description: "Elige cómo recuerdas más efectivamente la nueva información.",
      quadrants: [
        { id: 'practice', label: 'Práctica manual', color: 'bg-blue-900/40' },
        { id: 'verbal', label: 'Explicaciones verbales', color: 'bg-green-900/40' },
        { id: 'creative', label: 'Expresión creativa', color: 'bg-purple-900/40' },
        { id: 'application', label: 'Aplicaciones del mundo real', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 5,
      question: "En el trabajo colaborativo, yo:",
      type: "collaboration_style",
      description: "Selecciona tu rol natural en entornos grupales.",
      quadrants: [
        { id: 'implementation', label: 'Me enfoco en la implementación física', color: 'bg-blue-900/40' },
        { id: 'facilitation', label: 'Facilito la dinámica grupal', color: 'bg-green-900/40' },
        { id: 'methodology', label: 'Aseguro el rigor metodológico', color: 'bg-purple-900/40' },
        { id: 'innovation', label: 'Impulso el pensamiento innovador', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 6,
      question: "Al enseñar a otros, yo:",
      type: "teaching_style",
      description: "Elige tu método preferido para explicar conceptos a otros.",
      quadrants: [
        { id: 'demonstrate', label: 'Demuestro físicamente', color: 'bg-blue-900/40' },
        { id: 'dialogue', label: 'Uso diálogo colaborativo', color: 'bg-green-900/40' },
        { id: 'structure', label: 'Proporciono sistemas estructurados', color: 'bg-purple-900/40' },
        { id: 'context', label: 'Conecto con contextos más amplios', color: 'bg-amber-900/40' }
      ]
    }
  ],
  en: [
    {
      id: 1,
      question: "When first approaching new information, I:",
      type: "approach_style",
      description: "Select your natural first response when encountering new information.",
      quadrants: [
        { id: 'physical', label: 'Physically interact with materials', color: 'bg-blue-900/40' },
        { id: 'social', label: 'Discuss with peers', color: 'bg-green-900/40' },
        { id: 'analytical', label: 'Analyze patterns/logic', color: 'bg-purple-900/40' },
        { id: 'conceptual', label: 'Consider broader implications', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 2,
      question: "My ideal learning session includes:",
      type: "session_preference",
      description: "Choose what makes a learning session most effective for you.",
      quadrants: [
        { id: 'storytelling', label: 'Group storytelling', color: 'bg-blue-900/40' },
        { id: 'framework', label: 'Structured frameworks', color: 'bg-green-900/40' },
        { id: 'experimentation', label: 'Creative experimentation', color: 'bg-purple-900/40' },
        { id: 'discussion', label: 'Ethical discussions', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 3,
      question: "When solving problems, I:",
      type: "problem_solving",
      description: "Select your preferred approach to problem-solving.",
      quadrants: [
        { id: 'prototype', label: 'Build prototypes', color: 'bg-blue-900/40' },
        { id: 'plan', label: 'Develop step-by-step plans', color: 'bg-green-900/40' },
        { id: 'imagine', label: 'Imagine radical solutions', color: 'bg-purple-900/40' },
        { id: 'systemic', label: 'Consider systemic impacts', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 4,
      question: "I retain information best through:",
      type: "retention_style",
      description: "Choose how you most effectively remember new information.",
      quadrants: [
        { id: 'practice', label: 'Hands-on practice', color: 'bg-blue-900/40' },
        { id: 'verbal', label: 'Verbal explanations', color: 'bg-green-900/40' },
        { id: 'creative', label: 'Creative expression', color: 'bg-purple-900/40' },
        { id: 'application', label: 'Real-world applications', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 5,
      question: "In collaborative work, I:",
      type: "collaboration_style",
      description: "Select your natural role in group settings.",
      quadrants: [
        { id: 'implementation', label: 'Focus on physical implementation', color: 'bg-blue-900/40' },
        { id: 'facilitation', label: 'Facilitate group dynamics', color: 'bg-green-900/40' },
        { id: 'methodology', label: 'Ensure methodological rigor', color: 'bg-purple-900/40' },
        { id: 'innovation', label: 'Drive innovative thinking', color: 'bg-amber-900/40' }
      ]
    },
    {
      id: 6,
      question: "When teaching others, I:",
      type: "teaching_style",
      description: "Choose your preferred method of explaining concepts to others.",
      quadrants: [
        { id: 'demonstrate', label: 'Demonstrate physically', color: 'bg-blue-900/40' },
        { id: 'dialogue', label: 'Use collaborative dialogue', color: 'bg-green-900/40' },
        { id: 'structure', label: 'Provide structured systems', color: 'bg-purple-900/40' },
        { id: 'context', label: 'Connect to bigger contexts', color: 'bg-amber-900/40' }
      ]
    }
  ]
};

export const learningProfiles = {
  embodied: {
    name: "Embodied & Sensory Learner",
    description: "Strengths in physical, manual, somatic, and experiential learning. Best in hands-on projects, prototyping, embodied practices."
  },
  social: {
    name: "Social & Narrative Learner",
    description: "Strengths in collaborative, oral, and storytelling-based learning. Best in peer mentorship, debate, and community-driven learning."
  },
  analytical: {
    name: "Analytical & Structural Learner",
    description: "Strengths in logical, systematic, and research-based learning. Best in structured problem-solving, coding, mathematical reasoning."
  },
  creative: {
    name: "Creative & Generative Learner",
    description: "Strengths in iterative, speculative, and experimental learning. Best in open-ended projects, creative AI, speculative design."
  },
  systemic: {
    name: "Systems & Relational Learner",
    description: "Strengths in holistic, ecological, and ethical thinking. Best in social innovation, systems thinking, interdisciplinary work."
  }
};

export const styleMap: { [key: string]: keyof typeof learningProfiles } = {
  // Question 1
  physical: 'embodied',
  social: 'social',
  analytical: 'analytical',
  conceptual: 'systemic',

  // Question 2
  storytelling: 'social',
  framework: 'analytical',
  experimentation: 'creative',
  discussion: 'systemic',

  // Question 3
  prototype: 'embodied',
  plan: 'analytical',
  imagine: 'creative',
  systemic: 'systemic',

  // Question 4
  practice: 'embodied',
  verbal: 'social',
  creative: 'creative',
  application: 'systemic',

  // Question 5
  implementation: 'embodied',
  facilitation: 'social',
  methodology: 'analytical',
  innovation: 'creative',

  // Question 6
  demonstrate: 'embodied',
  dialogue: 'social',
  structure: 'analytical',
  context: 'systemic'
};

export function generateShareableLink(results: {
  breakdown: Array<{
    style: string;
    percentage: number;
    profile: {
      name: string;
      description: string;
    };
  }>;
  averageConfidence: number;
}) {
  const data = encodeURIComponent(JSON.stringify(results));
  return `${window.location.origin}/shared-results?data=${data}`;
}