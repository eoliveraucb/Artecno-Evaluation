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

export const questions = [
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
];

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