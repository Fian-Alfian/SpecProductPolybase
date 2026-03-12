"use client";

import Link from "next/link";
import { Search, ArrowRight, Database, Shield, Cpu, Leaf, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { materialFamilies } from "@/data/materials";

const familyIcons = {
  flask: Database,
  shield: Shield,
  cog: Cpu,
  leaf: Leaf,
};

const stats = [
  { value: "12k+", label: "Materials" },
  { value: "850+", label: "Suppliers" },
  { value: "24/7", label: "Real-Time Updates" },
  { value: "100%", label: "ISO Compliant" },
];

const trendingTags = ["Recycled PET", "Bio-PLA", "PEEK Carbon"];

const simTools = ["ANSYS", "SolidWorks", "Siemens NX", "Autodesk"];

const Landing = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />
        <div className="section-container py-20 md:py-32 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="tag-primary mb-6 inline-block">v4.2 Database Update Live</span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-brand-navy leading-tight mb-6">
              The Global Standard for Plastic Material Data
            </h1>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
              Access verified mechanical, thermal, and electrical properties for 12,000+ polymers. ISO standards compliant and simulation-ready for ANSYS & SolidWorks.
            </p>

            {/* Search bar */}
            <div className="relative max-w-2xl mx-auto mb-6">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by grade, supplier, or property (e.g. 'PA66 GF30')"
                className="search-bar pl-14"
              />
            </div>

            <div className="flex items-center justify-center gap-2 flex-wrap mb-16">
              <span className="text-sm font-medium text-muted-foreground">Trending:</span>
              {trendingTags.map((tag) => (
                <Link key={tag} href="/catalog" className="tag hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer">
                  {tag}
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="stat-card card-surface">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Material Families */}
      <section className="py-20 bg-card">
        <div className="section-container">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-brand-navy">Explore Material Families</h2>
              <p className="text-muted-foreground mt-2">Browse extensive datasets by polymer category.</p>
            </div>
            <Link href="/catalog" className="hidden md:inline-flex btn-ghost text-sm text-primary">
              View Full Catalog <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {materialFamilies.map((family, i) => {
              const Icon = familyIcons[family.icon];
              return (
                <motion.div
                  key={family.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link href="/catalog" className="block card-surface-hover p-6 h-full group">
                    <span className="tag mb-3">{family.type}</span>
                    <h3 className="text-lg font-semibold text-brand-navy mt-2 flex items-center gap-2">
                      <Icon className="h-5 w-5 text-primary" />
                      {family.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{family.description}</p>
                    <span className="mt-4 inline-flex items-center text-sm font-medium text-primary gap-1 group-hover:gap-2 transition-all">
                      Explore Data <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Simulation Tools */}
      <section className="py-20">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <h2 className="text-3xl font-bold text-brand-navy">Precision Engineered for Professionals</h2>
            <p className="text-muted-foreground mt-3">
              Export material cards directly to your simulation workflow. Our data is validated for compatibility with industry-leading software.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5 max-w-3xl mx-auto">
            {simTools.map((tool) => (
              <div key={tool} className="card-surface p-6 text-center">
                <CheckCircle className="h-8 w-8 text-primary mx-auto mb-3" />
                <span className="font-semibold text-brand-navy">{tool}</span>
                <p className="text-xs text-muted-foreground mt-1">Simulation-Ready</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-card">
        <div className="section-container text-center">
          <h2 className="text-3xl font-bold text-brand-navy mb-3">Ready to optimize your material selection?</h2>
          <p className="text-muted-foreground mb-8">Join 1,000+ engineers making data-driven decisions.</p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <button className="btn-primary text-base px-8 py-3">Get Started Free</button>
            <button className="btn-outline">Contact Sales</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
