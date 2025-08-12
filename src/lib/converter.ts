// ThinkScript to NinjaScript Converter with Error Recovery

import { CompilationError, parseNinjaTraderErrors, analyzeErrors, generateErrorSummary } from './errorHandler';

interface ConversionResult {
  success: boolean;
  code: string;
  errors: string[];
  iteration: number;
  requiresManualFix: boolean;
}



// Enhanced function mappings with error recovery
const functionMappings: Record<string, string> = {
  // Moving averages
  'SMA': 'SMA',
  'EMA': 'EMA',
  'WMA': 'WMA',
  'HMA': 'HMA',
  
  // Math functions
  'Abs': 'Math.Abs',
  'Max': 'Math.Max',
  'Min': 'Math.Min',
  'Sqrt': 'Math.Sqrt',
  'Pow': 'Math.Pow',
  'Log': 'Math.Log',
  'Exp': 'Math.Exp',
  
  // Statistical functions
  'StDev': 'StdDev',
  'Sum': 'SUM',
  'Highest': 'MAX',
  'Lowest': 'MIN',
  
  // Price functions
  'close': 'Close[0]',
  'open': 'Open[0]',
  'high': 'High[0]',
  'low': 'Low[0]',
  'volume': 'Volume[0]',
  
  // Plot functions
  'plot': 'Plot',
  'plotshape': 'DrawArrowUp',
  'plotarrow': 'DrawArrowDown',
  
  // Color constants - Fix for NinjaTrader
  'color.red': 'Brushes.Red',
  'color.green': 'Brushes.Green',
  'color.blue': 'Brushes.Blue',
  'color.yellow': 'Brushes.Yellow',
  'color.white': 'Brushes.White',
  'color.black': 'Brushes.Black',
  'color.cyan': 'Brushes.Cyan',
  'color.pink': 'Brushes.Pink',
  
  // Additional ThinkScript functions
  'RSI': 'RSI',
  'MACD': 'MACD',
  'BB': 'Bollinger',
  'ATR': 'ATR',
  'CCI': 'CCI',
  'Stoch': 'Stochastics',
};

// Variable declaration patterns with error recovery
const variablePatterns = [
  { thinkScript: /def\s+(\w+)\s*=\s*(.+);/, ninjaScript: 'private double $1 = $2;' },
  { thinkScript: /input\s+(\w+)\s*\(\s*(\w+)\s*,\s*(.+?)\s*\)/, ninjaScript: 'private int $1 = $3;' },
  { thinkScript: /input\s+(\w+)\s*=\s*(.+);/, ninjaScript: 'private int $1 = $2;' },
  { thinkScript: /declare\s+(\w+)\s*\(\s*(.+?)\s*\)/, ninjaScript: 'private $2 $1;' },
];

// Input parameter patterns for NinjaTrader properties
const inputParameterPatterns = [
  { thinkScript: /input\s+(\w+)\s*\(\s*(\w+)\s*,\s*(.+?)\s*\)/, ninjaScript: '[Range(1, int.MaxValue), NinjaScriptProperty]\n\t\t[Display(ResourceType = typeof(Custom.Resource), Name = "$2", GroupName = "Parameters", Order = 0)]\n\t\tpublic int $1\n\t\t{ get; set; }' },
  { thinkScript: /input\s+(\w+)\s*=\s*(.+);/, ninjaScript: '[Range(1, int.MaxValue), NinjaScriptProperty]\n\t\t[Display(ResourceType = typeof(Custom.Resource), Name = "$1", GroupName = "Parameters", Order = 0)]\n\t\tpublic int $1\n\t\t{ get; set; }' },
];

