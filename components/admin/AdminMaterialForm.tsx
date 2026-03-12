"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft, Info, Beaker, Thermometer, FileText, Zap, Upload, FlaskConical,
  ChevronRight, Check, X as XIcon
} from "lucide-react";
import { Material, materials } from "@/data/materials"; // guest catalog interface and mutable list
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// --- Unit conversion helpers ---
const siToImperial: Record<string, { factor: number; unit: string }> = {
  "g/cm³": { factor: 0.036127, unit: "lb/in³" },
  "%": { factor: 1, unit: "%" },
  "MPa": { factor: 145.038, unit: "psi" },
  "kJ/m²": { factor: 0.4755, unit: "ft·lbf/in²" },
  "°C": { factor: 1, unit: "°F" },
};
function convertUnit(val: string, unit: string): string {
  const n = parseFloat(val);
  if (isNaN(n)) return "—";
  if (unit === "°C") return `${((n * 9) / 5 + 32).toFixed(1)} °F`;
  const conv = siToImperial[unit];
  if (!conv) return val;
  return `${(n * conv.factor).toFixed(4)} ${conv.unit}`;
}

// --- Range validation ---
const rangeWarnings: Record<string, { min: number; max: number; label: string }> = {
  density: { min: 0.85, max: 3.0, label: "Density" },
  tensileStrength: { min: 5, max: 400, label: "Tensile Strength" },
  tensileModulus: { min: 100, max: 50000, label: "Tensile Modulus" },
  elongation: { min: 0.1, max: 800, label: "Elongation" },
  meltingPoint: { min: 50, max: 450, label: "Melting Point" },
  izodImpact: { min: 0.5, max: 120, label: "Izod Impact" },
};
function isOutOfRange(field: string, val: string): boolean {
  const n = parseFloat(val);
  if (isNaN(n) || !rangeWarnings[field]) return false;
  const r = rangeWarnings[field];
  return n < r.min || n > r.max;
}

const sections = [
  { id: "general", label: "General Info", icon: FlaskConical },
  { id: "content", label: "Content & Marketing", icon: FileText },
  { id: "physical", label: "Physical", icon: Beaker },
  { id: "mechanical", label: "Mechanical", icon: Beaker },
  { id: "thermal", label: "Thermal", icon: Thermometer },
  { id: "electrical", label: "Electrical", icon: Zap },
  { id: "documentation", label: "Documentation", icon: FileText },
];

const manufacturers = ["BASF", "DuPont", "SABIC", "LyondellBasell", "Covestro", "Celanese", "Lanxess", "Toray", "Other"];
const polymers = ["PP", "PA66", "PA6", "ABS", "PC", "HDPE", "LDPE", "PET", "POM", "PEEK", "PPS", "TPU"];
const flammabilityRatings = ["HB", "V-2", "V-1", "V-0", "5VB", "5VA"];

interface FormState {
  gradeName: string;
  manufacturer: string;
  polymerFamily: string;
  subCategory: string;            // e.g. PA66 vs Polyamide
  processingMethod: string;
  fillerType: string;
  color: string;
  density: string;
  waterAbsorption: string;
  moldShrinkage: string;
  tensileStrength: string;
  tensileStrengthMethod: string;
  tensileModulus: string;
  tensileModulusMethod: string;
  elongation: string;
  elongationMethod: string;
  izodImpact: string;
  izodImpactMethod: string;
  meltingPoint: string;
  hdt045: string;
  hdt18: string;
  flammability: string;
  volumeResistivity: string;
  dielectricStrength: string;
  description: string;
  applications: string; // comma-separated input
  keyFeatures: string; // comma-separated input
  simulationReady: boolean;
}

const initialForm: FormState = {
  gradeName: "",
  manufacturer: "",
  polymerFamily: "",
  subCategory: "",
  processingMethod: "",
  fillerType: "",
  color: "",
  density: "",
  waterAbsorption: "",
  moldShrinkage: "",
  tensileStrength: "",
  tensileStrengthMethod: "ISO 527",
  tensileModulus: "",
  tensileModulusMethod: "ISO 527",
  elongation: "",
  elongationMethod: "ISO 527",
  izodImpact: "",
  izodImpactMethod: "ISO 180",
  meltingPoint: "",
  hdt045: "",
  hdt18: "",
  flammability: "HB",
  volumeResistivity: "",
  dielectricStrength: "",
  description: "",
  applications: "",
  keyFeatures: "",
  simulationReady: false,
};

// --- Extracted stable sub-components ---

