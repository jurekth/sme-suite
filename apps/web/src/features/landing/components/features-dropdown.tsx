import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  Layout,
  Code2,
  FileText,
  AppWindow,
  Moon,
  Zap,
  Palette,
  CreditCard,
  Users,
  BookOpen,
  Workflow,
  Bell,
} from "lucide-react";

const features = [
  {
    icon: <Layout className="h-5 w-5" />,
    title: "Page Builder",
    description: "Build pages with our intuitive drag-and-drop editor",
  },
  {
    icon: <Code2 className="h-5 w-5" />,
    title: "Custom Code",
    description: "Add custom HTML, CSS, or JavaScript when needed",
  },
  {
    icon: <FileText className="h-5 w-5" />,
    title: "Blog",
    description: "Share updates and news with your customers",
  },
  {
    icon: <AppWindow className="h-5 w-5" />,
    title: "Templates",
    description: "Start with 50+ professionally designed templates",
  },
  {
    icon: <Moon className="h-5 w-5" />,
    title: "Custom Domain",
    description: "Connect your own domain with free SSL",
  },
  {
    icon: <Zap className="h-5 w-5" />,
    title: "Fast Hosting",
    description: "Lightning-fast hosting included for free",
  },
  {
    icon: <Palette className="h-5 w-5" />,
    title: "Branding",
    description: "Set colors, fonts, and logos globally",
  },
  {
    icon: <CreditCard className="h-5 w-5" />,
    title: "Contact Forms",
    description: "Collect leads with customizable forms",
  },
  {
    icon: <Users className="h-5 w-5" />,
    title: "Team Access",
    description: "Invite team members to collaborate",
  },
  {
    icon: <BookOpen className="h-5 w-5" />,
    title: "Help Docs",
    description: "Learn more with our comprehensive guides",
  },
  {
    icon: <Workflow className="h-5 w-5" />,
    title: "AI SEO",
    description: "Optimize for search engines automatically",
  },
  {
    icon: <Bell className="h-5 w-5" />,
    title: "Notifications",
    description: "Get notified when visitors contact you",
  },
];

function FeaturesDropdown() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900">
        Features
        <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-50 w-[700px] pt-2">
          <div className="rounded-xl border-gray-200 bg-layer-1 p-6 shadow-xl">
            <div className="grid grid-cols-3 gap-x-8 gap-y-4">
              {features.map((feature) => (
                <a
                  key={feature.title}
                  href="#"
                  className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-layer-1"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-gray-200 bg-layer-1 text-gray-500 transition-colors group-hover:border-gray-300 group-hover:text-gray-700">
                    {feature.icon}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{feature.title}</p>
                    <p className="text-sm text-gray-500">{feature.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { FeaturesDropdown };