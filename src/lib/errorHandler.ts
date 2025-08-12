// NinjaTrader Compilation Error Handler

export interface CompilationError {
  line: number;
  column: number;
  errorCode: string;
  message: string;
  severity: 'error' | 'warning';
  category: 'syntax' | 'semantic' | 'reference' | 'other';
}

export interface ErrorAnalysis {
  errors: CompilationError[];
  suggestions: string[];
  autoFixAttempts: string[];
  requiresManualFix: boolean;
}

// Parse NinjaTrader error log file (CSV format)
export function parseNinjaTraderErrors(errorLogContent: string): CompilationError[] {
  const errors: CompilationError[] = [];
  const lines = errorLogContent.split('\n');
  
  for (const line of lines) {
    // Skip empty lines and headers
    if (!line.trim() || line.includes('Error Code') || line.includes('Description')) {
      continue;
    }
    
    // Parse CSV format: Error Code, Description, Line, Column
    const csvMatch = line.match(/^([^,]+),\s*"([^"]+)",\s*(\d+),\s*(\d+)/);
    if (csvMatch) {
      errors.push({
        line: parseInt(csvMatch[3]) || 0,
        column: parseInt(csvMatch[4]) || 0,
        errorCode: csvMatch[1] || 'UNKNOWN',
        message: csvMatch[2] || line,
        severity: 'error',
        category: categorizeError(csvMatch[2] || line)
      });
      continue;
    }
    
    // Fallback to common NinjaTrader error patterns
    const errorPatterns = [
      // CS1002: ; expected
      /CS\d+:\s*(.+?)\s*\((\d+),(\d+)\)/,
      // Error: 'identifier' does not exist
      /Error:\s*'([^']+)'\s*does\s*not\s*exist/,
      // Cannot implicitly convert type
      /Cannot\s+implicitly\s+convert\s+type\s+'([^']+)'\s+to\s+'([^']+)'/,
    ];
    
    for (const pattern of errorPatterns) {
      const match = line.match(pattern);
      if (match) {
        errors.push({
          line: parseInt(match[2]) || 0,
          column: parseInt(match[3]) || 0,
          errorCode: match[0].split(':')[0] || 'UNKNOWN',
          message: match[1] || line,
          severity: 'error',
          category: categorizeError(match[1] || line)
        });
        break;
      }
    }
  }
  
  return errors;
}

// Categorize errors for better handling
function categorizeError(message: string): CompilationError['category'] {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes(';') || lowerMessage.includes('{') || lowerMessage.includes('}')) {
    return 'syntax';
  }
  
  if (lowerMessage.includes('does not exist') || lowerMessage.includes('not found')) {
    return 'reference';
  }
  
  if (lowerMessage.includes('convert') || lowerMessage.includes('type')) {
    return 'semantic';
  }
  
  return 'other';
}

// Analyze errors and provide suggestions
export function analyzeErrors(errors: CompilationError[]): ErrorAnalysis {
  const suggestions: string[] = [];
  const autoFixAttempts: string[] = [];
  let requiresManualFix = false;
  
  for (const error of errors) {
    switch (error.category) {
      case 'syntax':
        suggestions.push(`Check syntax at line ${error.line}: ${error.message}`);
        autoFixAttempts.push(`Fix syntax error at line ${error.line}`);
        break;
        
      case 'reference':
        suggestions.push(`Missing reference: ${error.message}. Check if function/class exists in NinjaTrader.`);
        autoFixAttempts.push(`Add missing reference: ${error.message}`);
        requiresManualFix = true;
        break;
        
      case 'semantic':
        suggestions.push(`Type conversion issue: ${error.message}. May need manual type casting.`);
        autoFixAttempts.push(`Fix type conversion: ${error.message}`);
        requiresManualFix = true;
        break;
        
      default:
        suggestions.push(`Unknown error: ${error.message}`);
        requiresManualFix = true;
    }
  }
  
  return {
    errors,
    suggestions,
    autoFixAttempts,
    requiresManualFix
  };
}

// Generate error summary for user
export function generateErrorSummary(analysis: ErrorAnalysis): string {
  const { errors, suggestions } = analysis;
  
  let summary = `Found ${errors.length} compilation error(s):\n\n`;
  
  errors.forEach((error, index) => {
    summary += `${index + 1}. Line ${error.line}: ${error.message}\n`;
    summary += `   Suggestion: ${suggestions[index]}\n\n`;
  });
  
  if (analysis.requiresManualFix) {
    summary += "⚠️  Some errors require manual fixes. Please review the suggestions above.\n";
  }
  
  return summary;
}

