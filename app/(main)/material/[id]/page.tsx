"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { materials } from "@/data/materials";
import { useComparison } from "@/context/ComparisonContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { Download, Plus, Check, ArrowLeft, ToggleLeft, ToggleRight, Lock, Heart } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const tabs = ["Overview", "Technical Specs", "Processing"];

const MaterialDetail = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const router = useRouter();
  const material = materials.find((m) => m.id === id);
  const { addMaterial, removeMaterial, isSelected } = useComparison();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isLoggedIn } = useAuth();
  const [activeTab, setActiveTab] = useState("Overview");
  const [useImperial, setUseImperial] = useState(false);

  if (!material) {
    return (
      <div className="section-container py-20 text-center">
        <h1 className="text-2xl font-bold text-brand-navy">Material not found</h1>
        <Link href="/catalog" className="btn-primary mt-4 inline-flex">Back to Catalog</Link>
      </div>
    );
  }

  const selected = isSelected(material.id);
  const radarData = [
    { property: "Stiffness", value: material.stiffness },
    { property: "Cost", value: material.costScore },
    { property: "Heat", value: material.heatResistance },
    { property: "Chemical", value: material.chemicalResistance },
    { property: "Impact", value: material.impactResistance },
  ];

  const toImperial = (val: number, type: string) => {
    if (!useImperial) return val;
    switch (type) {
      case "mpa": return +(val * 145.038).toFixed(0);
      case "density": return +(val * 0.03613).toFixed(4);
      case "temp": return +(val * 9 / 5 + 32).toFixed(0);
      default: return val;
    }
  };

  const unitLabel = (type: string) => {
    if (!useImperial) {
      switch (type) {
        case "mpa": return "MPa";
        case "density": return "g/cm³";
        case "temp": return "°C";
        default: return "";
      }
    }
    switch (type) {
      case "mpa": return "psi";
      case "density": return "lb/in³";
      case "temp": return "°F";
      default: return "";
    }
  };

  const mechProps = [
    { property: "Tensile Modulus", method: "ISO 527-1/-2", condition: "23°C", value: toImperial(material.tensileModulus, "mpa"), unit: unitLabel("mpa") },
    { property: "Tensile Stress at Break", method: "ISO 527-1/-2", condition: "23°C", value: toImperial(material.tensileStrength, "mpa"), unit: unitLabel("mpa") },
    { property: "Tensile Strain at Break", method: "ISO 527-1/-2", condition: "23°C", value: material.elongation, unit: "%" },
    { property: "Charpy Impact Strength", method: "ISO 179/1eU", condition: "23°C", value: material.charpyImpact, unit: "kJ/m²" },
  ];

  const thermalProps = [
    { property: "Melting Temperature", method: "ISO 11357-1/-3", condition: "10°C/min", value: toImperial(material.meltingTemp, "temp"), unit: unitLabel("temp") },
    { property: "Deflection Temp (HDT)", method: "ISO 75-1/-2", condition: "1.80 MPa", value: toImperial(material.hdt, "temp"), unit: unitLabel("temp") },
  ];

  const LockedOverlay = () => (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card/80 backdrop-blur-sm rounded-lg">
      <Lock className="h-8 w-8 text-muted-foreground mb-3" />
      <p className="text-sm font-medium text-brand-navy mb-1">Premium Content</p>
      <p className="text-xs text-muted-foreground mb-3">Login as Member to unlock full technical data.</p>
      <Link href="/login" className="btn-primary text-xs px-4 py-1.5">Sign In to Unlock</Link>
    </div>
  );

  return (
    <div className="min-h-screen">
      <div className="section-container py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/catalog" className="hover:text-foreground flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" /> Catalog
          </Link>
          <span>/</span>
          <span>{material.familyCategory}</span>
          <span>/</span>
          <span className="text-foreground font-medium">{material.designation}</span>
        </div>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-surface p-6 md:p-8 mb-6"
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <span className="tag mb-2">{material.resinId} · {material.processingMethod}</span>
              <h1 className="text-3xl font-bold text-brand-navy mt-2">{material.designation}</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="tag-primary">{material.manufacturer}</span>
                <span className="text-sm text-muted-foreground">{material.status}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {/* Save to Favorites */}
              <button
                onClick={() => {
                  if (!isLoggedIn) {
                    router.push("/login");
                    return;
                  }
                  toggleFavorite(material);
                  toast({
                    title: isFavorite(material.id) ? "Removed from favorites" : "Material added to your favorites",
                    description: isFavorite(material.id) ? `${material.designation} removed.` : `${material.designation} saved.`,
                  });
                }}
                className={`text-sm px-4 py-2 rounded-lg font-medium transition-all inline-flex items-center gap-2 ${
                  isLoggedIn && isFavorite(material.id)
                    ? "bg-destructive/10 text-destructive border border-destructive/30"
                    : "btn-outline"
                }`}
              >
                <Heart className={`h-4 w-4 ${isLoggedIn && isFavorite(material.id) ? "fill-current" : ""}`} />
                {isLoggedIn && isFavorite(material.id) ? "Saved" : "Save"}
              </button>
              {isLoggedIn ? (
                <button className="btn-outline text-sm">
                  <Download className="h-4 w-4" /> Download TDS (PDF)
                </button>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="btn-outline text-sm opacity-60 cursor-not-allowed"
                      onClick={() => router.push("/login")}
                    >
                      <Lock className="h-4 w-4" /> Download TDS (PDF)
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Registration required</TooltipContent>
                </Tooltip>
              )}
              <button
                onClick={() => selected ? removeMaterial(material.id) : addMaterial(material)}
                className={`text-sm px-4 py-2 rounded-lg font-medium transition-all inline-flex items-center gap-2 ${
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "btn-outline"
                }`}
              >
                {selected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {selected ? "Added" : "Add to Compare"}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Unit Switcher */}
        <div className="flex items-center gap-3 mb-6">
          <span className="text-sm font-medium text-brand-navy">Units:</span>
          <button
            onClick={() => setUseImperial(!useImperial)}
            className="flex items-center gap-2 text-sm font-medium"
          >
            {useImperial ? (
              <ToggleRight className="h-6 w-6 text-primary" />
            ) : (
              <ToggleLeft className="h-6 w-6 text-muted-foreground" />
            )}
            {useImperial ? "Imperial" : "SI (Metric)"}
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex border-b border-border mb-6">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
                    activeTab === tab
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === "Overview" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="card-surface p-6">
                  <h3 className="font-semibold text-brand-navy mb-3">General Description</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{material.description}</p>
                </div>
                <div className="card-surface p-6">
                  <h3 className="font-semibold text-brand-navy mb-3">Typical Applications</h3>
                  <ul className="grid sm:grid-cols-2 gap-2">
                    {material.applications.map((app) => (
                      <li key={app} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" /> {app}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card-surface p-6">
                  <h3 className="font-semibold text-brand-navy mb-3">Key Features</h3>
                  <div className="flex flex-wrap gap-2">
                    {material.keyFeatures.map((f) => (
                      <span key={f} className="tag-primary">{f}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "Technical Specs" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                {/* Mechanical */}
                <div className="relative">
                  {!isLoggedIn && <LockedOverlay />}
                  <div className={`card-surface overflow-hidden ${!isLoggedIn ? "blur-sm select-none pointer-events-none" : ""}`}>
                    <div className="px-6 py-4 bg-muted/30 border-b">
                      <h3 className="font-semibold text-brand-navy text-sm">Mechanical Properties — Condition: Dry as Molded</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Property</th>
                            <th>Test Method</th>
                            <th>Condition</th>
                            <th>Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mechProps.map((p) => (
                            <tr key={p.property}>
                              <td className="font-medium">{p.property}</td>
                              <td className="text-muted-foreground">{p.method}</td>
                              <td className="text-muted-foreground">{p.condition}</td>
                              <td className="font-mono">{typeof p.value === "number" ? p.value.toLocaleString() : p.value} {p.unit}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                {/* Thermal */}
                <div className="relative">
                  {!isLoggedIn && <LockedOverlay />}
                  <div className={`card-surface overflow-hidden ${!isLoggedIn ? "blur-sm select-none pointer-events-none" : ""}`}>
                    <div className="px-6 py-4 bg-muted/30 border-b">
                      <h3 className="font-semibold text-brand-navy text-sm">Thermal Properties</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Property</th>
                            <th>Test Method</th>
                            <th>Condition</th>
                            <th>Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {thermalProps.map((p) => (
                            <tr key={p.property}>
                              <td className="font-medium">{p.property}</td>
                              <td className="text-muted-foreground">{p.method}</td>
                              <td className="text-muted-foreground">{p.condition}</td>
                              <td className="font-mono">{typeof p.value === "number" ? p.value.toLocaleString() : p.value} {p.unit}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "Processing" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="card-surface overflow-hidden">
                  <div className="px-6 py-4 bg-muted/30 border-b">
                    <h3 className="font-semibold text-brand-navy text-sm">Injection Molding Parameters</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Parameter</th>
                          <th>Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td className="font-medium">Mold Temperature</td><td className="font-mono">{toImperial(material.moldTempMin, "temp")} - {toImperial(material.moldTempMax, "temp")} {unitLabel("temp")}</td></tr>
                        <tr><td className="font-medium">Melt Temperature</td><td className="font-mono">{toImperial(material.meltTempMin, "temp")} - {toImperial(material.meltTempMax, "temp")} {unitLabel("temp")}</td></tr>
                        <tr><td className="font-medium">Injection Pressure</td><td className="font-mono">{material.injectionPressure}</td></tr>
                        <tr><td className="font-medium">Drying Temperature</td><td className="font-mono">{material.dryingTemp > 0 ? `${toImperial(material.dryingTemp, "temp")} ${unitLabel("temp")}` : "N/A"}</td></tr>
                        <tr><td className="font-medium">Drying Time</td><td className="font-mono">{material.dryingTime}</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Radar chart sidebar */}
          <div>
            <div className="card-surface p-6 sticky top-20">
              <h3 className="font-semibold text-brand-navy mb-4">Performance Profile</h3>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="property" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>

              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Filler Content</span>
                  <span className="font-medium">{material.fillerContent}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Resin ID (ISO 1043)</span>
                  <span className="font-medium">{material.resinId}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Processing</span>
                  <span className="font-medium">{material.processingMethod}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Density</span>
                  <span className="font-medium">{toImperial(material.density, "density")} {unitLabel("density")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaterialDetail;
