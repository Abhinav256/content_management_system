import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useActivityStats } from "@/hooks/useActivityLog";
import { useFavorites } from "@/hooks/useFavorites";
import { motion } from "framer-motion";
import { User, BookOpen, Search, Heart, Calendar, Palette, Pencil, Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const ProfilePage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { data: stats } = useActivityStats();
  const { data: favorites } = useFavorites();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editGender, setEditGender] = useState("");

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: { display_name?: string; bio?: string }) => {
      const { error } = await supabase.from("profiles").update(updates).eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
      setEditing(false);
    },
  });

  const startEditing = () => {
    setEditName(profile?.display_name || "");
    setEditBio(profile?.bio || "");
    const genderMatch = profile?.bio?.match(/^\[(\w+)\]\s*/);
    if (genderMatch) {
      setEditGender(genderMatch[1]);
      setEditBio(profile?.bio?.replace(/^\[\w+\]\s*/, "") || "");
    } else {
      setEditGender("");
    }
    setEditing(true);
  };

  const saveEdits = () => {
    const bioWithGender = editGender ? `[${editGender}] ${editBio}` : editBio;
    updateProfile.mutate({ display_name: editName, bio: bioWithGender });
  };

  const displayGender = profile?.bio?.match(/^\[(\w+)\]/)?.[1] || "Not set";
  const displayBio = profile?.bio?.replace(/^\[\w+\]\s*/, "") || "";

  const statCards = [
    { icon: BookOpen, label: "Books Viewed", value: stats?.totalViews || 0, color: "text-primary" },
    { icon: Search, label: "Searches", value: stats?.totalSearches || 0, color: "text-accent" },
    { icon: Heart, label: "Favorites", value: favorites?.length || 0, color: "text-destructive" },
    { icon: Palette, label: "Theme", value: theme, color: "text-warning" },
  ];

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        {/* Profile header */}
        <div className="bg-card rounded-xl p-6 shadow-card border border-border">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center">
                <User className="w-7 h-7 text-primary-foreground" />
              </div>
              <div className="space-y-0.5">
                {editing ? (
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[11px] text-muted-foreground mb-0.5 block">Display Name</label>
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-secondary/50 border-border h-8 text-xs"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-muted-foreground mb-0.5 block">Gender</label>
                      <select
                        value={editGender}
                        onChange={(e) => setEditGender(e.target.value)}
                        className="w-full bg-secondary/50 text-secondary-foreground text-xs rounded-md px-2.5 py-1.5 border border-border outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">Prefer not to say</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-muted-foreground mb-0.5 block">Bio</label>
                      <Input
                        value={editBio}
                        onChange={(e) => setEditBio(e.target.value)}
                        className="bg-secondary/50 border-border h-8 text-xs"
                        placeholder="Tell us about yourself..."
                      />
                    </div>
                    <div className="flex gap-1.5 pt-0.5">
                      <Button size="sm" onClick={saveEdits} disabled={updateProfile.isPending} className="gap-1 rounded-md gradient-primary text-primary-foreground text-[11px] h-7 px-3">
                        <Check className="w-3 h-3" /> Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditing(false)} className="gap-1 rounded-md text-[11px] h-7 px-3">
                        <X className="w-3 h-3" /> Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h1 className="font-display text-xl font-bold text-foreground">{profile?.display_name || user?.email}</h1>
                    <p className="text-muted-foreground text-xs">{user?.email}</p>
                    <p className="text-muted-foreground text-[11px]">Gender: {displayGender}</p>
                    {displayBio && <p className="text-muted-foreground text-xs mt-0.5">{displayBio}</p>}
                    <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      Joined {new Date(user?.created_at || "").toLocaleDateString()}
                    </div>
                  </>
                )}
              </div>
            </div>
            {!editing && (
              <Button variant="outline" size="sm" onClick={startEditing} className="gap-1 rounded-md text-[11px] h-7">
                <Pencil className="w-3 h-3" /> Edit
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {statCards.map(({ icon: Icon, label, value, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-card rounded-lg p-4 shadow-card border border-border text-center"
            >
              <Icon className={`w-5 h-5 mx-auto mb-1.5 ${color}`} />
              <p className="font-display text-lg font-bold text-foreground">{typeof value === "number" ? value : value}</p>
              <p className="text-[11px] text-muted-foreground">{label}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent searches */}
        {stats?.recentSearches && stats.recentSearches.length > 0 && (
          <div className="bg-card rounded-xl p-5 shadow-card border border-border">
            <h2 className="font-display text-sm font-semibold text-foreground mb-3">Recent Searches</h2>
            <div className="flex flex-wrap gap-1.5">
              {stats.recentSearches.map((q) => (
                <span key={q} className="px-2.5 py-1 rounded-md bg-secondary text-secondary-foreground text-xs">
                  {q}
                </span>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ProfilePage;
