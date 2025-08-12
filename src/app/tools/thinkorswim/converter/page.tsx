import { CodeConverter } from '@/components/CodeConverter';

export default function ThinkScriptConverterPage() {
  return (
    <CodeConverter
      sourceLanguage="thinkscript"
      targetLanguage="csharp"
      sourceLanguageName="ThinkScript"
      targetLanguageName="NinjaScript"
    />
  );
}
