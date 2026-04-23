import React from "react";
import * as LucideIcons from "lucide-react";

export function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.CircleHelp;
  return <IconComponent className={className} />;
}
