import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface BehavioralInsightsProps {
  interactionData: any[];
  confidenceScore: number;
  currentQuadrant: string | null;
}

const BehavioralInsights: React.FC<BehavioralInsightsProps> = ({
  interactionData,
  confidenceScore,
  currentQuadrant
}) => {
  const totalTime = interactionData[interactionData.length - 1].time - interactionData[0].time;
  const hesitations = interactionData.filter(item => 
    item.action === 'drag_move' && item.pause > 500
  ).length;

  const getConfidenceLevel = (score: number) => {
    if (score >= 80) return { text: 'Very Confident', color: 'text-green-400' };
    if (score >= 60) return { text: 'Confident', color: 'text-blue-400' };
    if (score >= 40) return { text: 'Somewhat Confident', color: 'text-yellow-400' };
    return { text: 'Uncertain', color: 'text-red-400' };
  };

  const getLearningStyleDescription = (quadrant: string) => {
    const descriptions = {
      visual: 'You prefer visual learning through diagrams, graphs, and visual aids.',
      auditory: 'You learn best through listening and verbal communication.',
      reading: 'You prefer learning through reading and writing.',
      kinesthetic: 'You learn most effectively through hands-on experience.',
    };
    return descriptions[quadrant as keyof typeof descriptions] || '';
  };

  const confidenceLevel = getConfidenceLevel(confidenceScore);

  return (
    <Card className="bg-gray-800/50 border-gray-700">
      <CardContent className="p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">Decision Analysis</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span className="text-gray-400">Decision Time:</span>
              <span>{(totalTime / 1000).toFixed(1)}s</span>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-400">Hesitations:</span>
              <span>{hesitations}</span>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-400">Confidence Level:</span>
              <span className={confidenceLevel.color}>{confidenceLevel.text}</span>
            </li>
          </ul>
        </div>

        {currentQuadrant && (
          <div>
            <h3 className="text-lg font-semibold mb-2">Learning Style Insight</h3>
            <p className="text-sm text-gray-300">
              {getLearningStyleDescription(currentQuadrant)}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BehavioralInsights;
