import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type LayoutMode = "grid" | "list";

interface LayoutContextType {
  layout: LayoutMode;
  setLayout: (mode: LayoutMode) => void;
}

const LayoutContext = createContext<LayoutContextType>({ layout: "grid", setLayout: () => {} });

export const useLayout = () => useContext(LayoutContext);

export const LayoutProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [layout, setLayoutState] = useState<LayoutMode>(() => {
    return (localStorage.getItem("layout-preference") as LayoutMode) || "grid";
  });

  const setLayout = async (mode: LayoutMode) => {
    setLayoutState(mode);
    localStorage.setItem("layout-preference", mode);
    if (user) {
      await supabase.from("profiles").update({ layout_preference: mode }).eq("user_id", user.id);
    }
  };

  // Load preference from DB on login
  useEffect(() => {
    if (user) {
      supabase
        .from("profiles")
        .select("layout_preference")
        .eq("user_id", user.id)
        .single()
        .then(({ data }) => {
          if (data?.layout_preference) {
            setLayoutState(data.layout_preference as LayoutMode);
            localStorage.setItem("layout-preference", data.layout_preference);
          }
        });
    }
  }, [user]);

  return (
    <LayoutContext.Provider value={{ layout, setLayout }}>
      {children}
    </LayoutContext.Provider>
  );
};
