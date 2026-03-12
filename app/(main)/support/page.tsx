"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Book, Monitor, Shield, Send, Mail, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const quickActions = [
  { icon: Book, title: "Technical Documentation", description: "Learn about ISO/ASTM standards and our data verification process." },
  { icon: Monitor, title: "Simulation Guides", description: "How to export material cards for ANSYS, SolidWorks, and Siemens NX." },
  { icon: Shield, title: "Account & Licensing", description: "Manage your subscription and enterprise access." },
];

const faqs = [
  { question: "Data Accuracy & Verification", answer: "All materials in PolyBase are verified through a multi-step process involving direct manufacturer data sheets and independent laboratory validation. We update our database bi-weekly to ensure simulation parameters remain current." },
  { question: "Simulation File Export Formats", answer: "PolyBase supports material card exports for ANSYS (.xml), SolidWorks (.sldmat), and Siemens NX (.matlib). Each export is pre-formatted to meet the solver's native schema requirements." },
  { question: "How to Contact Suppliers Directly?", answer: "Each material detail page includes a 'Contact Supplier' button that links you directly to the manufacturer's technical sales team. You can also browse the Suppliers directory for regional contacts." },
  { question: "Enterprise Account Management", answer: "Enterprise accounts include multi-seat licensing, SSO integration, and dedicated API access. Contact our sales team to manage your subscription or add additional seats." },
];

const Support = () => {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <section className="bg-gradient-to-b from-muted to-background border-b border-border">
        <div className="section-container py-16 md:py-24 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">Support & Resources</motion.h1>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8 text-base md:text-lg">How can our engineering team help you today? Access technical documentation or connect with a material specialist.</p>
          <div className="flex justify-center gap-3 mb-10">
            <Link href="/docs" className="gap-2 btn-primary py-2 text-sm"><Book className="h-4 w-4" /> View Documentation</Link>
            <Button variant="outline" className="gap-2">API Reference</Button>
          </div>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input type="text" placeholder="Search help articles..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="search-bar pl-12" />
          </div>
        </div>
      </section>

      <section className="section-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action, i) => (
            <motion.div key={action.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card-surface-hover p-6 cursor-pointer">
              <action.icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-lg font-semibold text-brand-navy mb-2">{action.title}</h3>
              <p className="text-sm text-muted-foreground">{action.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section-container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-bold text-brand-navy mb-2">Frequently Asked Questions</h2>
            <p className="text-sm text-muted-foreground mb-6">Common questions about our database and technical services.</p>
            <Accordion type="single" collapsible className="space-y-2">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="card-surface px-4">
                  <AccordionTrigger className="text-sm font-medium text-brand-navy hover:no-underline">{faq.question}</AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="card-surface p-6 md:p-8 h-fit">
            <h2 className="text-2xl font-bold text-brand-navy mb-2">Contact Technical Team</h2>
            <p className="text-sm text-muted-foreground mb-6">Fill out the form below and a material specialist will get back to you within 24 hours.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div><label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Full Name</label><Input placeholder="John Doe" /></div>
              <div><label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Professional Email</label><Input type="email" placeholder="john.doe@engineering-corp.com" /></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div><label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Company</label><Input placeholder="Engineering Solutions Ltd" /></div>
              <div><label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Material Inquiry Category</label>
                <Select><SelectTrigger><SelectValue placeholder="General Inquiry" /></SelectTrigger><SelectContent><SelectItem value="general">General Inquiry</SelectItem><SelectItem value="data">Data Inquiry</SelectItem><SelectItem value="technical">Technical Support</SelectItem><SelectItem value="sales">Sales</SelectItem></SelectContent></Select>
              </div>
            </div>
            <div className="mb-6"><label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Message</label><Textarea placeholder="How can our specialists assist with your material selection?" className="min-h-[120px]" /></div>
            <Button className="w-full gap-2"><Send className="h-4 w-4" /> Submit Inquiry</Button>
            <p className="text-xs text-muted-foreground text-center mt-4 uppercase tracking-wider">A specialist will respond to your professional email within one business day.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Support;
