"use client";

import { useState, useMemo } from "react";
import { TrendingUp, BarChart3, PieChart, Activity, Download, FileText, Image, FileSpreadsheet } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart as RechartsPie, Pie, Cell, Legend,
} from "recharts";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";

// --- Full 12-month base data ---
const fullMonthlyData = [
  { month: "Jan", materials: 980, imports: 45 },
  { month: "Feb", materials: 1200, imports: 62 },
  { month: "Mar", materials: 1450, imports: 58 },
  { month: "Apr", materials: 1800, imports: 73 },
  { month: "May", materials: 2100, imports: 89 },
  { month: "Jun", materials: 2600, imports: 95 },
  { month: "Jul", materials: 3200, imports: 110 },
  { month: "Aug", materials: 3800, imports: 98 },
  { month: "Sep", materials: 4500, imports: 125 },
  { month: "Oct", materials: 5200, imports: 140 },
  { month: "Nov", materials: 5800, imports: 132 },
  { month: "Dec", materials: 6400, imports: 148 },
];

const fullQualityMetrics = [
  { month: "Jan", completeness: 78, accuracy: 85 },
  { month: "Feb", completeness: 80, accuracy: 87 },
  { month: "Mar", completeness: 82, accuracy: 88 },
  { month: "Apr", completeness: 83, accuracy: 89 },
  { month: "May", completeness: 85, accuracy: 90 },
  { month: "Jun", completeness: 87, accuracy: 92 },
  { month: "Jul", completeness: 89, accuracy: 94 },
  { month: "Aug", completeness: 91, accuracy: 95 },
  { month: "Sep", completeness: 88, accuracy: 93 },
  { month: "Oct", completeness: 93, accuracy: 96 },
  { month: "Nov", completeness: 95, accuracy: 97 },
  { month: "Dec", completeness: 97, accuracy: 98 },
];

const polymerDistribution = [
  { name: "PP", value: 28, color: "hsl(217, 91%, 60%)" },
  { name: "PA66", value: 22, color: "hsl(142, 76%, 36%)" },
  { name: "ABS", value: 18, color: "hsl(38, 92%, 50%)" },
  { name: "PC", value: 15, color: "hsl(280, 67%, 55%)" },
  { name: "HDPE", value: 10, color: "hsl(199, 89%, 48%)" },
  { name: "Other", value: 7, color: "hsl(215, 20%, 45%)" },
];

type Period = "7d" | "30d" | "12m";

const statsForPeriod: Record<Period, { label: string; value: string; change: string; icon: typeof BarChart3 }[]> = {
  "12m": [
    { label: "Total Materials", value: "12,450", change: "+12.3%", icon: BarChart3 },
    { label: "Monthly Imports", value: "148", change: "+18.5%", icon: TrendingUp },
    { label: "Data Quality", value: "98.2%", change: "+1.4%", icon: Activity },
    { label: "Polymer Families", value: "24", change: "+3", icon: PieChart },
  ],
  "30d": [
    { label: "Total Materials", value: "6,400", change: "+10.3%", icon: BarChart3 },
    { label: "Monthly Imports", value: "148", change: "+12.1%", icon: TrendingUp },
    { label: "Data Quality", value: "97.5%", change: "+0.8%", icon: Activity },
    { label: "Polymer Families", value: "24", change: "+1", icon: PieChart },
  ],
  "7d": [
    { label: "Total Materials", value: "6,400", change: "+1.2%", icon: BarChart3 },
    { label: "Weekly Imports", value: "34", change: "+5.0%", icon: TrendingUp },
    { label: "Data Quality", value: "98.2%", change: "+0.3%", icon: Activity },
    { label: "Polymer Families", value: "24", change: "0", icon: PieChart },
  ],
};

