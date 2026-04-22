import { useState } from "react";
import { Languages, Volume2, ArrowRightLeft, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { toast } from "sonner";

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese" },
  { code: "ar", name: "Arabic" },
  { code: "hi", name: "Hindi" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "bn", name: "Bengali" },
  { code: "tr", name: "Turkish" },
  { code: "nl", name: "Dutch" },
  { code: "pl", name: "Polish" },
  { code: "sv", name: "Swedish" },
  { code: "th", name: "Thai" },
];

const TranslatorPage = () => {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("es");
  const [isTranslating, setIsTranslating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setIsTranslating(true);
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(inputText.slice(0, 500))}&langpair=${sourceLang}|${targetLang}`
      );
      const data = await res.json();
      if (data.responseData?.translatedText) {
        setOutputText(data.responseData.translatedText);
      } else {
        toast.error("Translation failed. Please try again.");
      }
    } catch {
      toast.error("Translation service unavailable");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText);
    setOutputText(inputText);
  };

  const handleSpeak = (text: string, lang: string) => {
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2.5 mb-6">
          <Languages className="w-5 h-5 text-primary" />
          <h1 className="font-display text-2xl font-bold text-foreground">Translator</h1>
        </div>

        {/* Language selectors */}
        <div className="flex items-center gap-2 mb-4">
          <select
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="flex-1 h-9 rounded-md bg-card border border-border text-foreground px-3 text-xs font-medium appearance-none cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.name}</option>
            ))}
          </select>

          <button
            onClick={handleSwapLanguages}
            className="w-9 h-9 rounded-md bg-card border border-border flex items-center justify-center hover:bg-primary/8 hover:text-primary transition-colors shrink-0"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
          </button>

          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="flex-1 h-9 rounded-md bg-card border border-border text-foreground px-3 text-xs font-medium appearance-none cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.name}</option>
            ))}
          </select>
        </div>

        {/* Input / Output */}
        <div className="grid md:grid-cols-2 gap-3">
          <div className="bg-card rounded-lg p-3.5 shadow-card border border-border">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                {LANGUAGES.find((l) => l.code === sourceLang)?.name}
              </span>
              <button onClick={() => handleSpeak(inputText, sourceLang)} className="text-muted-foreground hover:text-primary transition-colors" title="Listen">
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text to translate..."
              className="w-full h-32 bg-transparent text-foreground placeholder:text-muted-foreground resize-none outline-none text-xs leading-relaxed"
              maxLength={500}
            />
            <span className="text-[10px] text-muted-foreground">{inputText.length}/500</span>
          </div>

          <div className="bg-card rounded-lg p-3.5 shadow-card border border-border">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                {LANGUAGES.find((l) => l.code === targetLang)?.name}
              </span>
              <div className="flex items-center gap-1.5">
                <button onClick={() => handleSpeak(outputText, targetLang)} className="text-muted-foreground hover:text-primary transition-colors" title="Listen">
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={handleCopy} className="text-muted-foreground hover:text-primary transition-colors" title="Copy">
                  {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div className="w-full h-32 text-foreground text-xs leading-relaxed overflow-y-auto">
              {isTranslating ? (
                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                  <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  Translating...
                </div>
              ) : (
                outputText || <span className="text-muted-foreground">Translation will appear here...</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <Button
            onClick={handleTranslate}
            disabled={isTranslating || !inputText.trim()}
            size="sm"
            className="gradient-primary text-primary-foreground font-medium px-6 h-9 rounded-md text-xs"
          >
            {isTranslating ? "Translating..." : "Translate"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default TranslatorPage;
