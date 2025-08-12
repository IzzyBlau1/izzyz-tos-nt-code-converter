'use client';

import { useState, useCallback } from 'react';
import { MonacoEditor } from './MonacoEditor';
import { ErrorUpload } from './ErrorUpload';
import { convertThinkScriptToNinjaScript } from '@/lib/converter';
import { ArrowRight, Download, RotateCcw } from 'lucide-react';

interface CodeConverterProps {
  sourceLanguage: string;
  targetLanguage: string;
  sourceLanguageName: string;
  targetLanguageName: string;
}

export function CodeConverter({ 
  sourceLanguage, 
  targetLanguage
}: CodeConverterProps) {
  const [originalCode, setOriginalCode] = useState('');
  const [convertedCode, setConvertedCode] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [currentIteration, setCurrentIteration] = useState(1);

  const [indicatorName, setIndicatorName] = useState('');
  const [nameError, setNameError] = useState('');

  const handleOriginalCodeChange = useCallback((value: string) => {
    setOriginalCode(value);
  }, []);

  const validateIndicatorName = (name: string): string => {
    if (!name.trim()) {
      return 'Indicator name is required';
    }
    if (name.length < 3) {
      return 'Indicator name must be at least 3 characters';
    }
    if (name.length > 50) {
      return 'Indicator name must be less than 50 characters';
    }
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(name)) {
      return 'Indicator name must start with a letter and contain only letters, numbers, and underscores';
    }
    return '';
  };

  const handleNameChange = useCallback((value: string) => {
    setIndicatorName(value);
    const error = validateIndicatorName(value);
    setNameError(error);
  }, []);

  const handleConvert = useCallback(async () => {
    if (!originalCode.trim()) return;
    
    const nameError = validateIndicatorName(indicatorName);
    if (nameError) {
      setNameError(nameError);
      return;
    }
    
    setIsConverting(true);
    try {
      const result = await convertThinkScriptToNinjaScript(originalCode, currentIteration, undefined, indicatorName);
      if (result.success) {
        setConvertedCode(result.code);
        setCurrentIteration(result.iteration);
      } else {
        setConvertedCode('// Error: Failed to convert script\n// Please check your ThinkScript syntax');
      }
    } catch (error) {
      console.error('Conversion error:', error);
      setConvertedCode('// Error: Failed to convert script\n// Please check your ThinkScript syntax');
    } finally {
      setIsConverting(false);
    }
  }, [originalCode, currentIteration, indicatorName]);



  const handleDownloadCs = useCallback(() => {
    // Sanitize the indicator name to avoid illegal characters
    const sanitizedName = indicatorName.replace(/[^a-zA-Z0-9_]/g, '_');
    const blob = new Blob([convertedCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sanitizedName}.cs`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [convertedCode, indicatorName]);



  const handleErrorAnalysis = useCallback((analysis: { errors: Array<{ line: number; message: string }>; suggestions: string[] }) => {
    console.log('Error analysis:', analysis);
  }, []);

  const handleNextIteration = useCallback((code: string) => {
    setConvertedCode(code);
    setCurrentIteration(prev => prev + 1);
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#111827', 
      color: 'white',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        padding: '24px 0 16px 0',
        background: 'linear-gradient(to bottom, #1f2937, #111827)',
        borderBottom: '1px solid #374151'
      }}>
        <h1 style={{
          fontSize: '48px',
          fontWeight: 'bold',
          color: 'white',
          marginBottom: '16px',
          letterSpacing: '-0.025em'
        }}>
          Izzy&apos;z Trading Tools
        </h1>
        <h2 style={{
          fontSize: '32px',
          fontWeight: '600',
          color: '#60a5fa',
          marginBottom: '0',
          letterSpacing: '0.025em'
        }}>
                      TOS to NT Indicator Converter
        </h2>
      </div>

      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '24px 16px',
        backgroundColor: '#111827'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '32px',
          alignItems: 'start'
        }}>
          {/* Left Side - Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Indicator Name Input */}
            <div style={{
              backgroundColor: '#1f2937',
              borderRadius: '8px',
              padding: '24px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              border: '1px solid #374151'
            }}>
              <label style={{
                display: 'block',
                fontSize: '18px',
                fontWeight: '600',
                color: 'white',
                marginBottom: '12px'
              }}>
                What would you like to name your new indicator?
              </label>
              <input
                type="text"
                value={indicatorName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g., MyCustomRSI"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  backgroundColor: '#374151',
                  border: nameError ? '2px solid #ef4444' : '2px solid #4b5563',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
              {nameError && (
                <p style={{ color: '#f87171', fontSize: '14px', marginTop: '8px', fontWeight: '500' }}>
                  {nameError}
                </p>
              )}
            </div>

            {/* TOS Code Input */}
            <div style={{
              backgroundColor: '#1f2937',
              borderRadius: '8px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              border: '1px solid #374151',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '16px 24px',
                borderBottom: '1px solid #374151',
                backgroundColor: '#374151'
              }}>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '600',
                  color: 'white',
                  margin: '0 0 4px 0'
                }}>
                  Paste your TOS indicator&apos;s code into this window
                </h3>
                <p style={{
                  color: '#d1d5db',
                  fontSize: '14px',
                  margin: '0'
                }}>
                  Use Ctrl+V to paste your ThinkScript code
                </p>
              </div>
                              <div style={{ height: '384px' }}>
                  <MonacoEditor
                    value={originalCode}
                    onChange={handleOriginalCodeChange}
                    language={sourceLanguage}
                    placeholder="Paste your ThinkScript code here..."
                    theme="vs-dark"
                    backgroundColor={originalCode && originalCode.trim().length > 0 ? '#1a4d2a' : '#1e293b'}
                    key={`input-${originalCode ? originalCode.length : 0}`}
                  />
                </div>
            </div>

            {/* Convert Button */}
            <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0' }}>
              <button
                onClick={handleConvert}
                disabled={!originalCode.trim() || isConverting || !!nameError}
                style={{
                  backgroundColor: '#2563eb',
                  color: 'white',
                  padding: '16px 48px',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  opacity: (!originalCode.trim() || isConverting || !!nameError) ? 0.5 : 1
                }}
                onMouseOver={(e) => {
                  if (!(!originalCode.trim() || isConverting || !!nameError)) {
                    e.currentTarget.style.backgroundColor = '#1d4ed8';
                    e.currentTarget.style.transform = 'scale(1.05)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!(!originalCode.trim() || isConverting || !!nameError)) {
                    e.currentTarget.style.backgroundColor = '#2563eb';
                    e.currentTarget.style.transform = 'scale(1)';
                  }
                }}
              >
                {isConverting ? (
                  <>
                    <RotateCcw style={{ width: '24px', height: '24px', animation: 'spin 1s linear infinite' }} />
                    Converting...
                  </>
                ) : (
                  <>
                    CONVERT
                    <ArrowRight style={{ width: '24px', height: '24px' }} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Side - Instructions and Output */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Instructions Panel - Always Visible */}
            <div style={{
              backgroundColor: '#1f2937',
              borderRadius: '8px',
              padding: '24px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              border: '1px solid #374151'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: '600',
                color: 'white',
                marginBottom: '24px'
              }}>
                How to Load Your Indicator into NinjaTrader
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '14px', color: '#d1d5db' }}>
                <div>
                  <h4 style={{ fontWeight: '500', color: 'white', marginBottom: '8px' }}>
                    Import Your File to NinjaTrader
                  </h4>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '16px', margin: '4px 0' }}>
                    <li>NT Control Panel → New → NinjaScript Editor</li>
                    <li>Copy your {indicatorName}.cs file to Documents → NinjaTrader(8) → bin → Custom → Indicators</li>
                  </ul>
                </div>
                
                <div>
                  <h4 style={{ fontWeight: '500', color: 'white', marginBottom: '8px' }}>
                    How to handle Ninja Trader Compiler Errors
                  </h4>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '16px', margin: '0' }}>
                    <li>Watch the NinjaScript Editor for Compiler Errors</li>
                    <li>If errors occur, right-click on error messages and select &quot;Export&quot;</li>
                    <li>The error file will be exported as .csv</li>
                    <li>Use the &quot;Debugger&quot; section below to upload the .csv error file</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Converted Code Output */}
            {convertedCode && (
              <div style={{
                backgroundColor: '#1f2937',
                borderRadius: '8px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                border: '1px solid #374151',
                overflow: 'hidden'
              }}>
                <div style={{
                  padding: '16px 24px',
                  borderBottom: '1px solid #374151',
                  backgroundColor: '#374151',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <h3 style={{
                      fontSize: '20px',
                      fontWeight: '600',
                      color: 'white',
                      margin: '0 0 4px 0'
                    }}>
                      Converted NinjaScript (Iteration {currentIteration})
                    </h3>
                    <p style={{
                      color: '#d1d5db',
                      fontSize: '14px',
                      margin: '0'
                    }}>
                      Your {indicatorName}.cs file is ready
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={handleDownloadCs}
                      style={{
                        backgroundColor: '#374151',
                        border: '1px solid #4b5563',
                        color: 'white',
                        padding: '8px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Download style={{ width: '16px', height: '16px' }} />
                      Download .cs file
                    </button>
                  </div>
                </div>
                <div style={{ height: '384px' }}>
                  <MonacoEditor
                    value={convertedCode}
                    onChange={() => {}}
                    language={targetLanguage}
                    readOnly
                    theme="vs-dark"
                    backgroundColor={convertedCode && convertedCode.trim().length > 0 ? '#1a4d2a' : '#1e293b'}
                    key={`output-${convertedCode ? convertedCode.length : 0}`}
                  />
                </div>
              </div>
            )}

            {/* Error Analysis Section */}
            {convertedCode && (
              <div style={{
                backgroundColor: '#1f2937',
                borderRadius: '8px',
                padding: '24px',
                marginTop: '24px',
                border: '1px solid #374151'
              }}>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '600',
                  color: 'white',
                  marginBottom: '16px',
                  textAlign: 'center'
                }}>
                  Debugger
                </h3>
                <p style={{
                  color: '#9ca3af',
                  fontSize: '16px',
                  marginBottom: '16px',
                  textAlign: 'center'
                }}>
                  If you encountered compilation errors in NinjaTrader, upload your .csv error file here for automated fixes.
                </p>
                <ErrorUpload
                  currentCode={convertedCode}
                  iteration={currentIteration}
                  onErrorAnalysis={handleErrorAnalysis}
                  onNextIteration={handleNextIteration}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
