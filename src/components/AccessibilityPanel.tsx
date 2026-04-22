import { useState } from "react";
import { Accessibility, Type, Eye, Volume2, VolumeX, Minus, Plus, Zap } from "lucide-react";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { motion, AnimatePresence } from "framer-motion";

const AccessibilityPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { fontSize, setFontSize, highContrast, setHighContrast, reducedMotion, setReducedMotion, isSpeaking, stopSpeaking } = useAccessibility();

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 left-4 z-50 w-12 h-12 rounded-full gradient-primary shadow-glow flex items-center justify-center hover:scale-110 transition-transform"
        aria-label="Accessibility settings"
      >
        <Accessibility className="w-5 h-5 text-primary-foreground" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-20 left-4 z-50 w-72 glass rounded-2xl shadow-card border border-border p-5 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-foreground text-sm">Accessibility</h3>
              <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground text-xs">
                Close
              </button>
            </div>

            {/* Font Size */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Type className="w-3.5 h-3.5" />
                <span>Font Size: {fontSize}px</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                  className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary/10 transition-colors"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full gradient-primary rounded-full transition-all"
                    style={{ width: `${((fontSize - 12) / 12) * 100}%` }}
                  />
                </div>
                <button
                  onClick={() => setFontSize(Math.min(24, fontSize + 2))}
                  className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary/10 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* High Contrast */}
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                highContrast ? "bg-primary/10 text-primary border border-primary/30" : "bg-secondary text-secondary-foreground"
              }`}
            >
              <Eye className="w-4 h-4" />
              High Contrast
              <span className="ml-auto text-xs">{highContrast ? "ON" : "OFF"}</span>
            </button>

            {/* Reduced Motion */}
            <button
              onClick={() => setReducedMotion(!reducedMotion)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                reducedMotion ? "bg-primary/10 text-primary border border-primary/30" : "bg-secondary text-secondary-foreground"
              }`}
            >
              <Zap className="w-4 h-4" />
              Reduced Motion
              <span className="ml-auto text-xs">{reducedMotion ? "ON" : "OFF"}</span>
            </button>

            {/* Stop Speaking */}
            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm bg-destructive/10 text-destructive"
              >
                <VolumeX className="w-4 h-4" />
                Stop Speaking
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AccessibilityPanel;