const FieldWithInfo = ({ label, tooltip, children }: { label: string; tooltip: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <div className="flex items-center gap-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      <Tooltip>
        <TooltipTrigger asChild>
          <Info className="h-3 w-3 text-muted-foreground/50 cursor-help" />
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[240px] text-xs">{tooltip}</TooltipContent>
      </Tooltip>
    </div>
    {children}
  </div>
);

interface NumericFieldProps {
  label: string; tooltip: string; value: string; unit: string;
  warn: boolean; showImperial: boolean;
  onChange: (val: string) => void;
}

const NumericField = ({ label, tooltip, value, unit, warn, showImperial, onChange }: NumericFieldProps) => (
  <FieldWithInfo label={label} tooltip={tooltip}>
    <div className="relative">
      <Input
        type="number"
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn("pr-16 h-9 text-sm bg-background", warn && "border-destructive ring-1 ring-destructive/30")}
        placeholder="0.00"
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-mono">{unit}</span>
    </div>
    {warn && <p className="text-[10px] text-destructive mt-0.5">Value outside typical range for this property</p>}
    {showImperial && value && !isNaN(parseFloat(value)) && (
      <p className="text-[10px] text-muted-foreground/70 mt-0.5">≈ {convertUnit(value, unit)}</p>
    )}
  </FieldWithInfo>
);

interface MechFieldProps {
  label: string;
  tooltip: string;
  field: keyof FormState;
  methodField: keyof FormState;
  unit: string;
  form: FormState;
  set: (key: keyof FormState, val: string | boolean) => void;
  showImperial: boolean;
}

const MechField = ({ label, tooltip, field, methodField, unit, form, set, showImperial }: MechFieldProps) => (
  <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2">
    <NumericField
      label={label} tooltip={tooltip} value={form[field] as string} unit={unit}
      warn={isOutOfRange(field, form[field] as string)} showImperial={showImperial}
      onChange={(val) => set(field, val)}
    />
    <FieldWithInfo label="Test Method" tooltip="Standard test method used">
      <select
        value={form[methodField] as string}
        onChange={(e) => set(methodField, e.target.value)}
        className="h-9 w-full px-2 text-xs rounded-md bg-background border border-input text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
      >
        <option>ISO 527</option>
        <option>ISO 180</option>
        <option>ASTM D638</option>
        <option>ASTM D256</option>
      </select>
    </FieldWithInfo>
  </div>
);

