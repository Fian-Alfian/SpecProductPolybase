"use client";

import { useState, useMemo } from "react";
import { suppliers } from "@/data/materials";
import { Search, MapPin, CheckCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

const regions = ["All Regions", "Europe", "North America", "Middle East"];

const Suppliers = () => {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All Regions");

  const filtered = useMemo(() => {
    return suppliers.filter((s) => {
      const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase());
      const matchRegion = region === "All Regions" || s.region === region;
      return matchSearch && matchRegion;
    });
  }, [search, region]);

  return (
    <div className="min-h-screen">
      <div className="section-container py-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Suppliers</span>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-brand-navy">Global Polymer Suppliers</h1>
          <p className="text-muted-foreground mt-2">Connect with leading manufacturers and explore their material portfolios.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search manufacturers by name..." className="w-full bg-card border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <select value={region} onChange={(e) => setRegion(e.target.value)} className="bg-card border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            {regions.map((r) => (<option key={r} value={r}>{r}</option>))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((supplier, i) => (
            <motion.div key={supplier.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card-surface-hover p-6 flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-lg font-bold text-brand-navy">{supplier.name.charAt(0)}</div>
                {supplier.verified && (<span className="tag-success text-[10px]"><CheckCircle className="h-3 w-3 mr-1" /> Verified</span>)}
              </div>
              <h3 className="font-semibold text-brand-navy text-lg">{supplier.name}</h3>
              <p className="flex items-center gap-1 text-sm text-muted-foreground mt-1"><MapPin className="h-3.5 w-3.5" /> {supplier.location}</p>
              <div className="mt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Specialties</span>
                <div className="flex flex-wrap gap-1.5 mt-2">{supplier.specialties.map((s) => (<span key={s} className="tag text-[11px]">{s}</span>))}</div>
              </div>
              <div className="mt-auto pt-5 flex gap-2">
                <button className="btn-outline text-xs flex-1">Contact</button>
                <Link href={`/catalog?manufacturer=${encodeURIComponent(supplier.name)}`} className="btn-primary text-xs flex-1 justify-center">View Materials <ArrowRight className="h-3 w-3" /></Link>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (<div className="card-surface p-12 text-center text-muted-foreground">No suppliers found matching your criteria.</div>)}
        <div className="mt-8 text-center text-sm text-muted-foreground">Showing {filtered.length} of {suppliers.length} results</div>
      </div>
    </div>
  );
};

export default Suppliers;
