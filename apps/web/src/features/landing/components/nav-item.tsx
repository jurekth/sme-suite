import { ChevronDown } from "lucide-react";

function NavItem({ label, hasDropdown = false }: { label: string; hasDropdown?: boolean }) {
  return (
    <button className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900">
      {label}
      {hasDropdown && <ChevronDown className="h-3 w-3" />}
    </button>
  );
}

export { NavItem };