// Auto-fix patterns for common errors
const autoFixPatterns = [
  // Missing semicolons
  { pattern: /(\w+)\s*$/, fix: '$1;' },
  // Missing parentheses
  { pattern: /if\s+([^{]+)$/, fix: 'if ($1) {' },
  // Type conversion issues
  { pattern: /(\w+)\s*=\s*(\w+)\s*$/, fix: '$1 = (double)$2;' },
];

export async function convertThinkScriptToNinjaScript(
  thinkscriptCode: string, 
  iteration: number = 1,
  previousErrors?: CompilationError[],
  indicatorName: string = 'ConvertedIndicator'
): Promise<ConversionResult> {
  try {
    console.log('Starting conversion with:', { indicatorName, iteration, codeLength: thinkscriptCode.length });
    let convertedCode = thinkscriptCode;

    // Apply iteration-specific fixes based on previous errors
    if (previousErrors && iteration > 1) {
      convertedCode = applyErrorFixes(convertedCode, previousErrors);
    }

    // Add NinjaScript header with proper conventions
    const header = `//
// Copyright (C) 2024, NinjaTrader LLC <www.ninjatrader.com>.
// NinjaTrader reserves the right to modify or overwrite this NinjaScript component with each release.
//
#region Using declarations
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;
using System.Xml.Serialization;
using NinjaTrader.Cbi;
using NinjaTrader.Gui;
using NinjaTrader.Gui.Chart;
using NinjaTrader.Gui.SuperDom;
using NinjaTrader.Data;
using NinjaTrader.NinjaScript;
using NinjaTrader.Core.FloatingPoint;
using NinjaTrader.NinjaScript.DrawingTools;
#endregion

// This namespace holds indicators in this folder and is required. Do not change it.
namespace NinjaTrader.NinjaScript.Indicators
{
	/// <summary>
	/// ${indicatorName} - Converted from ThinkScript (Iteration ${iteration})
	/// </summary>
	public class ${indicatorName} : Indicator
	{
		protected override void OnStateChange()
		{
			if (State == State.SetDefaults)
			{
				Description					= "Converted from ThinkScript (Iteration ${iteration})";
				Name						= "${indicatorName}";
				IsSuspendedWhileInactive	= true;
				
				// Set to overlay on price panel
				IsOverlay					= true;
				DisplayInDataBox			= false;
				
				// Add a transparent plot to enable bar coloring (hidden from user)
				AddPlot(new Stroke(Brushes.Transparent, 1), PlotStyle.Line, "Hidden");
				
				// Hide plot configuration from user
				Plots[0].Brush				= Brushes.Transparent;
				ArePlotsConfigurable		= false;
				
				${initStatements.join('\n\t\t\t\t')}
			}
		}

		#region Properties
		// Input parameters will be added here during conversion
		#endregion

		protected override void OnBarUpdate()
		{
			// Converted code starts here (Iteration ${iteration})
`;

    // Extract input parameters for properties section
    const inputParams: string[] = [];
    const initStatements: string[] = [];
    
    // Extract from both converted code and original ThinkScript code
    // Handle both formats: input name(displayName, defaultValue) and input name = value;
    const allInputMatches = [
      // Format 1: input name(displayName, defaultValue)
      ...(convertedCode.match(/input\s+(\w+)\s*\(\s*(\w+)\s*,\s*(.+?)\s*\)/g) || []),
      ...(thinkscriptCode.match(/input\s+(\w+)\s*\(\s*(\w+)\s*,\s*(.+?)\s*\)/g) || []),
      // Format 2: input name = value;
      ...(convertedCode.match(/input\s+(\w+)\s*=\s*(.+?);/g) || []),
      ...(thinkscriptCode.match(/input\s+(\w+)\s*=\s*(.+?);/g) || [])
    ];
    
    console.log('Input matches found:', allInputMatches);
    
    // Remove duplicates and process
    const uniqueMatches = [...new Set(allInputMatches)];
    
    console.log('Unique input matches:', uniqueMatches);
    
    uniqueMatches.forEach((match, index) => {
      // Try format 1 first: input name(displayName, defaultValue)
      let paramMatch = match.match(/input\s+(\w+)\s*\(\s*(\w+)\s*,\s*(.+?)\s*\)/);
      if (paramMatch) {
        const paramName = paramMatch[1];
        const displayName = paramMatch[2];
        const defaultValue = paramMatch[3];
        
        // Check if already added
        const alreadyExists = inputParams.some(param => param.includes(`public int ${paramName}`));
        if (!alreadyExists) {
          // Add property declaration
          inputParams.push(`[Range(1, int.MaxValue), NinjaScriptProperty]
		[Display(ResourceType = typeof(Custom.Resource), Name = "${displayName}", GroupName = "Parameters", Order = ${index})]
		public int ${paramName}
		{ get; set; }`);
          
          // Add initialization statement
          initStatements.push(`\t\t\t\t${paramName}\t\t\t\t\t= ${defaultValue};`);
        }
      } else {
        // Try format 2: input name = value;
        paramMatch = match.match(/input\s+(\w+)\s*=\s*(.+?);/);
        if (paramMatch) {
          const paramName = paramMatch[1];
          const defaultValue = paramMatch[2];
          
          // Check if already added
          const alreadyExists = inputParams.some(param => param.includes(`public int ${paramName}`));
          if (!alreadyExists) {
            // Add property declaration
            inputParams.push(`[Range(1, int.MaxValue), NinjaScriptProperty]
		[Display(ResourceType = typeof(Custom.Resource), Name = "${paramName}", GroupName = "Parameters", Order = ${index})]
		public int ${paramName}
		{ get; set; }`);
            
            // Add initialization statement
            initStatements.push(`\t\t\t\t${paramName}\t\t\t\t\t= ${defaultValue};`);
          }
        }
      }
    });
    
    console.log('Final input parameters:', inputParams);
    console.log('Final init statements:', initStatements);

    // Convert variable declarations
    variablePatterns.forEach(pattern => {
      convertedCode = convertedCode.replace(pattern.thinkScript, pattern.ninjaScript);
    });

    // Convert function calls
    Object.entries(functionMappings).forEach(([thinkScriptFunc, ninjaScriptFunc]) => {
      const regex = new RegExp(`\\b${thinkScriptFunc}\\b`, 'g');
      convertedCode = convertedCode.replace(regex, ninjaScriptFunc);
    });

    // Fix array indexing syntax (ThinkScript uses [n] for historical data)
    // Convert negative indexing to positive (close[-kijun_period] -> close[kijun_period])
    convertedCode = convertedCode.replace(
      /(\w+)\[-(\w+)\]/g,
      '$1[$2]'
    );

    // Fix color references more comprehensively
    convertedCode = convertedCode
      .replace(/Color\.red/gi, 'Brushes.Red')
      .replace(/Color\.green/gi, 'Brushes.Green')
      .replace(/Color\.blue/gi, 'Brushes.Blue')
      .replace(/Color\.yellow/gi, 'Brushes.Yellow')
      .replace(/Color\.white/gi, 'Brushes.White')
      .replace(/Color\.black/gi, 'Brushes.Black')
      .replace(/Color\.cyan/gi, 'Brushes.Cyan')
      .replace(/Color\.pink/gi, 'Brushes.Pink')
      .replace(/Color\.PINK/gi, 'Brushes.Pink');

    // Convert plot statements - Fix syntax
    convertedCode = convertedCode.replace(
      /plot\s*\(\s*([^,]+)\s*,\s*"([^"]+)"\s*,\s*([^)]+)\s*\)/g,
      'Plot("$2", $1, $3);'
    );

    // Convert simple plot statements (plot variable;)
    convertedCode = convertedCode.replace(
      /plot\s+(\w+);/g,
      'Plot("$1", $1);'
    );

    // Convert plot assignments (plot Variable = expression;)
    convertedCode = convertedCode.replace(
      /plot\s+(\w+)\s*=\s*(.+);/g,
      'Plot("$1", $2);'
    );

    // Convert plot assignments with string names (plot "Name" = expression;)
    convertedCode = convertedCode.replace(
      /plot\s+"([^"]+)"\s*=\s*(.+);/g,
      'Plot("$1", $2);'
    );

    // Convert plotshape statements
    convertedCode = convertedCode.replace(
      /plotshape\s*\(\s*([^,]+)\s*,\s*"([^"]+)"\s*,\s*([^)]+)\s*\)/g,
      'if ($1) DrawArrowUp("$2", false, 0, Low[0] - TickSize, $3);'
    );

    // Fix Plot assignment syntax (when Plot is used as assignment instead of function call)
    convertedCode = convertedCode.replace(
      /Plot\s*=\s*([^;]+);/g,
      'Plot("Plot1", $1);'
    );

    // Fix Plot.SetDefaultColor and Plot.SetLineWeight calls - MORE COMPREHENSIVE
    convertedCode = convertedCode
      .replace(/Plot\.SetDefaultColor\s*\([^)]*\);/g, '// Plot.SetDefaultColor removed - use Plot() with color parameter')
      .replace(/Plot\.SetLineWeight\s*\([^)]*\);/g, '// Plot.SetLineWeight removed - use Plot() with stroke parameter')
      .replace(/AddCloud\s*\([^)]*\);/g, '// AddCloud removed - not available in NinjaTrader')
      .replace(/DefineGlobalColor\s*\([^)]*\);/g, '// DefineGlobalColor removed - use Brushes instead')
      .replace(/globalColor\s*\([^)]*\)/g, 'Brushes.Transparent')
      // Fix variable.SetDefaultColor calls
      .replace(/(\w+)\.SetDefaultColor\s*\([^)]*\);/g, '// $1.SetDefaultColor removed - use Plot() with color parameter')
      .replace(/(\w+)\.SetLineWeight\s*\([^)]*\);/g, '// $1.SetLineWeight removed - use Plot() with stroke parameter')
      // Fix string literal.SetDefaultColor calls
      .replace(/"([^"]+)"\.SetDefaultColor\s*\([^)]*\);/g, '// "$1".SetDefaultColor removed - use Plot() with color parameter')
      .replace(/"([^"]+)"\.SetLineWeight\s*\([^)]*\);/g, '// "$1".SetLineWeight removed - use Plot() with stroke parameter');

    // Apply auto-fixes for common issues
    autoFixPatterns.forEach(fix => {
      convertedCode = convertedCode.replace(fix.pattern, fix.fix);
    });

    // Remove ThinkScript specific syntax
    convertedCode = convertedCode
      .replace(/declare\s+.*?;/g, '') // Remove declare statements
      .replace(/input\s+.*?;/g, '') // Remove input statements (handled in header)
      .replace(/def\s+.*?;/g, '') // Remove def statements (handled above)
      .replace(/plot\s+.*?;/g, '') // Remove plot statements (handled above)
      .replace(/plotshape\s+.*?;/g, '') // Remove plotshape statements (handled above)
      .replace(/DefineGlobalColor\s*\([^)]*\);/g, '// DefineGlobalColor removed - use Brushes instead')
      .replace(/AddCloud\s*\([^)]*\);/g, '// AddCloud removed - not available in NinjaTrader')
      .replace(/globalColor\s*\([^)]*\)/g, 'Brushes.Transparent') // Replace globalColor with transparent brush
      .replace(/Plot\.SetDefaultColor\s*\([^)]*\);/g, '// Plot.SetDefaultColor removed - use Plot() with color parameter')
      .replace(/Plot\.SetLineWeight\s*\([^)]*\);/g, '// Plot.SetLineWeight removed - use Plot() with stroke parameter');

    // Add footer with proper NinjaTrader generated code
    const footer = `
		}

		#region Properties
		${inputParams.join('\n\t\t')}
		#endregion
	}
}

#region NinjaScript generated code. Neither change nor remove.

namespace NinjaTrader.NinjaScript.Indicators
{
	public partial class Indicator : NinjaTrader.Gui.NinjaScript.IndicatorRenderBase
	{
		private ${indicatorName}[] cache${indicatorName};
		public ${indicatorName} ${indicatorName}()
		{
			return ${indicatorName}(Input);
		}

		public ${indicatorName} ${indicatorName}(ISeries<double> input)
		{
			if (cache${indicatorName} != null)
				for (int idx = 0; idx < cache${indicatorName}.Length; idx++)
					if (cache${indicatorName}[idx] != null && cache${indicatorName}[idx].EqualsInput(input))
						return cache${indicatorName}[idx];
			return CacheIndicator<${indicatorName}>(new ${indicatorName}(){ }, input, ref cache${indicatorName});
		}
	}
}

namespace NinjaTrader.NinjaScript.MarketAnalyzerColumns
{
	public partial class MarketAnalyzerColumn : MarketAnalyzerColumnBase
	{
		public Indicators.${indicatorName} ${indicatorName}()
		{
			return indicator.${indicatorName}(Input);
		}

		public Indicators.${indicatorName} ${indicatorName}(ISeries<double> input)
		{
			return indicator.${indicatorName}(input);
		}
	}
}

namespace NinjaTrader.NinjaScript.Strategies
{
	public partial class Strategy : NinjaTrader.Gui.NinjaScript.StrategyRenderBase
	{
		public Indicators.${indicatorName} ${indicatorName}()
		{
			return indicator.${indicatorName}(Input);
		}

		public Indicators.${indicatorName} ${indicatorName}(ISeries<double> input)
		{
			return indicator.${indicatorName}(input);
		}
	}
}

#endregion`;

    const finalCode = header + '\n' + convertedCode + '\n' + footer;

    return {
      success: true,
      code: finalCode,
      errors: [],
      iteration,
      requiresManualFix: false
    };
  } catch (error) {
    console.error('Conversion error:', error);
    return {
      success: false,
      code: '',
      errors: ['Failed to convert ThinkScript to NinjaScript'],
      iteration,
      requiresManualFix: true
    };
  }
}

