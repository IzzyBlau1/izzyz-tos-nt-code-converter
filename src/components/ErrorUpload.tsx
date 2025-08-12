'use client';

import { useState, useCallback } from 'react';
import { Button } from './Button';
import { Upload, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { processCompilationErrors } from '@/lib/converter';

interface ErrorAnalysis {
  errors: Array<{
    line: number;
    message: string;
  }>;
  suggestions: string[];
}

interface ErrorUploadProps {
  currentCode: string;
  iteration: number;
  onErrorAnalysis: (analysis: ErrorAnalysis) => void;
  onNextIteration: (code: string) => void;
}

export function ErrorUpload({ 
  currentCode, 
  iteration, 
  onErrorAnalysis, 
  onNextIteration 
}: ErrorUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [errorLog, setErrorLog] = useState('');
  const [analysis, setAnalysis] = useState<ErrorAnalysis | null>(null);
  const [canAutoFix, setCanAutoFix] = useState(false);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      setErrorLog(content);
      
      // Process the error log
      setIsUploading(true);
      try {
        const result = await processCompilationErrors(content, currentCode, iteration);
        setAnalysis(result.analysis);
        setCanAutoFix(result.canAutoFix);
        onErrorAnalysis(result.analysis);
        
        if (result.nextIterationCode) {
          onNextIteration(result.nextIterationCode);
        }
      } catch (error) {
        console.error('Error processing error log:', error);
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsText(file);
  }, [currentCode, iteration, onErrorAnalysis, onNextIteration]);

  const handleRetryAutoFix = useCallback(async () => {
    if (!errorLog) return;
    
    setIsUploading(true);
    try {
      const result = await processCompilationErrors(errorLog, currentCode, iteration + 1);
      setAnalysis(result.analysis);
      setCanAutoFix(result.canAutoFix);
      
      if (result.nextIterationCode) {
        onNextIteration(result.nextIterationCode);
      }
    } catch (error) {
      console.error('Error retrying auto-fix:', error);
    } finally {
      setIsUploading(false);
    }
  }, [errorLog, currentCode, iteration, onNextIteration]);

  return (
        <div>
       
       
        <div className="space-y-4">
                                    {/* File Upload */}
                                         <div className="text-center">
   
             <input
             type="file"
             accept=".csv"
             onChange={handleFileUpload}
             className="hidden"
             id="error-log-upload"
           />
                     <label htmlFor="error-log-upload" style={{ display: 'flex', justifyContent: 'center' }}>
             <button
               type="button"
               onClick={() => document.getElementById('error-log-upload')?.click()}
               style={{
                 backgroundColor: '#2563eb',
                 color: 'white',
                 padding: '12px 24px',
                 fontSize: '16px',
                 fontWeight: 'bold',
                 borderRadius: '8px',
                 border: 'none',
                 cursor: 'pointer',
                 boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                 transition: 'all 0.2s ease',
                 display: 'flex',
                 alignItems: 'center',
                 gap: '8px'
               }}
               onMouseOver={(e) => {
                 e.currentTarget.style.backgroundColor = '#1d4ed8';
                 e.currentTarget.style.transform = 'scale(1.05)';
               }}
               onMouseOut={(e) => {
                 e.currentTarget.style.backgroundColor = '#2563eb';
                 e.currentTarget.style.transform = 'scale(1)';
               }}
             >
               <Upload style={{ width: '16px', height: '16px' }} />
               Upload the .csv Error File
             </button>
           </label>
        </div>

        {/* Loading State */}
        {isUploading && (
          <div className="flex items-center justify-center py-4">
            <RefreshCw className="w-5 h-5 text-blue-600 animate-spin mr-2" />
            <span className="text-sm text-gray-600">Analyzing errors...</span>
          </div>
        )}

        {/* Error Analysis Results */}
        {analysis && !isUploading && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              {canAutoFix ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              )}
              <span className="text-sm font-medium">
                {canAutoFix ? 'Auto-fix available' : 'Manual fixes required'}
              </span>
            </div>

                         {/* Error Summary */}
             <div className="bg-gray-700 rounded-lg p-3">
               <h4 className="text-sm font-medium text-white mb-2">Error Summary</h4>
               <div className="text-sm text-gray-300 space-y-1">
                {analysis.errors.map((error, index: number) => (
                  <div key={index} className="flex items-start space-x-2">
                    <span className="text-red-600">•</span>
                    <span>Line {error.line}: {error.message}</span>
                  </div>
                ))}
              </div>
            </div>

                         {/* Suggestions */}
             <div className="bg-blue-900 rounded-lg p-3">
               <h4 className="text-sm font-medium text-blue-200 mb-2">Suggestions</h4>
               <div className="text-sm text-blue-100 space-y-1">
                {analysis.suggestions.map((suggestion: string, index: number) => (
                  <div key={index} className="flex items-start space-x-2">
                    <span className="text-blue-600">•</span>
                    <span>{suggestion}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-2">
              {canAutoFix && (
                <Button
                  onClick={handleRetryAutoFix}
                  size="sm"
                  className="flex-1"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Try Auto-Fix
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => {
                  // Copy suggestions to clipboard
                  const suggestions = analysis.suggestions.join('\n');
                  navigator.clipboard.writeText(suggestions);
                }}
              >
                Copy Suggestions
              </Button>
            </div>
          </div>
        )}


      </div>
    </div>
  );
}
