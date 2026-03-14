"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

const cookieTypes = [
  { name: "Essential Cookies", desc: "Required for basic platform functionality including authentication and security. These cannot be disabled.", required: true },
  { name: "Analytics Cookies", desc: "Help us understand how users interact with Dutabudi so we can improve the experience.", required: false },
  { name: "Preference Cookies", desc: "Remember your settings such as theme preference and default search filters.", required: false },
];

const Cookies = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          Cookie Settings
        </motion.h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">Manage your cookie preferences for the Dutabudi platform.</p>
      </div>
    </section>
    <section className="section-container py-12 max-w-2xl mx-auto">
      <div className="space-y-4">
        {cookieTypes.map(cookie => (
          <div key={cookie.name} className="card-surface p-6 flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-brand-navy">{cookie.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{cookie.desc}</p>
            </div>
            <Switch defaultChecked disabled={cookie.required} />
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Button>Save Preferences</Button>
      </div>
    </section>
  </div>
);

export default Cookies;

