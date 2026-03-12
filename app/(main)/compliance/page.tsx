"use client";

import { motion } from "framer-motion";
import { Shield, FileCheck, Globe, Award } from "lucide-react";

const standards = [
  { icon: FileCheck, title: "ISO 10350", desc: "Single-point data acquisition for plastics — determination of comparable properties." },
  { icon: Globe, title: "REACH & RoHS", desc: "Full compliance tracking for EU chemical regulations and hazardous substance restrictions." },
  { icon: Award, title: "UL 94", desc: "Flammability classification data verified against Underwriters Laboratories standards." },
  { icon: Shield, title: "ASTM D638", desc: "Tensile property testing standards for rigid and semi-rigid plastics materials." },
];

const Compliance = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Compliance & Standards
        </motion.h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          PolyBase data is verified against international testing standards and regulatory frameworks.
        </p>
      </div>
    </section>

    <section className="section-container py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {standards.map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card-surface-hover p-6">
            <div className="flex items-center gap-3 mb-3">
              <s.icon className="h-6 w-6 text-primary" />
              <h3 className="text-lg font-semibold text-brand-navy">{s.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  </div>
);

export default Compliance;

