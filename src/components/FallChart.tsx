"use client";

import dynamic from "next/dynamic";

// Recharts needs the browser, so the chart loads client-side; the metric numbers above it stay in the HTML.
const TrainingChart = dynamic(() => import("./TrainingChart"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse bg-white/[0.04]" />,
});

export function FallChart() {
  return <TrainingChart />;
}
