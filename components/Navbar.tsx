import { useState, useEffect } from "react"; // Tambahkan useEffect
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useComparison } from "@/context/ComparisonContext";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import UserAvatarMenu from "@/components/UserAvatarMenu";

const navLinks = [
  { to: "/catalog", label: "Catalog" },
  { to: "/suppliers", label: "Suppliers" },
  { to: "/comparison", label: "Comparison" },
  { to: "/support", label: "Support" },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // 1. Tambahkan state mounted
  const pathname = usePathname();
  const { selectedMaterials } = useComparison();
  const { theme, setTheme } = useTheme();
  const { isLoggedIn } = useAuth();

  // 2. Gunakan useEffect untuk menandai bahwa komponen sudah di-mount di client
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border">
      <div className="section-container flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2">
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
          <span className="text-xl font-bold text-brand-navy tracking-tight">PT DUTABUDI TULUSREJO</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              href={link.to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === link.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
              {link.to === "/comparison" && selectedMaterials.length > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold rounded-full bg-primary text-primary-foreground">
                  {selectedMaterials.length}
                </span>
              )}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Toggle dark mode"
          >
            {/* 3. Render ikon hanya jika sudah mounted */}
            {mounted ? (
              theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />
            ) : (
              <div className="h-5 w-5" /> // Placeholder agar layout tidak goyang
            )}
          </button>
          {isLoggedIn ? (
            <UserAvatarMenu />
          ) : (
            <Link href="/login" className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              Log In
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-border overflow-hidden bg-card"
          >
            <div className="section-container py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  href={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium ${
                    pathname === link.to
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                  {link.to === "/comparison" && selectedMaterials.length > 0 && (
                    <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold rounded-full bg-primary text-primary-foreground">
                      {selectedMaterials.length}
                    </span>
                  )}
                </Link>
              ))}
              <hr className="my-2 border-border" />
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted flex items-center gap-2"
              >
                {/* 4. Terapkan logika yang sama di mobile menu */}
                {mounted ? (
                  <>
                    {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    {theme === "dark" ? "Light Mode" : "Dark Mode"}
                  </>
                ) : (
                  <div className="h-4 w-4" />
                )}
              </button>
              {isLoggedIn ? (
                <div className="px-4 py-3">
                  <UserAvatarMenu />
                </div>
              ) : (
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted">
                    Log In
                  </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;