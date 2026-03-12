"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Shield, CreditCard, Save, Camera } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "@/hooks/use-toast";

const Settings = () => {
  const { userName, userEmail } = useAuth();
  const [name, setName] = useState(userName);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Profile updated", description: "Your profile information has been saved." });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match.", variant: "destructive" });
      return;
    }
    toast({ title: "Password changed", description: "Your password has been updated successfully." });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="min-h-screen">
      <div className="section-container py-8 max-w-3xl">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Settings</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-brand-navy mb-1">Account Settings</h1>
          <p className="text-muted-foreground mb-8">Manage your profile, security, and subscription.</p>
        </motion.div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="general" className="gap-1.5">
              <User className="h-4 w-4" /> General
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-1.5">
              <Shield className="h-4 w-4" /> Security
            </TabsTrigger>
            <TabsTrigger value="subscription" className="gap-1.5">
              <CreditCard className="h-4 w-4" /> Subscription
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-surface p-6">
              <h2 className="text-lg font-semibold text-brand-navy mb-4">Profile Information</h2>
              <form onSubmit={handleSaveGeneral} className="space-y-4">
                <div className="flex items-center gap-5 mb-2">
                  <div className="relative group">
                    <Avatar className="h-20 w-20">
                      {avatarPreview ? (
                        <AvatarImage src={avatarPreview} alt="Profile" />
                      ) : (
                        <AvatarFallback className="bg-primary text-primary-foreground text-xl font-semibold">
                          {name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "U"}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center rounded-full bg-foreground/40 opacity-0 group-hover:opacity-100 active:opacity-100 md:active:opacity-0 transition-opacity touch-manipulation"
                    >
                      <Camera className="h-5 w-5 text-white" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setAvatarPreview(reader.result as string);
                          reader.readAsDataURL(file);
                          toast({ title: "Photo updated", description: "Your profile picture has been changed." });
                        }
                      }}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-brand-navy">Profile Photo</p>
                    <p className="text-xs text-muted-foreground mb-2">Click the avatar to upload a new photo.</p>
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-outline text-xs px-3 py-1">Upload Photo</button>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><Label htmlFor="name">Full Name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></div>
                  <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" value={userEmail} disabled className="opacity-60" /></div>
                  <div className="space-y-2"><Label htmlFor="jobTitle">Job Title</Label><Input id="jobTitle" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Materials Engineer" /></div>
                  <div className="space-y-2"><Label htmlFor="company">Company</Label><Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Acme Corp" /></div>
                </div>
                <div className="flex justify-end pt-2"><button type="submit" className="btn-primary text-sm"><Save className="h-4 w-4" /> Save Changes</button></div>
              </form>
            </motion.div>
          </TabsContent>

          <TabsContent value="security">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="card-surface p-6">
                <h2 className="text-lg font-semibold text-brand-navy mb-4">Change Password</h2>
                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                  <div className="space-y-2"><Label htmlFor="currentPassword">Current Password</Label><Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></div>
                  <div className="space-y-2"><Label htmlFor="newPassword">New Password</Label><Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
                  <div className="space-y-2"><Label htmlFor="confirmPassword">Confirm New Password</Label><Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></div>
                  <button type="submit" className="btn-primary text-sm"><Shield className="h-4 w-4" /> Update Password</button>
                </form>
              </div>
              <div className="card-surface p-6">
                <h2 className="text-lg font-semibold text-brand-navy mb-2">Two-Factor Authentication</h2>
                <p className="text-sm text-muted-foreground mb-4">Add an extra layer of security to your account.</p>
                <div className="flex items-center gap-3"><Switch checked={twoFaEnabled} onCheckedChange={setTwoFaEnabled} /><span className="text-sm font-medium">{twoFaEnabled ? "Enabled" : "Disabled"}</span></div>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="subscription">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-surface p-6">
              <h2 className="text-lg font-semibold text-brand-navy mb-2">Your Plan</h2>
              <div className="flex items-center gap-3 mb-4"><span className="tag-primary text-sm">Member — Free Tier</span></div>
              <p className="text-sm text-muted-foreground mb-4">You have access to the full material catalog, up to 4 material comparisons, and PDF datasheet downloads.</p>
              <div className="grid gap-3 sm:grid-cols-3 text-center">
                <div className="card-surface p-4"><div className="text-2xl font-bold text-brand-navy">12k+</div><div className="text-xs text-muted-foreground mt-1">Materials</div></div>
                <div className="card-surface p-4"><div className="text-2xl font-bold text-brand-navy">4</div><div className="text-xs text-muted-foreground mt-1">Comparison Slots</div></div>
                <div className="card-surface p-4"><div className="text-2xl font-bold text-brand-navy">∞</div><div className="text-xs text-muted-foreground mt-1">PDF Downloads</div></div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Settings;
