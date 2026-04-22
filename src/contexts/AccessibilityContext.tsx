import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface AccessibilityContextType {
  fontSize: number;
  setFontSize: (size: number) => void;
  highContrast: boolean;
  setHighContrast: (on: boolean) => void;
  reducedMotion: boolean;
  setReducedMotion: (on: boolean) => void;
  speakText: (text: string) => void;
  stopSpeaking: () => void;
  isSpeaking: boolean;
}

const AccessibilityContext = createContext<AccessibilityContextType>({} as AccessibilityContextType);

export const useAccessibility = () => useContext(AccessibilityContext);

export const AccessibilityProvider = ({ children }: { children: ReactNode }) => {
  const [fontSize, setFontSizeState] = useState(() => {
    return parseInt(localStorage.getItem("a11y-font-size") || "16");
  });
  const [highContrast, setHighContrastState] = useState(() => {
    return localStorage.getItem("a11y-high-contrast") === "true";
  });
  const [reducedMotion, setReducedMotionState] = useState(() => {
    return localStorage.getItem("a11y-reduced-motion") === "true";
  });
  const [isSpeaking, setIsSpeaking] = useState(false);

  const setFontSize = (size: number) => {
    setFontSizeState(size);
    localStorage.setItem("a11y-font-size", size.toString());
  };

  const setHighContrast = (on: boolean) => {
    setHighContrastState(on);
    localStorage.setItem("a11y-high-contrast", on.toString());
  };

  const setReducedMotion = (on: boolean) => {
    setReducedMotionState(on);
    localStorage.setItem("a11y-reduced-motion", on.toString());
  };

  const speakText = (text: string) => {
    if (!text) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [fontSize]);

  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add("high-contrast");
    } else {
      document.documentElement.classList.remove("high-contrast");
    }
  }, [highContrast]);

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.classList.add("reduce-motion");
    } else {
      document.documentElement.classList.remove("reduce-motion");
    }
  }, [reducedMotion]);

  return (
    <AccessibilityContext.Provider
      value={{ fontSize, setFontSize, highContrast, setHighContrast, reducedMotion, setReducedMotion, speakText, stopSpeaking, isSpeaking }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};
