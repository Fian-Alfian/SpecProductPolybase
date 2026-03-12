"use client";

import { motion } from "framer-motion";

const Privacy = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Privacy Policy
        </motion.h1>
        <p className="text-muted-foreground">Last updated: February 2026</p>
      </div>
    </section>
    <section className="section-container py-12 max-w-3xl mx-auto prose prose-sm dark:prose-invert">
      <h2 className="text-xl font-bold text-brand-navy">1. Information We Collect</h2>
      <p className="text-muted-foreground">We collect information you provide directly, such as your name, email address, company affiliation, and material inquiry details when you create an account or contact our team. We also collect usage data automatically, including browser type, IP address, and pages visited.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">2. How We Use Your Information</h2>
      <p className="text-muted-foreground">Your information is used to provide and improve PolyBase services, personalize your experience, communicate updates, and ensure platform security. We do not sell personal data to third parties.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">3. Data Storage & Security</h2>
      <p className="text-muted-foreground">All data is stored on encrypted servers within the European Union. We implement industry-standard security measures including TLS encryption, regular audits, and access controls to protect your information.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">4. Cookies</h2>
      <p className="text-muted-foreground">We use essential cookies for platform functionality and optional analytics cookies to improve our services. You can manage cookie preferences at any time through our Cookie Settings page.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">5. Your Rights</h2>
      <p className="text-muted-foreground">Under GDPR, you have the right to access, correct, delete, or export your personal data. To exercise these rights, contact our data protection team at privacy@polybase.io.</p>
      <h2 className="text-xl font-bold text-brand-navy mt-8">6. Contact</h2>
      <p className="text-muted-foreground">For privacy-related inquiries, reach us at privacy@polybase.io or via the Contact page.</p>
    </section>
  </div>
);

export default Privacy;

