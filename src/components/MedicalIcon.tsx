import {
  Activity,
  Baby,
  Bone,
  HeartPulse,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
} from "lucide-react";

export function MedicalIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "Baby":
      return <Baby className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "Bone":
      return <Bone className={className} />;
    case "Smile":
      return <Smile className={className} />;
    case "HeartPulse":
      return <HeartPulse className={className} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} />;
    case "Activity":
      return <Activity className={className} />;
    default:
      return <Stethoscope className={className} />;
  }
}
