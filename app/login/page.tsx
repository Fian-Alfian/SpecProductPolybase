"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Hexagon, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(email, password);
    if (success) {
      const isAdmin = email === "admin@dutabudi.com";
      toast({
        title: "Welcome back!",
        description: isAdmin ? "Logged in as Admin." : "Logged in as Member.",
      });
      router.push(isAdmin ? "/admin/dashboard" : "/");
    } else {
      toast({ title: "Login failed", description: "Please enter valid credentials.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 border border-primary-foreground/30 rounded-full" />
          <div className="absolute bottom-32 right-20 w-96 h-96 border border-primary-foreground/20 rounded-full" />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 border border-primary-foreground/20 rounded-full" />
        </div>
        <div className="relative z-10 text-primary-foreground max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="relative h-9 w-9 overflow-hidden rounded-md">
              <Image
                src="/logoheader.png"
                alt="PT Dutabudi Tulusrejo Logo"
                width={36}
                height={36}
                className="object-contain transition-transform group-hover:scale-110"
                priority
              />
            </div>
            <span className="text-3xl font-bold tracking-tight">PT DUTABUDI TULUSREJO</span>
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-6">The Global Standard for Plastic Material Data</h2>
          <p className="text-primary-foreground/80 text-lg leading-relaxed">Access 12,000+ polymer datasheets, simulation-ready material cards, and ISO-verified technical specifications.</p>
          <div className="mt-10 space-y-4">
            {["ISO/ASTM verified data", "Simulation-ready exports", "Enterprise collaboration"].map((item) => (
              <div key={item} className="flex items-center gap-3 text-primary-foreground/90">
                <div className="w-1.5 h-1.5 rounded-full bg-primary-foreground/80" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="mt-10 p-4 rounded-lg bg-primary-foreground/10 border border-primary-foreground/20">
            <p className="text-xs text-primary-foreground/70">
              <strong>Demo credentials:</strong><br />
              Member: any email + any password<br />
              Admin: admin@dutabudi.com / admin123
            </p>
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <Hexagon className="h-8 w-8 text-primary" strokeWidth={2.5} />
            <span className="text-2xl font-bold tracking-tight text-foreground">Dutabudi</span>
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-2">{isSignUp ? "Create your account" : "Welcome back"}</h1>
          <p className="text-muted-foreground mb-8">{isSignUp ? "Start accessing the world's largest polymer database." : "Sign in to access your material library."}</p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {isSignUp && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Full Name</label>
                <input type="text" placeholder="John Doe" className="w-full h-11 px-4 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm" />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full h-11 pl-10 pr-4 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-foreground">Password</label>
                {!isSignUp && (<button type="button" className="text-xs text-primary hover:underline">Forgot password?</button>)}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full h-11 pl-10 pr-11 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button type="submit" className="w-full h-11 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
              {isSignUp ? "Create Account" : "Sign In"} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground lg:hidden">
            <strong>Demo:</strong> Member → any email/password · Admin → admin@dutabudi.com / admin123
          </div>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button onClick={() => setIsSignUp(!isSignUp)} className="text-primary font-medium hover:underline">{isSignUp ? "Sign in" : "Sign up"}</button>
          </div>

          <p className="mt-10 text-center text-xs text-muted-foreground">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>{" "}and{" "}
            <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
