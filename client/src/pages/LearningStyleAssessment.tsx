import React, { useState, useRef, useMemo, useCallback } from 'react';
import { RotateCw, ArrowRight, Share2 } from 'lucide-react';
import BehavioralInsights from '@/components/analysis/BehavioralInsights';
import MovementPattern from '@/components/analysis/MovementPattern';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { WelcomeModal } from '@/components/WelcomeModal';
import { useLanguageStore, translations } from '@/lib/translations';
import {
  MOVEMENT_THROTTLE,
  INTERACTION_BATCH_SIZE,
  calculatePathLinearity,
  questions,
  learningProfiles,
  styleMap,
  generateShareableLink
} from '@/lib/learning-assessment-utils';
import { useToast } from '@/hooks/use-toast';

interface Answer {
  questionId: number;
  selectedQuadrant: string;
  confidenceScore: number;
  interactionData: any[];
}

const LearningStyleAssessment = () => {
  const [showWelcomeModal, setShowWelcomeModal] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [interactionData, setInteractionData] = useState<any[]>([]);
  const [dragStartTime, setDragStartTime] = useState<number | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState<string | null>(null);
  const [currentQuadrant, setCurrentQuadrant] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();

  const { language, userName } = useLanguageStore();
  const t = translations[language];

  const dropZoneRef = useRef<HTMLDivElement | null>(null);
  const lastUpdateTime = useRef(Date.now());
  const pendingMovements = useRef<any[]>([]);
  const dragIndicatorRef = useRef<HTMLDivElement | null>(null);

  const currentQuestion = questions[language][currentQuestionIndex];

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

  const flushPendingMovements = useCallback(() => {
    if (pendingMovements.current.length > 0) {
      setInteractionData(prev => [...prev, ...pendingMovements.current]);
      pendingMovements.current = [];
    }
  }, []);

  const handleInteractionStart = useCallback((x: number, y: number) => {
    const startTime = Date.now();
    setDragStartTime(startTime);
    setIsDragging(true);
    setInteractionData([{
      time: startTime,
      action: 'drag_start',
      x,
      y,
      pause: 0
    }]);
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

  const handleInteractionEnd = useCallback((x: number, y: number) => {
    if (!isDragging) return;

    flushPendingMovements();
    setIsDragging(false);

    const currentTime = Date.now();
    setInteractionData(prev => [...prev, {
      time: currentTime,
      action: 'drop',
      x,
      y,
      quadrant: currentQuadrant,
      pause: currentTime - (dragStartTime || currentTime)
    }]);

    setCurrentAnswer(currentQuadrant);
  }, [currentQuadrant, dragStartTime, flushPendingMovements, isDragging]);

  const handleNextQuestion = useCallback(() => {
    if (currentAnswer) {
      setAnswers(prev => [...prev, {
        questionId: currentQuestion.id,
        selectedQuadrant: currentAnswer,
        confidenceScore: calculateConfidenceScore(),
        interactionData: [...interactionData]
      }]);

      if (currentQuestionIndex < questions[language].length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        handleReset();
      } else {
        setShowResults(true);
      }
    }
  }, [currentAnswer, currentQuestion.id, currentQuestionIndex, calculateConfidenceScore, interactionData, handleReset, language]);

  const calculateLearningStyleBreakdown = () => {
    const styles = {
      embodied: 0,
      social: 0,
      analytical: 0,
      creative: 0,
      systemic: 0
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

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    handleInteractionStart(e.clientX, e.clientY);
  }, [handleInteractionStart]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleInteractionStart(touch.clientX, touch.clientY);
  }, [handleInteractionStart]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleInteractionMove(touch.clientX, touch.clientY);
  }, [handleInteractionMove]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    handleInteractionMove(e.clientX, e.clientY);
  }, [handleInteractionMove]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    handleInteractionEnd(touch.clientX, touch.clientY);
  }, [handleInteractionEnd]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    handleInteractionEnd(e.clientX, e.clientY);
  }, [handleInteractionEnd]);

  const handleShare = useCallback(async () => {
    const breakdown = calculateLearningStyleBreakdown();
    const averageConfidence = answers.reduce((acc, curr) => acc + curr.confidenceScore, 0) / answers.length;

    const shareableData = {
      breakdown,
      averageConfidence
    };
    const shareableLink = generateShareableLink(shareableData);

    try {
      await navigator.clipboard.writeText(shareableLink);
      toast({
        title: "Link Copied!",
        description: "Share this link with others to show your learning style profile.",
      });
    } catch (err) {
      toast({
        title: "Couldn't Copy Link",
        description: "Please try again or copy the link manually.",
        variant: "destructive",
      });
    }
  }, [answers, toast]);


  if (showResults) {
    const breakdown = calculateLearningStyleBreakdown();
    const averageConfidence = answers.reduce((acc, curr) => acc + curr.confidenceScore, 0) / answers.length;

    return (
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">{t.learningStyleBreakdown}</h1>
            <Button onClick={handleShare} className="inline-flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              {t.shareResults}
            </Button>
          </div>
          <div className="grid gap-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">{t.learningStyleBreakdown}</h2>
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
                <h2 className="text-xl font-semibold mb-4">{t.decisionConfidence}</h2>
                <p className="text-gray-300">
                  {t.averageConfidence}: {averageConfidence.toFixed(1)}%
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  {t.confidenceDescription}
                </p>
              </CardContent>
            </Card>

            {breakdown[0].percentage > 30 && (
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4">{t.primaryLearningStyle}</h2>
                  <div className="space-y-4 text-gray-300">
                    <p>
                      {t.dominantStyle} <span className="font-semibold">{breakdown[0].profile.name}</span>.
                      {t.styleSuggestion} {breakdown[0].profile.description.toLowerCase()}
                    </p>
                    {breakdown[1].percentage > 25 && (
                      <p className="text-sm text-gray-400 mt-2">
                        {t.strongTendency} {breakdown[1].profile.name},
                        {t.versatileApproach}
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
              {t.takeAgain}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <WelcomeModal
        open={showWelcomeModal}
        onOpenChange={setShowWelcomeModal}
      />
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl font-bold">
                {t.questionPrefix} {currentQuestionIndex + 1} {t.of} {questions[language].length}
              </h1>
              <span className="text-gray-400">
                {Math.round((currentQuestionIndex / questions[language].length) * 100)}% {t.complete}
              </span>
            </div>
            <div className="w-full bg-gray-800 h-1 rounded-full">
              <div
                className="bg-blue-500 h-1 rounded-full transition-all duration-300"
                style={{ width: `${(currentQuestionIndex / questions[language].length) * 100}%` }}
              />
            </div>
            <h2 className="text-xl mt-4">{t.questionPrefix}{currentQuestion.question}</h2>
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
                  onMouseDown={handleMouseDown}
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
                    {t.confidenceScore}: {calculateConfidenceScore().toFixed(1)}%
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
                      {currentQuestionIndex < questions[language].length - 1 ? t.nextQuestion : t.viewResults}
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
    </>
  );
};

export default LearningStyleAssessment;