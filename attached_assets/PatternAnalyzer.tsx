import React, { useState, useRef, useMemo, useCallback } from 'react';
import { RotateCw } from 'lucide-react';
import BehavioralInsights from '@/components/analysis/BehavioralInsights';
import MovementPattern from '@/components/analysis/MovementPattern';

const questions = [
  {
    id: 1,
    question: "Cuando aprendes algo nuevo, ¿cómo prefieres recopilar la información?",
    type: "learning_style",
    description: "Selecciona tu estilo preferido de aprendizaje arrastrando el indicador hacia la opción que mejor te represente.",
    quadrants: [
      { id: 'q1', label: 'Me gusta mirar diagramas, gráficos o mapas', color: 'bg-blue-900/40' },
      { id: 'q2', label: 'Prefiero escuchar explicaciones o conferencias', color: 'bg-green-900/40' },
      { id: 'q3', label: 'Me gusta leer instrucciones o materiales escritos', color: 'bg-purple-900/40' },
      { id: 'q4', label: 'Prefiero intentarlo y aprender haciéndolo', color: 'bg-amber-900/40' }
    ]
  }
];

const MOVEMENT_THROTTLE = 50; // ms
const INTERACTION_BATCH_SIZE = 5;

const calculatePathLinearity = (interactionData) => {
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

const PatternAnalyzer = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [interactionData, setInteractionData] = useState([]);
  const [dragStartTime, setDragStartTime] = useState(null);
  const [currentAnswer, setCurrentAnswer] = useState(null);
  const [currentQuadrant, setCurrentQuadrant] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const dropZoneRef = useRef(null);
  const lastUpdateTime = useRef(Date.now());
  const pendingMovements = useRef([]);
  const dragIndicatorRef = useRef(null);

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

  const handleInteractionStart = useCallback((x, y) => {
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

  const handleDragStart = useCallback((e) => {
    e.preventDefault();
    handleInteractionStart(e.clientX, e.clientY);
  }, [handleInteractionStart]);

  const handleTouchStart = useCallback((e) => {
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

  const handleInteractionMove = useCallback((x, y) => {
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

    // Update drag indicator position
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

  const handleTouchMove = useCallback((e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleInteractionMove(touch.clientX, touch.clientY);
  }, [handleInteractionMove]);

  const handleMouseMove = useCallback((e) => {
    e.preventDefault();
    handleInteractionMove(e.clientX, e.clientY);
  }, [handleInteractionMove]);

  const handleInteractionEnd = useCallback((x, y) => {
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

  const handleTouchEnd = useCallback((e) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    handleInteractionEnd(touch.clientX, touch.clientY);
  }, [handleInteractionEnd]);

  const handleMouseUp = useCallback((e) => {
    e.preventDefault();
    handleInteractionEnd(e.clientX, e.clientY);
  }, [handleInteractionEnd]);

  const confidenceScore = useMemo(() => calculateConfidenceScore(), [calculateConfidenceScore]);

  const handleReset = useCallback(() => {
    setInteractionData([]);
    setCurrentAnswer(null);
    setCurrentQuadrant(null);
    setIsDragging(false);
  }, []);

  return (
    <div className="h-screen overflow-hidden bg-[#606060] text-white">
      <div className="mb-6 text-base text-white p-6">
        <h1 className="font-bold mb-2">
          {currentQuestion.question}
        </h1>
        <p className="text-gray-400">
          {currentQuestion.description}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 px-6">
        <div
          ref={dropZoneRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative w-full lg:w-96 h-96 border-2 border-gray-600 rounded-lg grid grid-cols-2 grid-rows-2 bg-gray-900/30 touch-action-none user-select-none"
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
                       p-4 bg-gray-700 rounded-full cursor-move hover:bg-gray-600 transition-colors
                       shadow-lg shadow-black/50 w-16 h-16 flex items-center justify-center text-white touch-action-none"
            >
              ↕️
            </div>
          )}
        </div>

        {currentAnswer && !isDragging && interactionData.length > 0 && (
          <div className="w-full lg:w-96 space-y-6">
            <div className="flex items-center justify-between">
              <div className="text-2xl font-semibold text-white">
                {confidenceScore.toFixed(1)}%
              </div>
              <button
                onClick={handleReset}
                className="p-2 rounded-full hover:bg-gray-700/50 transition-colors"
                title="Intentar de nuevo"
              >
                <RotateCw className="w-5 h-5" />
              </button>
            </div>

            <BehavioralInsights
              interactionData={interactionData}
              confidenceScore={confidenceScore}
              currentQuadrant={currentQuadrant}
            />

            <MovementPattern interactionData={interactionData} />
          </div>
        )}
      </div>

      {/* Project Information Footer */}
      <div className="mt-6 text-center text-sm">
        <h2 className="text-lg font-semibold mb-2">Learning outcome testing prototype</h2>
        <p className="text-gray-300 text-xs">
          Prototype of alternative testing metrics of multiple questions.
          <span className="block mt-1 text-yellow-200/80 text-xs">
            note: the data output is speculative and needs scientific review under DNH (Do no harm, framework)
          </span>
        </p>
        <p className="text-gray-400 text-xs mt-2">
          Designed and developed by Edwin Mauricio Olivera • Questions co-created with Anibal Aguilar Sandic
        </p>
        <img
          src="/artecno-logo.svg"
          alt="A-R-T-E-C-N-O"
          className="h-8 filter brightness-0 invert mx-auto mt-4"
        />
      </div>
    </div>
  );
};

export default PatternAnalyzer;