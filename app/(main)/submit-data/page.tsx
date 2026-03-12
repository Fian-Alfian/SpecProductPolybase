"use client";

import { motion } from "framer-motion";
import { Upload, FileText, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const SubmitData = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Submit Material Data
        </motion.h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          Contribute to the world's most comprehensive plastics database. Submit your material data sheets for verification and inclusion.
        </p>
      </div>
    </section>

    <section className="section-container py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { icon: Upload, title: "Upload Data Sheet", desc: "Submit manufacturer TDS/SDS documents for processing." },
          { icon: FileText, title: "Review & Verify", desc: "Our team validates data against ISO/ASTM standards." },
          { icon: CheckCircle, title: "Published", desc: "Verified data is added to the PolyBase catalog." },
        ].map((step, i) => (
          <motion.div key={step.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card-surface p-6 text-center">
            <step.icon className="h-10 w-10 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-brand-navy mb-2">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="card-surface p-6 md:p-8 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-brand-navy mb-6">Submission Form</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Material Name</label>
              <Input placeholder="e.g. Ultramid A3WG6" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Manufacturer</label>
              <Input placeholder="e.g. BASF" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Polymer Family</label>
            <Select>
              <SelectTrigger><SelectValue placeholder="Select polymer family" /></SelectTrigger>
              <SelectContent>
                {["PA (Polyamide)", "PP (Polypropylene)", "PE (Polyethylene)", "ABS", "PC (Polycarbonate)", "POM (Polyoxymethylene)", "Other"].map(v => (
                  <SelectItem key={v} value={v.toLowerCase()}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Additional Notes</label>
            <Textarea placeholder="Include any relevant details about this material submission..." className="min-h-[100px]" />
          </div>
          <Button className="w-full gap-2"><Upload className="h-4 w-4" /> Submit for Review</Button>
        </div>
      </div>
    </section>
  </div>
);

export default SubmitData;