export default function AdminMaterialForm() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string | undefined;

  const [form, setForm] = useState<FormState>(initialForm);
  const [showImperial, setShowImperial] = useState(false);
  const [activeSection, setActiveSection] = useState("general");
  const [tdsFile, setTdsFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [savedStatus, setSavedStatus] = useState<"draft" | "published">("draft");
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const set = useCallback((key: keyof FormState, val: string | boolean) => {
    setForm((p) => ({ ...p, [key]: val }));
  }, []);

  // Scroll spy
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = () => {
      for (const s of sections) {
        const ref = sectionRefs.current[s.id];
        if (ref) {
          const rect = ref.getBoundingClientRect();
          if (rect.top <= 180) setActiveSection(s.id);
        }
      }
    };
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    if (!id) return;

    const existing = materials.find((m) => m.id === id);

    if (!existing) return;

    setForm({
      gradeName: existing.designation || "",
      manufacturer: existing.manufacturer || "",
      polymerFamily: existing.category || "",
      subCategory: existing.familyCategory || "",
      processingMethod: existing.processingMethod || "",
      fillerType: existing.fillerContent || "",
      color: "",
      density: existing.density?.toString() || "",
      waterAbsorption: "",
      moldShrinkage: "",
      tensileStrength: existing.tensileStrength?.toString() || "",
      tensileStrengthMethod: "ISO 527",
      tensileModulus: existing.tensileModulus?.toString() || "",
      tensileModulusMethod: "ISO 527",
      elongation: existing.elongation?.toString() || "",
      elongationMethod: "ISO 527",
      izodImpact: existing.charpyImpact?.toString() || "",
      izodImpactMethod: "ISO 180",
      meltingPoint: existing.meltingTemp?.toString() || "",
      hdt045: existing.hdt?.toString() || "",
      hdt18: "",
      flammability: "HB",
      volumeResistivity: existing.volumeResistivity || "",
      dielectricStrength: existing.dielectricStrength?.toString() || "",
      description: existing.description || "",
      applications: existing.applications?.join(", ") || "",
      keyFeatures: existing.keyFeatures?.join(", ") || "",
      simulationReady: false,
    });
  }, [id]);

  const scrollTo = (id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSave = (status: "draft" | "published") => {
    if (!form.gradeName.trim()) {
      toast({ 
        title: "Validation Error", 
        description: "Grade Name is required.", 
        variant: "destructive" });
      return;
    }

    // build object that matches guest catalog Material interface
    const newMaterial: Material = {
      id: `m${Date.now()}`,
      designation: form.gradeName,
      manufacturer: form.manufacturer,
      category: form.polymerFamily,
      familyCategory: form.subCategory,
      density: parseFloat(form.density) || 0,
      tensileStrength: parseFloat(form.tensileStrength) || 0,
      tensileModulus: parseFloat(form.tensileModulus) || 0,
      elongation: parseFloat(form.elongation) || 0,
      charpyImpact: parseFloat(form.izodImpact) || 0,
      meltingTemp: parseFloat(form.meltingPoint) || 0,
      hdt: parseFloat(form.hdt045) || 0,
      cte: 0,
      volumeResistivity: form.volumeResistivity,
      dielectricStrength: parseFloat(form.dielectricStrength) || 0,
      costRange: "",
      fillerContent: form.fillerType,
      processingMethod: form.processingMethod,
      resinId: form.polymerFamily,
      description: form.description,
      applications: form.applications.split(",").map((s) => s.trim()).filter(Boolean),
      keyFeatures: form.keyFeatures.split(",").map((s) => s.trim()).filter(Boolean),
      status: status === "published" ? "Published" : "Draft",
      compliance: [],
      stiffness: 0,
      costScore: 0,
      heatResistance: 0,
      chemicalResistance: 0,
      impactResistance: 0,
      moldTempMin: 0,
      moldTempMax: 0,
      meltTempMin: 0,
      meltTempMax: 0,
      injectionPressure: "",
      dryingTemp: 0,
      dryingTime: "",
    };

    const mutable: any = newMaterial;
    Object.keys(mutable).forEach((k) => {
      const val = mutable[k];
      if (typeof val === "string") {
        mutable[k] = val.replace(/g\/cm³/g, "$g/cm^{3}$");
      }
    });

    // update or create
    if (id) {
      const index = materials.findIndex((m) => m.id === id);
      if (index !== -1) {
        materials[index] = newMaterial;
      }
    } else {
      materials.push(newMaterial);
    }

    setSavedStatus(status);
    setSuccessOpen(true);
    setTimeout(() => {
      router.push("/admin/materials");
    }, 800);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.type === "application/pdf") setTdsFile(file);
    else toast({ title: "Invalid file", description: "Only PDF files are accepted.", variant: "destructive" });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/admin/materials")} className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-base font-semibold text-foreground">
              {id ? "Edit Material" : "Add New Material"}
            </h1>
            <p className="text-[10px] text-muted-foreground">Fill in all applicable sections</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 mr-3">
            <Label className="text-[10px] text-muted-foreground">Imperial</Label>
            <Switch checked={showImperial} onCheckedChange={setShowImperial} className="scale-75" />
          </div>
          <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => handleSave("draft")}>
            Save as Draft
          </Button>
          <Button size="sm" className="text-xs h-8" onClick={() => handleSave("published")}>
            Publish to Catalog
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Side nav */}
        <nav className="hidden lg:flex flex-col w-48 border-r border-border bg-card shrink-0 py-4 px-2 gap-0.5">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors text-left",
                activeSection === s.id
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <s.icon className="h-3.5 w-3.5 shrink-0" />
              {s.label}
              {activeSection === s.id && <ChevronRight className="h-3 w-3 ml-auto" />}
            </button>
          ))}

          <div className="mt-auto pt-4 px-3">
            <div className="flex items-center gap-2">
              <Switch checked={form.simulationReady} onCheckedChange={(v) => set("simulationReady", v)} className="scale-75" />
              <span className="text-[10px] text-muted-foreground leading-tight">Simulation Ready<br />(ANSYS/SolidWorks)</span>
            </div>
          </div>
        </nav>

        {/* Form body */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8">
          {/* General */}
          <div ref={(el) => { sectionRefs.current.general = el; }} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <FlaskConical className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">General Information</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldWithInfo label="Grade Name *" tooltip="Commercial grade designation">
                <Input value={form.gradeName} onChange={(e) => set("gradeName", e.target.value)} className="h-9 text-sm bg-background" placeholder="e.g. Ultramid A3WG6" />
              </FieldWithInfo>
              <FieldWithInfo label="Manufacturer" tooltip="Material producer or compounder">
                <select value={form.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} className="h-9 w-full px-3 text-sm rounded-md bg-background border border-input text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                  <option value="">Select manufacturer...</option>
                  {manufacturers.map((m) => <option key={m}>{m}</option>)}
                </select>
              </FieldWithInfo>
              <FieldWithInfo label="Polymer Family" tooltip="Base resin classification">
                <select value={form.polymerFamily} onChange={(e) => set("polymerFamily", e.target.value)} className="h-9 w-full px-3 text-sm rounded-md bg-background border border-input text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                  <option value="">Select polymer...</option>
                  {polymers.map((p) => <option key={p}>{p}</option>)}
                </select>
              </FieldWithInfo>
              <FieldWithInfo label="Sub‑category" tooltip="More specific category, e.g. PA66 vs Polyamide">
                <Input value={form.subCategory} onChange={(e) => set("subCategory", e.target.value)} className="h-9 text-sm bg-background" placeholder="e.g. PA66" />
              </FieldWithInfo>
              <FieldWithInfo label="Processing Method" tooltip="Primary processing technique">
                <Input value={form.processingMethod} onChange={(e) => set("processingMethod", e.target.value)} className="h-9 text-sm bg-background" placeholder="e.g. Injection Molding" />
              </FieldWithInfo>
              <FieldWithInfo label="Filler Type" tooltip="Reinforcement or filler, e.g. 30% Glass Fiber">
                <Input value={form.fillerType} onChange={(e) => set("fillerType", e.target.value)} className="h-9 text-sm bg-background" placeholder="e.g. 30% Glass Fiber" />
              </FieldWithInfo>
              <FieldWithInfo label="Color" tooltip="Base color of the material">
                <Input value={form.color} onChange={(e) => set("color", e.target.value)} className="h-9 text-sm bg-background" placeholder="e.g. Natural, Black" />
              </FieldWithInfo>
            </div>
          </div>


          {/* Content & Marketing */}
          <div ref={(el) => { sectionRefs.current.content = el; }} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <FileText className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Content &amp; Marketing</h2>
            </div>
            <div className="space-y-4">
              <FieldWithInfo label="Description" tooltip="Detailed summary for catalog">
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  className="w-full h-24 px-3 py-2 text-sm rounded-md bg-background border border-input resize-vertical"
                  placeholder="Write a short description for the catalog"
                />
              </FieldWithInfo>
              <FieldWithInfo label="Applications" tooltip="Comma-separated list">
                <Input
                  value={form.applications}
                  onChange={(e) => set("applications", e.target.value)}
                  className="h-9 text-sm bg-background"
                  placeholder="e.g. Automotive parts, Electrical housings"
                />
              </FieldWithInfo>
              <FieldWithInfo label="Key Features" tooltip="Comma-separated list">
                <Input
                  value={form.keyFeatures}
                  onChange={(e) => set("keyFeatures", e.target.value)}
                  className="h-9 text-sm bg-background"
                  placeholder="e.g. High stiffness, UV resistant"
                />
              </FieldWithInfo>
            </div>
          </div>

          {/* Physical */}
          <div ref={(el) => { sectionRefs.current.physical = el; }} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <Beaker className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Physical Properties</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <NumericField label="Density" tooltip="Mass per unit volume (ISO 1183)" value={form.density} unit="g/cm³" warn={isOutOfRange("density", form.density)} showImperial={showImperial} onChange={(v) => set("density", v)} />
              <NumericField label="Water Absorption" tooltip="24h immersion (ISO 62)" value={form.waterAbsorption} unit="%" warn={false} showImperial={showImperial} onChange={(v) => set("waterAbsorption", v)} />
              <NumericField label="Mold Shrinkage" tooltip="Linear shrinkage (ISO 294-4)" value={form.moldShrinkage} unit="%" warn={false} showImperial={showImperial} onChange={(v) => set("moldShrinkage", v)} />
            </div>
          </div>

          {/* Mechanical */}
          <div ref={(el) => { sectionRefs.current.mechanical = el; }} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <Beaker className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Mechanical Properties</h2>
            </div>
            <div className="space-y-4">
              <MechField label="Tensile Strength at Break" tooltip="Maximum stress before fracture" field="tensileStrength" methodField="tensileStrengthMethod" unit="MPa" form={form} set={set} showImperial={showImperial} />
              <MechField label="Tensile Modulus" tooltip="Stiffness under tensile load" field="tensileModulus" methodField="tensileModulusMethod" unit="MPa" form={form} set={set} showImperial={showImperial} />
              <MechField label="Elongation at Break" tooltip="Strain at fracture point" field="elongation" methodField="elongationMethod" unit="%" form={form} set={set} showImperial={showImperial} />
              <MechField label="Izod Impact Strength" tooltip="Notched Izod impact resistance" field="izodImpact" methodField="izodImpactMethod" unit="kJ/m²" form={form} set={set} showImperial={showImperial} />
            </div>
          </div>

          {/* Thermal */}
          <div ref={(el) => { sectionRefs.current.thermal = el; }} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <Thermometer className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Thermal Properties</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumericField label="Melting Point" tooltip="Peak melt temperature (ISO 11357)" value={form.meltingPoint} unit="°C" warn={isOutOfRange("meltingPoint", form.meltingPoint)} showImperial={showImperial} onChange={(v) => set("meltingPoint", v)} />
              <NumericField label="HDT at 0.45 MPa" tooltip="Heat Deflection Temperature (ISO 75)" value={form.hdt045} unit="°C" warn={false} showImperial={showImperial} onChange={(v) => set("hdt045", v)} />
              <NumericField label="HDT at 1.8 MPa" tooltip="Heat Deflection Temperature under load (ISO 75)" value={form.hdt18} unit="°C" warn={false} showImperial={showImperial} onChange={(v) => set("hdt18", v)} />
              <FieldWithInfo label="Flammability Rating" tooltip="UL 94 classification">
                <select value={form.flammability} onChange={(e) => set("flammability", e.target.value)} className="h-9 w-full px-3 text-sm rounded-md bg-background border border-input text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                  {flammabilityRatings.map((r) => <option key={r}>{r}</option>)}
                </select>
              </FieldWithInfo>
            </div>
          </div>

          {/* Electrical */}
          <div ref={(el) => { sectionRefs.current.electrical = el; }} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <Zap className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Electrical Properties</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldWithInfo label="Volume Resistivity" tooltip="Bulk resistance (IEC 62631)">
                <Input value={form.volumeResistivity} onChange={(e) => set("volumeResistivity", e.target.value)} className="h-9 text-sm bg-background" placeholder="e.g. 1×10¹⁵ Ω·cm" />
              </FieldWithInfo>
              <FieldWithInfo label="Dielectric Strength" tooltip="Breakdown voltage per unit thickness (IEC 60243)">
                <Input value={form.dielectricStrength} onChange={(e) => set("dielectricStrength", e.target.value)} className="h-9 text-sm bg-background" placeholder="e.g. 20 kV/mm" />
              </FieldWithInfo>
            </div>
          </div>

          {/* Documentation */}
          <div ref={(el) => { sectionRefs.current.documentation = el; }} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <FileText className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Documentation</h2>
            </div>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer",
                dragOver ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/40"
              )}
              onClick={() => document.getElementById("tds-upload")?.click()}
            >
              <input
                id="tds-upload"
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f?.type === "application/pdf") setTdsFile(f);
                }}
              />
              <Upload className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
              {tdsFile ? (
                <div className="flex items-center justify-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">{tdsFile.name}</span>
                  <button onClick={(e) => { e.stopPropagation(); setTdsFile(null); }} className="text-muted-foreground hover:text-destructive">
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">Drag & drop Technical Data Sheet (PDF)</p>
                  <p className="text-[10px] text-muted-foreground/60 mt-1">or click to browse</p>
                </>
              )}
            </div>
          </div>

          {/* Mobile simulation toggle */}
          <div className="lg:hidden flex items-center gap-3 p-4 rounded-lg border border-border bg-card">
            <Switch checked={form.simulationReady} onCheckedChange={(v) => set("simulationReady", v)} />
            <div>
              <p className="text-sm font-medium text-foreground">Simulation Ready</p>
              <p className="text-[10px] text-muted-foreground">Mark for ANSYS/SolidWorks export</p>
            </div>
          </div>

          {/* Mobile actions */}
          <div className="flex gap-2 sm:hidden pb-6">
            <Button variant="outline" className="flex-1 text-xs" onClick={() => handleSave("draft")}>Save as Draft</Button>
            <Button className="flex-1 text-xs" onClick={() => handleSave("published")}>Publish</Button>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
              <Check className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-center">Material {savedStatus === "published" ? "Published" : "Saved"}</DialogTitle>
            <DialogDescription className="text-center">
              <span className="font-medium text-foreground">{form.gradeName || "New Material"}</span> has been {savedStatus === "published" ? "published to the catalog" : "saved as a draft"}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" className="flex-1" onClick={() => { setSuccessOpen(false); router.push("/admin/materials"); }}>
              View in Catalog
            </Button>
            <Button className="flex-1" onClick={() => { setSuccessOpen(false); setForm(initialForm); setTdsFile(null); }}>
              Add Another
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
