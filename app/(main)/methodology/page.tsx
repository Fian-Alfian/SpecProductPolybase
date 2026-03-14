"use client";

import { motion } from "framer-motion";
import { FlaskConical, CheckCircle, BarChart3, RefreshCw } from "lucide-react";

const steps = [
  { icon: FlaskConical, title: "Data Acquisition", desc: "Material properties are sourced directly from manufacturer technical data sheets and independent laboratory test reports." },
  { icon: CheckCircle, title: "Verification", desc: "Each data point is cross-referenced against ISO 10350 and ASTM standards by our materials engineering team." },
  { icon: BarChart3, title: "Normalization", desc: "Data is normalized to consistent units and test conditions to enable accurate cross-material comparison." },
  { icon: RefreshCw, title: "Continuous Updates", desc: "Our database is updated bi-weekly with new materials, revised data sheets, and regulatory changes." },
];

const Methodology = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Our Methodology
        </motion.h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          How we ensure the accuracy and reliability of every data point in the Dutabudi catalog.
        </p>
      </div>
    </section>
    <section className="section-container py-12 max-w-3xl mx-auto">
      <div className="space-y-8">
        {steps.map((step, i) => (
          <motion.div key={step.title} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="flex gap-4">
            <div className="flex-shrink-0 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <step.icon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-brand-navy">{step.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{step.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  </div>
);

export default Methodology;

