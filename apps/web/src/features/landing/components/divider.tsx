import { Plus } from "lucide-react";

function Divider() {
  return (
    <div className="flex items-center gap-2 -translate-x-4 w-[calc(100%+2rem)] py-2">
      <div className="absolute left-1/2 -translate-x-1/2 top-1/2 h-px w-screen bg-neutral-200"></div>
      <div className="">
        <div className="flex bg-neutral-50 relative z-20 h-4 w-8 items-center justify-center">
          <Plus className="text-neutral-400 text-xs size-4" />
        </div>
      </div>

      <div className="flex-1"></div>

      <div className="">
        <div className="flex bg-neutral-50 relative z-20 h-4 w-8 items-center justify-center">
          <Plus className="text-neutral-400 text-xs size-4" />
        </div>
      </div>
    </div>
  );
}

export { Divider };