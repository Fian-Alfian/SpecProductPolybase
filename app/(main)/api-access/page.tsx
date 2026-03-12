"use client";

import { motion } from "framer-motion";
import { Code, Key, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  { icon: Key, title: "Authentication", desc: "Secure API key management with role-based access control." },
  { icon: Zap, title: "RESTful Endpoints", desc: "Access material properties, supplier data, and compliance info." },
  { icon: Shield, title: "Rate Limits", desc: "Generous rate limits with enterprise tiers for high-volume access." },
];

const ApiAccess = () => (
  <div className="min-h-screen bg-background">
    <section className="bg-gradient-to-b from-muted to-background border-b border-border">
      <div className="section-container py-16 md:py-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-5xl font-bold text-brand-navy mb-4">
          API Access
        </motion.h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
          Integrate PolyBase material data directly into your engineering tools and workflows.
        </p>
        <div className="flex justify-center gap-3 mt-8">
          <Button className="gap-2"><Code className="h-4 w-4" /> View API Docs</Button>
          <Button variant="outline">Request API Key</Button>
        </div>
      </div>
    </section>

    <section className="section-container py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {features.map((f, i) => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card-surface p-6 text-center">
            <f.icon className="h-10 w-10 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-brand-navy mb-2">{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="card-surface p-6 max-w-3xl mx-auto">
        <h2 className="text-xl font-bold text-brand-navy mb-4">Quick Example</h2>
        <pre className="bg-muted rounded-lg p-4 text-sm overflow-x-auto text-foreground">
{`GET /api/v1/materials?polymer=PA66&glass_fiber=true
Authorization: Bearer YOUR_API_KEY

{
  "results": [
    {
      "id": "mat_001",
      "name": "Ultramid A3WG6",
      "manufacturer": "BASF",
      "tensile_strength": 185,
      "unit": "MPa"
    }
  ]
}`}
        </pre>
      </div>
    </section>
  </div>
);

export default ApiAccess;

