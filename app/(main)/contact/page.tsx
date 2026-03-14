"use client";

import { motion } from "framer-motion";
import { Send, Mail, MapPin, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const Contact = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Contact Us
        </motion.h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          Get in touch with the Dutabudi team for partnerships, inquiries, or support.
        </p>
      </div>
    </section>
    <section className="section-container py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto">
        <div className="card-surface p-6 md:p-8">
          <h2 className="text-2xl font-bold text-brand-navy mb-6">Send a Message</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Name</label>
                <Input placeholder="Your name" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Email</label>
                <Input type="email" placeholder="you@company.com" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Subject</label>
              <Input placeholder="How can we help?" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">Message</label>
              <Textarea placeholder="Your message..." className="min-h-[120px]" />
            </div>
            <Button className="w-full gap-2"><Send className="h-4 w-4" /> Send Message</Button>
          </div>
        </div>
        <div className="space-y-6">
          {[
            { icon: Mail, title: "Email", value: "dbtr@dutabudi.com" },
            { icon: Phone, title: "Phone", value: "+62-31-89821118" },
            { icon: MapPin, title: "Office", value: "Jl. Raya Sidorejo No. 116 Krian Sidoarjo 61262 Indonesia" },
          ].map(item => (
            <div key={item.title} className="card-surface p-6 flex items-start gap-4">
              <item.icon className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-brand-navy">{item.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>
);

export default Contact;

