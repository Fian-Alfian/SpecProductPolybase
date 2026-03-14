"use client";

import { motion } from "framer-motion";
import { Briefcase, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const openings = [
  { title: "Senior Materials Engineer", location: "Berlin, DE", type: "Full-time" },
  { title: "Full-Stack Developer", location: "Remote (EU)", type: "Full-time" },
  { title: "Data Verification Analyst", location: "Munich, DE", type: "Full-time" },
  { title: "Technical Writer", location: "Remote", type: "Contract" },
];

const Careers = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Careers at Dutabudi
        </motion.h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          Join a team building the global standard for engineering material data.
        </p>
      </div>
    </section>
    <section className="section-container py-12 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-brand-navy mb-6">Open Positions</h2>
      <div className="space-y-4">
        {openings.map(job => (
          <div key={job.title} className="card-surface-hover p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-brand-navy flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" />{job.title}</h3>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="h-3 w-3" />{job.location} · {job.type}</p>
            </div>
            <Button variant="outline" size="sm">View Details</Button>
          </div>
        ))}
      </div>
    </section>
  </div>
);

export default Careers;