function sliceData<T>(data: T[], period: Period): T[] {
  if (period === "7d") return data.slice(-2);
  if (period === "30d") return data.slice(-4);
  return data;
}

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState<Period>("12m");
  const [chartKey, setChartKey] = useState(0);

  const monthlyData = useMemo(() => sliceData(fullMonthlyData, period), [period]);
  const qualityMetrics = useMemo(() => sliceData(fullQualityMetrics, period), [period]);
  const topStats = statsForPeriod[period];

  const handlePeriodChange = (p: Period) => {
    setPeriod(p);
    setChartKey((k) => k + 1); // force re-mount for animation
  };

  const handleExport = (type: "pdf" | "png" | "csv") => {
    const labels = { pdf: "Summary (PDF)", png: "Charts as Image", csv: "Raw Data (CSV)" };
    toast({ title: "Preparing report...", description: `Generating ${labels[type]}` });
    setTimeout(() => {
      toast({ title: "Report downloaded successfully", description: `${labels[type]} is ready.` });
    }, 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3 sm:h-14 border-b border-border bg-card shrink-0 gap-2">
        <h1 className="text-lg font-semibold text-foreground">Analytics</h1>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-border overflow-hidden">
            {(["7d", "30d", "12m"] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => handlePeriodChange(p)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="h-8 px-3 text-xs font-medium rounded-md border border-border text-muted-foreground hover:bg-secondary transition-colors flex items-center gap-1.5">
                <Download className="h-3.5 w-3.5" /> Export
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onClick={() => handleExport("pdf")} className="gap-2 text-xs cursor-pointer">
                <FileText className="h-3.5 w-3.5" /> Download Summary (PDF)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("png")} className="gap-2 text-xs cursor-pointer">
                <Image className="h-3.5 w-3.5" /> Export Charts as Image
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("csv")} className="gap-2 text-xs cursor-pointer">
                <FileSpreadsheet className="h-3.5 w-3.5" /> Download Raw Data (CSV)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="p-4 sm:p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {topStats.map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-card p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <s.icon className="h-5 w-5 text-primary" />
                <span className="text-xs font-medium text-emerald-500">{s.change}</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Growth chart */}
          <div className="lg:col-span-2 rounded-lg border border-border bg-card p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4">Material Database Growth</h2>
            <div className="h-64 sm:h-72">
              <ResponsiveContainer key={`growth-${chartKey}`} width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorMat" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 17%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(222, 47%, 10%)", border: "1px solid hsl(217, 33%, 17%)", borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: "hsl(210, 40%, 98%)" }}
                    itemStyle={{ color: "hsl(217, 91%, 60%)" }}
                  />
                  <Area isAnimationActive type="monotone" dataKey="materials" stroke="hsl(217, 91%, 60%)" fill="url(#colorMat)" strokeWidth={2} animationDuration={800} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Polymer distribution */}
          <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4">Polymer Distribution</h2>
            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie data={polymerDistribution} cx="50%" cy="45%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" isAnimationActive animationDuration={800}>
                    {polymerDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => <span style={{ color: "hsl(215, 20%, 65%)", fontSize: 11 }}>{value}</span>}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(222, 47%, 10%)", border: "1px solid hsl(217, 33%, 17%)", borderRadius: 8, fontSize: 12 }}
                    formatter={(value: number) => [`${value}%`, "Share"]}
                    itemStyle={{ color: "hsl(210, 40%, 98%)" }}
                  />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Import volume */}
          <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4">Monthly Import Volume</h2>
            <div className="h-56">
              <ResponsiveContainer key={`import-${chartKey}`} width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 17%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(222, 47%, 10%)", border: "1px solid hsl(217, 33%, 17%)", borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar isAnimationActive dataKey="imports" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} animationDuration={800} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quality metrics */}
          <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4">Data Quality Trend</h2>
            <div className="h-56">
              <ResponsiveContainer key={`quality-${chartKey}`} width="100%" height="100%">
                <AreaChart data={qualityMetrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 17%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(222, 47%, 10%)", border: "1px solid hsl(217, 33%, 17%)", borderRadius: 8, fontSize: 12 }}
                  />
                  <Area isAnimationActive type="monotone" dataKey="completeness" stroke="hsl(38, 92%, 50%)" fill="hsl(38, 92%, 50%)" fillOpacity={0.1} strokeWidth={2} name="Completeness" animationDuration={800} />
                  <Area isAnimationActive type="monotone" dataKey="accuracy" stroke="hsl(142, 76%, 36%)" fill="hsl(142, 76%, 36%)" fillOpacity={0.1} strokeWidth={2} name="Accuracy" animationDuration={800} />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    iconType="line"
                    iconSize={12}
                    formatter={(value) => <span style={{ color: "hsl(215, 20%, 65%)", fontSize: 11 }}>{value}</span>}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
