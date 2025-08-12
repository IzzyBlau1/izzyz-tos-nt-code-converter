import { CodeConverter } from '@/components/CodeConverter';

export default function NinjaScriptConverterPage() {
  return (
    <CodeConverter
      sourceLanguage="csharp"
      targetLanguage="thinkscript"
      sourceLanguageName="NinjaScript"
      targetLanguageName="ThinkScript"
    />
  );
}

