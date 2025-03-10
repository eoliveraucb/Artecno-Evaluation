import { useLocation } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface SharedResult {
  breakdown: Array<{
    style: string;
    percentage: number;
    profile: {
      name: string;
      description: string;
    };
  }>;
  averageConfidence: number;
}

export default function SharedResults() {
  const [, setLocation] = useLocation();
  
  const getSharedData = (): SharedResult | null => {
    const params = new URLSearchParams(window.location.search);
    const data = params.get('data');
    if (!data) return null;
    
    try {
      return JSON.parse(decodeURIComponent(data));
    } catch {
      return null;
    }
  };

  const sharedData = getSharedData();

  if (!sharedData) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-6">Invalid Share Link</h1>
          <p className="text-gray-400 mb-6">This shared result link appears to be invalid or expired.</p>
          <Button onClick={() => setLocation('/')} className="inline-flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Take the Assessment
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Shared Learning Competency Profile</h1>
          <Button onClick={() => setLocation('/')} variant="outline" className="inline-flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Take the Assessment
          </Button>
        </div>

        <div className="grid gap-6">
          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Learning Style Breakdown</h2>
              <div className="space-y-4">
                {sharedData.breakdown.map(({ style, percentage, profile }) => (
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
                    <p className="text-sm text-gray-400">{profile.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Decision Confidence</h2>
              <p className="text-gray-300">
                Average confidence score: {sharedData.averageConfidence.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-400 mt-2">
                This score reflects how decisively the choices were made throughout the assessment.
                Higher scores suggest stronger alignment with the chosen learning styles.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
