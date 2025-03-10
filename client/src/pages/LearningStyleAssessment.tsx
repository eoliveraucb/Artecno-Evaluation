import React, { useState, useRef, useMemo, useCallback } from 'react';
import { RotateCw, ArrowRight } from 'lucide-react';
import BehavioralInsights from '@/components/analysis/BehavioralInsights';
import MovementPattern from '@/components/analysis/MovementPattern';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

// Constants
const MOVEMENT_THROTTLE = 50; // ms
const INTERACTION_BATCH_SIZE = 5;

// Helper Functions
const calculatePathLinearity = (interactionData: any[]) => {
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

// Questions Data
const questions = [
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

const learningProfiles = {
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

interface Answer {
  questionId: number;
  selectedQuadrant: string;
  confidenceScore: number;
  interactionData: any[];
}

const LearningStyleAssessment = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [interactionData, setInteractionData] = useState<any[]>([]);
  const [dragStartTime, setDragStartTime] = useState<number | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState<string | null>(null);
  const [currentQuadrant, setCurrentQuadrant] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const dropZoneRef = useRef<HTMLDivElement | null>(null);
  const lastUpdateTime = useRef(Date.now());
  const pendingMovements = useRef<any[]>([]);
  const dragIndicatorRef = useRef<HTMLDivElement | null>(null);

  const currentQuestion = questions[currentQuestionIndex];

  const calculateConfidenceScore = useCallback(() => {
    if (interactionData.length < 2) return 100;

    const totalTime = interactionData[interactionData.length - 1].time - interactionData[0].time;
    const hesitations = interactionData.filter(item =>
      item.action === 'drag_move' && item.pause > 500
    ).length;
    const directness = calculatePathLinearity(interactionData);

    const timeComponent = Math.min(totalTime / 1000 * 2, 40);
    const hesitationComponent = Math.min(hesitations * 5, 30);
    const pathComponent = Math.min((1 - directness) * 30, 30);

    return Math.max(0, 100 - (timeComponent + hesitationComponent + pathComponent));
  }, [interactionData]);

  const handleInteractionStart = useCallback((x: number, y: number) => {
    const startTime = Date.now();
    setDragStartTime(startTime);
    setIsDragging(true);
    const newInteraction = {
      time: startTime,
      action: 'drag_start',
      x,
      y,
      pause: 0
    };
    setInteractionData(prev => [...prev, newInteraction]);
  }, []);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    handleInteractionStart(e.clientX, e.clientY);
  }, [handleInteractionStart]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleInteractionStart(touch.clientX, touch.clientY);
  }, [handleInteractionStart]);

  const flushPendingMovements = useCallback(() => {
    if (pendingMovements.current.length > 0) {
      setInteractionData(prev => [...prev, ...pendingMovements.current]);
      pendingMovements.current = [];
    }
  }, []);

  const handleInteractionMove = useCallback((x: number, y: number) => {
    if (!dropZoneRef.current || !isDragging) return;

    const currentTime = Date.now();
    if (currentTime - lastUpdateTime.current < MOVEMENT_THROTTLE) return;

    const rect = dropZoneRef.current.getBoundingClientRect();
    const relativeX = x - rect.left;
    const relativeY = y - rect.top;
    const quadrantX = relativeX < rect.width / 2 ? 0 : 1;
    const quadrantY = relativeY < rect.height / 2 ? 0 : 1;
    const quadrantIndex = quadrantY * 2 + quadrantX;
    const newQuadrant = currentQuestion.quadrants[quadrantIndex].id;

    if (dragIndicatorRef.current) {
      dragIndicatorRef.current.style.left = `${relativeX}px`;
      dragIndicatorRef.current.style.top = `${relativeY}px`;
    }

    setCurrentQuadrant(newQuadrant);

    const newInteraction = {
      time: currentTime,
      action: 'drag_move',
      x,
      y,
      quadrant: newQuadrant,
      pause: currentTime - (dragStartTime || currentTime)
    };

    pendingMovements.current.push(newInteraction);
    if (pendingMovements.current.length >= INTERACTION_BATCH_SIZE) {
      flushPendingMovements();
    }

    lastUpdateTime.current = currentTime;
  }, [isDragging, dragStartTime, currentQuestion, flushPendingMovements]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleInteractionMove(touch.clientX, touch.clientY);
  }, [handleInteractionMove]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    handleInteractionMove(e.clientX, e.clientY);
  }, [handleInteractionMove]);

  const handleInteractionEnd = useCallback((x: number, y: number) => {
    if (!isDragging) return;

    flushPendingMovements();
    setIsDragging(false);

    const currentTime = Date.now();
    const timeSpent = currentTime - (dragStartTime || currentTime);

    const newInteraction = {
      time: currentTime,
      action: 'drop',
      timeSpent,
      x,
      y,
      quadrant: currentQuadrant,
      pause: currentTime - (dragStartTime || currentTime)
    };

    setInteractionData(prev => [...prev, newInteraction]);
    setCurrentAnswer(currentQuadrant);
  }, [currentQuadrant, dragStartTime, flushPendingMovements, isDragging]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    handleInteractionEnd(touch.clientX, touch.clientY);
  }, [handleInteractionEnd]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    handleInteractionEnd(e.clientX, e.clientY);
  }, [handleInteractionEnd]);

  const confidenceScore = useMemo(() => calculateConfidenceScore(), [calculateConfidenceScore]);

  const handleNextQuestion = useCallback(() => {
    if (currentAnswer) {
      const answer: Answer = {
        questionId: currentQuestion.id,
        selectedQuadrant: currentAnswer,
        confidenceScore: calculateConfidenceScore(),
        interactionData: [...interactionData]
      };

      setAnswers(prev => [...prev, answer]);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        handleReset();
      } else {
        setShowResults(true);
      }
    }
  }, [currentAnswer, currentQuestion.id, currentQuestionIndex, calculateConfidenceScore, interactionData]);

  const handleReset = useCallback(() => {
    setInteractionData([]);
    setCurrentAnswer(null);
    setCurrentQuadrant(null);
    setIsDragging(false);
    if (dragIndicatorRef.current) {
      dragIndicatorRef.current.style.left = '50%';
      dragIndicatorRef.current.style.top = '50%';
    }
  }, []);

  const calculateLearningStyleBreakdown = () => {
    const styles = {
      embodied: 0,
      social: 0,
      analytical: 0,
      creative: 0,
      systemic: 0
    };

    // Map quadrant IDs to learning styles
    const styleMap: { [key: string]: keyof typeof styles } = {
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

    answers.forEach(answer => {
      const style = styleMap[answer.selectedQuadrant];
      if (style) {
        styles[style]++;
      }
    });

    const total = Object.values(styles).reduce((a, b) => a + b, 0);
    return Object.entries(styles)
      .map(([style, count]) => ({
        style,
        percentage: Math.round((count / total) * 100),
        profile: learningProfiles[style as keyof typeof learningProfiles]
      }))
      .sort((a, b) => b.percentage - a.percentage);
  };


  if (showResults) {
    const breakdown = calculateLearningStyleBreakdown();
    const averageConfidence = answers.reduce((acc, curr) => acc + curr.confidenceScore, 0) / answers.length;

    return (
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">Your Learning Competency Profile</h1>

          <div className="grid gap-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Learning Style Breakdown</h2>
                <div className="space-y-4">
                  {breakdown.map(({ style, percentage, profile }) => (
                    <div key={style} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{profile.name}</span>
                        <span>{percentage}%</span>
                      </div>
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            style === 'embodied' ? 'bg-blue-500' :
                            style === 'social' ? 'bg-green-500' :
                            style === 'analytical' ? 'bg-purple-500' :
                            style === 'creative' ? 'bg-amber-500' :
                            'bg-pink-500'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <p className="text-sm text-gray-400">
                        {profile.description}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Decision Confidence</h2>
                <p className="text-gray-300">
                  Average confidence score: {averageConfidence.toFixed(1)}%
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  This score reflects how decisively you made your choices throughout the assessment.
                  Higher scores suggest stronger alignment with your chosen learning styles.
                </p>
              </CardContent>
            </Card>

            {breakdown[0].percentage > 30 && (
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4">Primary Learning Style</h2>
                  <div className="space-y-4 text-gray-300">
                    <p>
                      Your dominant learning style is the <span className="font-semibold">{breakdown[0].profile.name}</span>.
                      This suggests you learn best through {breakdown[0].profile.description.toLowerCase()}
                    </p>
                    {breakdown[1].percentage > 25 && (
                      <p className="text-sm text-gray-400 mt-2">
                        You also show strong tendencies toward {breakdown[1].profile.name}, 
                        indicating a versatile learning approach that combines different methods.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <Button
              onClick={() => {
                setShowResults(false);
                setCurrentQuestionIndex(0);
                setAnswers([]);
                handleReset();
              }}
              className="w-full mt-4"
            >
              <RotateCw className="w-4 h-4 mr-2" />
              Take Assessment Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl font-bold">
              Question {currentQuestionIndex + 1} of {questions.length}
            </h1>
            <span className="text-gray-400">
              {Math.round((currentQuestionIndex / questions.length) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-800 h-1 rounded-full">
            <div
              className="bg-blue-500 h-1 rounded-full transition-all duration-300"
              style={{ width: `${(currentQuestionIndex / questions.length) * 100}%` }}
            />
          </div>
          <h2 className="text-xl mt-4">{currentQuestion.question}</h2>
          <p className="text-gray-400">{currentQuestion.description}</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div
            ref={dropZoneRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="relative w-full lg:w-96 h-96 border-2 border-gray-600 rounded-lg grid grid-cols-2 grid-rows-2 bg-gray-800/30 touch-none select-none"
          >
            {currentQuestion.quadrants.map((quadrant) => (
              <div
                key={quadrant.id}
                className={`${quadrant.color} 
                  ${currentQuadrant === quadrant.id ? 'opacity-100 font-bold' : 'opacity-70'} 
                  transition-all p-4 flex items-center justify-center text-center text-sm
                  ${currentAnswer === quadrant.id && !isDragging ? 'ring-2 ring-white/50 font-bold text-white' : 'text-gray-200'}`}
              >
                {quadrant.label}
                {currentAnswer === quadrant.id && !isDragging && (
                  <span className="absolute top-2 right-2 text-green-400">✓</span>
                )}
              </div>
            ))}

            {!currentAnswer && (
              <div
                ref={dragIndicatorRef}
                onMouseDown={handleDragStart}
                onTouchStart={handleTouchStart}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                          p-4 bg-white rounded-full cursor-move hover:bg-gray-200 transition-colors
                          shadow-lg shadow-black/50 w-12 h-12 flex items-center justify-center text-black touch-none"
              >
                ⬖
              </div>
            )}
          </div>

          {currentAnswer && !isDragging && interactionData.length > 0 && (
            <div className="w-full lg:w-96 space-y-6">
              <div className="flex items-center justify-between">
                <div className="text-2xl font-semibold">
                  Confidence Score: {calculateConfidenceScore().toFixed(1)}%
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleReset}
                    className="p-2 rounded-full hover:bg-gray-700/50 transition-colors"
                    title="Try Again"
                  >
                    <RotateCw className="w-5 h-5" />
                  </button>
                  <Button onClick={handleNextQuestion} className="flex items-center gap-2">
                    {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'View Results'}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <BehavioralInsights
                interactionData={interactionData}
                confidenceScore={calculateConfidenceScore()}
                currentQuadrant={currentQuadrant}
              />

              <MovementPattern interactionData={interactionData} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LearningStyleAssessment;