// Apply fixes based on previous compilation errors
function applyErrorFixes(code: string, previousErrors: CompilationError[]): string {
  let fixedCode = code;
  
  for (const error of previousErrors) {
    switch (error.category) {
      case 'syntax':
        // Add missing semicolons, braces, etc.
        if (error.message.includes(';')) {
          fixedCode = fixedCode.replace(/(\w+)\s*$/gm, '$1;');
        }
        break;
        
      case 'reference':
        // Try alternative function names or add using statements
        if (error.message.includes('does not exist')) {
          // Add common NinjaTrader using statements
          fixedCode = fixedCode.replace(
            /using NinjaTrader\.NinjaScript\.Indicators;/,
            `using NinjaTrader.NinjaScript.Indicators;
using NinjaTrader.NinjaScript.Strategies;`
          );
        }
        break;
        
      case 'semantic':
        // Add type casting for conversion issues
        if (error.message.includes('convert')) {
          fixedCode = fixedCode.replace(
            /(\w+)\s*=\s*(\w+)/g,
            '$1 = (double)$2'
          );
        }
        break;
    }
  }
  
  return fixedCode;
}

// Process NinjaTrader error log and suggest fixes
export async function processCompilationErrors(
  errorLogContent: string,
  currentCode: string,
  iteration: number
): Promise<{
  analysis: { errors: Array<{ line: number; message: string }>; suggestions: string[] };
  suggestedFixes: string;
  canAutoFix: boolean;
  nextIterationCode?: string;
}> {
  const errors = parseNinjaTraderErrors(errorLogContent);
  const analysis = analyzeErrors(errors);
  
  // Generate suggested fixes
  const suggestedFixes = generateErrorSummary(analysis);
  
  // Determine if we can auto-fix
  const canAutoFix = !analysis.requiresManualFix && iteration < 3;
  
  // Generate next iteration code if possible
  let nextIterationCode: string | undefined;
  if (canAutoFix) {
    const result = await convertThinkScriptToNinjaScript(currentCode, iteration + 1, errors);
    nextIterationCode = result.code;
  }
  
  return {
    analysis: {
      errors: errors.map(error => ({ line: error.line, message: error.message })),
      suggestions: analysis.suggestions
    },
    suggestedFixes,
    canAutoFix,
    nextIterationCode
  };
}

// Helper function to validate ThinkScript syntax
export function validateThinkScript(code: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Basic validation checks
  if (!code.trim()) {
    errors.push('Code cannot be empty');
  }
  
  // Check for basic ThinkScript syntax
  if (!code.includes('plot') && !code.includes('def') && !code.includes('input')) {
    errors.push('No valid ThinkScript functions found');
  }
  
  // Check for balanced parentheses
  const openParens = (code.match(/\(/g) || []).length;
  const closeParens = (code.match(/\)/g) || []).length;
  if (openParens !== closeParens) {
    errors.push('Unbalanced parentheses');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}
