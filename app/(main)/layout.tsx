"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ComparisonTray from "@/components/ComparisonTray";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <ComparisonTray />
      <Footer />
    </div>
  );
}
