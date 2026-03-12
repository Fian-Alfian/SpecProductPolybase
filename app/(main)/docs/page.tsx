"use client";

import { motion } from "framer-motion";
import { Book, Code, Database, FlaskConical } from "lucide-react";

const sections = [
  { icon: Book, title: "Getting Started", desc: "Introduction to PolyBase, account setup, and navigation basics.", links: ["Quick Start Guide", "Account Setup", "Dashboard Overview"] },
  { icon: Database, title: "Material Data", desc: "Understanding our data structure, verification methodology, and search tools.", links: ["Data Schema", "Search & Filters", "Property Definitions"] },
  { icon: Code, title: "API Integration", desc: "REST API endpoints, authentication, rate limits, and SDK guides.", links: ["Authentication", "Endpoints Reference", "Rate Limits"] },
  { icon: FlaskConical, title: "Simulation Export", desc: "Exporting material cards for CAE solvers and simulation environments.", links: ["ANSYS Export", "SolidWorks Export", "Siemens NX Export"] },
];

const Docs = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Documentation
        </motion.h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          Technical documentation, API references, and integration guides for the PolyBase platform.
        </p>
      </div>
    </section>

    <section className="section-container py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section, i) => (
          <motion.div key={section.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card-surface-hover p-6">
            <div className="flex items-center gap-3 mb-4">
              <section.icon className="h-6 w-6 text-primary" />
              <h3 className="text-lg font-semibold text-brand-navy">{section.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{section.desc}</p>
            <ul className="space-y-2">
              {section.links.map(link => (
                <li key={link} className="text-sm text-primary hover:underline cursor-pointer">{link}</li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  </div>
);

export default Docs;

