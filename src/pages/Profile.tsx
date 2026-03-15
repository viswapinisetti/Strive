import { useState, useEffect, useRef } from "react";
import { apiFetch, apiUpload } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { User, Save, Plus, X, LogOut, Camera } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function Profile() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState({ name: "", bio: "", interests: [] as string[], hobbies: [] as string[], current_status: "", avatar_url: "" });
  const [newInterest, setNewInterest] = useState("");
  const [newHobby, setNewHobby] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    apiFetch<any>("/api/profile")
      .then((data) => {
        setProfile({
          name: data.name || "",
          bio: data.bio || "",
          interests: data.interests || [],
          hobbies: data.hobbies || [],
          current_status: data.current_status || "",
          avatar_url: data.avatar_url || "",
        });
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  const uploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) { toast.error("Please select an image file"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be under 5MB"); return; }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const { avatar_url } = await apiUpload<{ avatar_url: string }>("/api/profile/avatar", formData);
      setProfile({ ...profile, avatar_url });
      toast.success("Profile picture updated!");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const addInterest = () => { if (!newInterest.trim()) return; setProfile({ ...profile, interests: [...profile.interests, newInterest.trim()] }); setNewInterest(""); };
  const addHobby = () => { if (!newHobby.trim()) return; setProfile({ ...profile, hobbies: [...profile.hobbies, newHobby.trim()] }); setNewHobby(""); };
  const removeInterest = (i: number) => setProfile({ ...profile, interests: profile.interests.filter((_, idx) => idx !== i) });
  const removeHobby = (i: number) => setProfile({ ...profile, hobbies: profile.hobbies.filter((_, idx) => idx !== i) });

  const handleSave = async () => {
    try {
      await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: profile.name,
          bio: profile.bio,
          current_status: profile.current_status,
          interests: profile.interests,
          hobbies: profile.hobbies,
        }),
      });
      toast.success("Profile saved!");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-2xl animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gradient-text">Profile</h1>
          <p className="text-muted-foreground mt-1">{user?.email}</p>
        </div>
        <Button variant="outline" onClick={signOut} className="gap-2"><LogOut className="h-4 w-4" />Sign Out</Button>
      </div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="stat-card space-y-5">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border-2 border-border">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-10 w-10 text-primary" />
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
            >
              <Camera className="h-5 w-5 text-white" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
          </div>
          <div className="flex-1 space-y-1">
            <Input placeholder="Your name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="text-lg font-medium" />
            {uploading && <p className="text-xs text-muted-foreground">Uploading...</p>}
          </div>
        </div>
        <div><label className="text-sm text-muted-foreground">Bio</label><Textarea placeholder="Tell us about yourself..." value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} /></div>
        <div><label className="text-sm text-muted-foreground">Current Status / Focus</label><Input placeholder="e.g. Learning React..." value={profile.current_status} onChange={(e) => setProfile({ ...profile, current_status: e.target.value })} /></div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Interests</label>
          <div className="flex gap-2 flex-wrap mb-2">{profile.interests.map((int, i) => <Badge key={i} variant="secondary" className="gap-1">{int}<button onClick={() => removeInterest(i)}><X className="h-3 w-3" /></button></Badge>)}</div>
          <div className="flex gap-2"><Input placeholder="Add interest" value={newInterest} onChange={(e) => setNewInterest(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addInterest()} /><Button variant="outline" size="icon" onClick={addInterest}><Plus className="h-4 w-4" /></Button></div>
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Hobbies</label>
          <div className="flex gap-2 flex-wrap mb-2">{profile.hobbies.map((h, i) => <Badge key={i} variant="secondary" className="gap-1">{h}<button onClick={() => removeHobby(i)}><X className="h-3 w-3" /></button></Badge>)}</div>
          <div className="flex gap-2"><Input placeholder="Add hobby" value={newHobby} onChange={(e) => setNewHobby(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addHobby()} /><Button variant="outline" size="icon" onClick={addHobby}><Plus className="h-4 w-4" /></Button></div>
        </div>
        <Button onClick={handleSave} className="gap-2"><Save className="h-4 w-4" />Save Profile</Button>
      </motion.div>
    </div>
  );
}
