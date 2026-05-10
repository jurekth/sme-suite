import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LoaderProps {
  message?: string;
  className?: string;
}

export default function Loader({ message, className }: LoaderProps) {
  return (
    <div className={"flex h-full flex-col items-center justify-center gap-4"}>
      <Loader2 className={cn("h-8 w-8 animate-spin text-muted-foreground", className)} />
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );
}
