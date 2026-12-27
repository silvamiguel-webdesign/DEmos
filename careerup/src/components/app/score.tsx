import { Meter } from "@/components/ui/display";

export const Score = ({ value, label }: { value: number; label: string }) => (
  <div>
    <p className="text-navy"><span className="text-5xl font-bold tracking-tight">{value}</span><span className="text-muted"> /100</span></p>
    <div className="mt-3 max-w-xs"><Meter label={label} value={value} max={100} text="" /></div>
  </div>
);
