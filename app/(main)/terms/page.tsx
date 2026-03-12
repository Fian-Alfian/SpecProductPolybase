"use client";

import { motion } from "framer-motion";

const Terms = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Terms of Service
        </motion.h1>
        <p className="text-muted-foreground">Last updated: February 2026</p>
      </div>
    </section>
    <section className="section-container py-12 max-w-3xl mx-auto prose prose-sm dark:prose-invert">
      <h2 className="text-xl font-bold text-brand-navy">1. Acceptance of Terms</h2>
      <p className="text-muted-foreground">By accessing or using PolyBase, you agree to be bound by these Terms of Service. If you do not agree, you may not use our platform or services.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">2. Use of Services</h2>
      <p className="text-muted-foreground">PolyBase provides a materials database for engineering professionals. You agree to use the platform only for lawful purposes and in accordance with these terms. Unauthorized scraping, redistribution, or commercial resale of data is prohibited.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">3. Accounts</h2>
      <p className="text-muted-foreground">You are responsible for maintaining the confidentiality of your account credentials. You agree to notify us immediately of any unauthorized use. PolyBase reserves the right to suspend accounts that violate these terms.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">4. Intellectual Property</h2>
      <p className="text-muted-foreground">All content, data, and software on PolyBase are the property of PolyBase or its licensors. Material data sheets remain the property of their respective manufacturers and are licensed for reference use only.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">5. Limitation of Liability</h2>
      <p className="text-muted-foreground">PolyBase provides material data for informational purposes. While we strive for accuracy, we do not guarantee that all data is error-free. Users should independently verify critical engineering parameters before use in production applications.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">6. Modifications</h2>
      <p className="text-muted-foreground">We reserve the right to modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the updated terms.</p>
    </section>
  </div>
);

export default Terms;

