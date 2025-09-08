import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Volume2, CheckCircle, AlertCircle } from 'lucide-react';
import { generateAllVoiceSamples } from '@/utils/generateVoiceSamples';

export default function VoiceSampleGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<any>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    setIsGenerating(true);
    setResults(null);
    
    try {
      const result = await generateAllVoiceSamples();
      setResults(result);
      
      toast({
        title: "Success",
        description: `Generated ${result.summary?.successful || 0} voice samples`,
      });
    } catch (error) {
      console.error('Generation failed:', error);
      toast({
        title: "Error",
        description: "Failed to generate voice samples. Check console for details.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-6 w-6" />
            Voice Sample Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-muted-foreground mb-4">
              This utility generates voice samples for all active personas that don't already have samples.
              It uses the ElevenLabs API to create 6-10 second preview samples and stores them in Supabase Storage.
            </p>
            
            <Button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full sm:w-auto"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Voice Samples...
                </>
              ) : (
                <>
                  <Volume2 className="mr-2 h-4 w-4" />
                  Generate All Voice Samples
                </>
              )}
            </Button>
          </div>

          {results && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-green-200 bg-green-50">
                  <CardContent className="p-4 text-center">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">
                      {results.summary?.successful || 0}
                    </div>
                    <div className="text-sm text-green-700">Successful</div>
                  </CardContent>
                </Card>
                
                <Card className="border-red-200 bg-red-50">
                  <CardContent className="p-4 text-center">
                    <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-red-600">
                      {results.summary?.failed || 0}
                    </div>
                    <div className="text-sm text-red-700">Failed</div>
                  </CardContent>
                </Card>
                
                <Card className="border-blue-200 bg-blue-50">
                  <CardContent className="p-4 text-center">
                    <Volume2 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">
                      {results.summary?.total || 0}
                    </div>
                    <div className="text-sm text-blue-700">Total</div>
                  </CardContent>
                </Card>
              </div>

              {results.results && results.results.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Generation Results:</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {results.results.map((result: any, index: number) => (
                      <div 
                        key={index}
                        className={`flex items-center gap-3 p-3 rounded-lg border ${
                          result.status === 'success' 
                            ? 'border-green-200 bg-green-50' 
                            : 'border-red-200 bg-red-50'
                        }`}
                      >
                        {result.status === 'success' ? (
                          <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{result.persona}</div>
                          {result.error && (
                            <div className="text-sm text-red-600 truncate">
                              {result.error}
                            </div>
                          )}
                          {result.url && (
                            <div className="text-sm text-green-600 truncate">
                              Sample generated successfully
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}