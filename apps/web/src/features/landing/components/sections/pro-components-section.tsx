import {
  CheckCircle2,
  Globe2,
  Mail,
  Plus,
  Search,
  Smartphone,
} from "lucide-react";

const footerIcons = [
  { icon: Globe2, label: "Web ready" },
  { icon: Smartphone, label: "Mobile ready" },
];

function ProComponentsSection() {
  return (
    <section className="bg-[#f4f4f4] py-[14px] pb-[20px] text-[#18191c]">
      <div className="mx-auto max-w-[894px]">
        <div className="text-center">
          <p className="mb-[3px] text-[14px]  font-semibold leading-[17px] text-[#0085ff]">
            Website builder
          </p>
          <h2 className="text-[43px] font-semibold leading-[44px] tracking-[0] text-[#1c1d21]">
            Built for busy owners.
            <br />
            <span className="text-[#a5a5aa]">Every site detail, handled.</span>
          </h2>
          <p className="mx-auto mt-[12px] max-w-[548px] text-[15px] leading-[22px] text-[#737680]">
            Pages, branding, SEO, forms, and analytics work together. We handle
            <br className="hidden sm:block" />
            the website tools so you can focus on your business.
          </p>
        </div>

        <div className="mt-[38px] grid gap-[14px] md:grid-cols-3">
          <ShowcaseCard title="Projects">
            <ProjectsVisual />
          </ShowcaseCard>
          <ShowcaseCard title="Pages">
            <PagesVisual />
          </ShowcaseCard>
          <ShowcaseCard title="Analytics">
            <AnalyticsVisual />
          </ShowcaseCard>
          <ShowcaseCard title="Branding">
            <BrandingVisual />
          </ShowcaseCard>
          <ShowcaseCard title="AI SEO">
            <AiSeoVisual />
          </ShowcaseCard>
          <ShowcaseCard title="Forms">
            <FormsVisual />
          </ShowcaseCard>
        </div>
      </div>
    </section>
  );
}

function ShowcaseCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="relative h-[252px] overflow-hidden rounded-[22px] border-[3px] border-white bg-[#f7f7f7] shadow-[0_1px_2px_rgba(0,0,0,0.12),0_18px_36px_rgba(0,0,0,0.03)]">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[204px] overflow-hidden">
        {children}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[41px] h-[96px] bg-gradient-to-b from-[#f7f7f700] via-[#f7f7f7d9] to-[#f7f7f7]" />
      <div className="absolute inset-x-[13px] bottom-[11px] flex items-center justify-between">
        <h3 className="text-[14px] font-medium leading-[18px] text-[#16171a]">{title}</h3>
        <div className="flex items-center gap-[8px] text-[#a8adb4]">
          {footerIcons.map(({ icon: Icon, label }) => (
            <span key={label} className="inline-flex h-[13px] w-[13px] items-center justify-center" title={label}>
              <Icon className="h-[13px] w-[13px]" strokeWidth={1.9} />
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function ProjectsVisual() {
  return (
    <div className="absolute left-[36px] top-[26px] h-[174px] w-[216px] rounded-[12px] border border-[#ececec] bg-white text-[#24262b] shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="flex h-[32px] items-center justify-between border-b border-[#eeeeee] px-[10px]">
        <div>
          <p className="text-[8px] font-semibold leading-none">Projects</p>
          <p className="mt-[3px] text-[6px] leading-none text-[#9aa0a8]">Manage every business site</p>
        </div>
        <span className="flex h-[17px] w-[17px] items-center justify-center rounded-[5px] bg-[#eef6ff]">
          <Plus className="h-[10px] w-[10px] text-[#238dff]" />
        </span>
      </div>
      <div className="grid h-[142px] grid-cols-[62px_1fr]">
        <div className="border-r border-[#eeeeee] bg-[#fafafa] px-[7px] py-[8px]">
          {["Overview", "Pages", "Media", "Branding"].map((item, index) => (
            <div
              key={item}
              className={`mb-[5px] rounded-[5px] px-[6px] py-[4px] text-[6px] font-medium ${index === 0 ? "bg-white text-[#202226] shadow-sm" : "text-[#9aa0a8]"}`}
            >
              {item}
            </div>
          ))}
        </div>
        <div className="space-y-[7px] p-[9px]">
          <SiteRow active name="Bob's Auto Repair" pages="5 pages" status="Published" />
          <SiteRow name="Main St. Bakery" pages="4 pages" status="Draft" />
          <SiteRow name="Downtown Salon" pages="6 pages" status="Published" />
          <div className="grid grid-cols-2 gap-[6px] pt-[1px]">
            <MiniStat value="3" label="sites" />
            <MiniStat value="15" label="pages" />
          </div>
        </div>
      </div>
    </div>
  );
}

function SiteRow({
  name,
  pages,
  status,
  active = false,
}: {
  name: string;
  pages: string;
  status: "Published" | "Draft";
  active?: boolean;
}) {
  return (
    <div className={`rounded-[8px] border p-[7px] ${active ? "border-[#dcecff] bg-[#f8fbff]" : "border-[#eeeeee] bg-white"}`}>
      <div className="flex items-center gap-[6px]">
        <span className="flex h-[17px] w-[17px] items-center justify-center rounded-[5px] bg-[#f0f1f3] text-[7px] font-semibold">
          {name.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[7px] font-semibold leading-none">{name}</p>
          <p className="mt-[3px] text-[6px] leading-none text-[#a0a5ad]">{pages}</p>
        </div>
        <span className={`rounded-full px-[5px] py-[2px] text-[5px] font-medium ${status === "Published" ? "bg-[#e7f8ef] text-[#18a75a]" : "bg-[#f1f1f2] text-[#969aa2]"}`}>
          {status}
        </span>
      </div>
    </div>
  );
}

function MiniStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[7px] bg-[#f5f6f7] p-[7px]">
      <p className="text-[12px] font-semibold leading-none">{value}</p>
      <p className="mt-[3px] text-[6px] leading-none text-[#9aa0a8]">{label}</p>
    </div>
  );
}

function PagesVisual() {
  return (
    <div className="absolute left-[28px] top-[22px] h-[184px] w-[232px] overflow-hidden rounded-[12px] border border-[#ececec] bg-white shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="flex h-[24px] items-center gap-[5px] border-b border-[#eeeeee] bg-[#fbfbfb] px-[8px]">
        {["Home", "Services", "Contact"].map((page, index) => (
          <span key={page} className={`rounded-[5px] px-[6px] py-[3px] text-[6px] font-medium ${index === 0 ? "bg-[#1f2126] text-white" : "bg-white text-[#868c95]"}`}>
            {page}
          </span>
        ))}
        <span className="ml-auto flex h-[13px] w-[13px] items-center justify-center rounded-[4px] bg-white text-[#9aa0a8]">
          <Plus className="h-[8px] w-[8px]" />
        </span>
      </div>
      <div className="grid h-[160px] grid-cols-[54px_1fr_50px]">
        <div className="space-y-[6px] border-r border-[#eeeeee] bg-[#fafafa] p-[7px]">
          <PageTool label="Hero" active />
          <PageTool label="Services" />
          <PageTool label="Reviews" />
          <PageTool label="Contact" />
        </div>
        <div className="bg-[#f4f5f6] p-[8px]">
          <div className="mx-auto h-[134px] w-[104px] overflow-hidden rounded-[7px] bg-white shadow-[0_6px_18px_rgba(15,23,42,0.09)]">
            <div className="flex h-[12px] items-center justify-between px-[6px] text-[4px] font-semibold">
              <span>Bob's Auto</span>
              <span>Book now</span>
            </div>
            <div className="bg-[#202226] px-[8px] py-[10px] text-white">
              <div className="h-[5px] w-[54px] rounded bg-white" />
              <div className="mt-[4px] h-[4px] w-[42px] rounded bg-white/55" />
              <div className="mt-[7px] h-[11px] w-[36px] rounded-[4px] bg-[#59adff]" />
            </div>
            <div className="grid grid-cols-2 gap-[5px] p-[7px]">
              <PageBlock />
              <PageBlock />
            </div>
            <div className="mx-[7px] h-[26px] rounded-[5px] border border-[#59adff] bg-[#eef6ff]" />
          </div>
        </div>
        <div className="space-y-[7px] border-l border-[#eeeeee] bg-white p-[7px]">
          <p className="text-[6px] font-semibold text-[#4b5058]">Settings</p>
          <PropertyLine label="Layout" value="Stack" />
          <PropertyLine label="Spacing" value="32" />
          <PropertyLine label="Theme" value="Auto" />
        </div>
      </div>
    </div>
  );
}

function PageTool({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <div className={`rounded-[5px] px-[5px] py-[4px] text-[6px] font-medium ${active ? "bg-white text-[#202226] shadow-sm" : "text-[#9aa0a8]"}`}>
      {label}
    </div>
  );
}

function PageBlock() {
  return (
    <div className="rounded-[4px] bg-[#f2f3f4] p-[4px]">
      <div className="h-[5px] w-[24px] rounded bg-[#cfd3d8]" />
      <div className="mt-[3px] h-[4px] w-[34px] rounded bg-[#e0e3e6]" />
    </div>
  );
}

function PropertyLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="mb-[3px] flex justify-between text-[5px] text-[#9aa0a8]">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-[5px] rounded-full bg-[#edf0f2]">
        <span className="block h-full w-[64%] rounded-full bg-[#59adff]" />
      </div>
    </div>
  );
}

function AnalyticsVisual() {
  return (
    <div className="absolute left-[32px] top-[28px] h-[174px] w-[224px] rounded-[12px] border border-[#ececec] bg-white p-[10px] shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="mb-[8px] flex items-center justify-between">
        <div>
          <p className="text-[8px] font-semibold leading-none">Analytics</p>
          <p className="mt-[3px] text-[6px] text-[#9aa0a8]">Last 30 days</p>
        </div>
        <span className="rounded-full bg-[#e8f8ef] px-[6px] py-[3px] text-[6px] font-medium text-[#18a75a]">+18%</span>
      </div>
      <div className="grid grid-cols-3 gap-[5px]">
        <MetricTile label="Visits" value="2.4k" />
        <MetricTile label="Leads" value="124" />
        <MetricTile label="Bounce" value="31%" />
      </div>
      <div className="mt-[9px] rounded-[9px] border border-[#eeeeee] bg-[#fbfbfb] p-[8px]">
        <svg className="h-[54px] w-full" viewBox="0 0 188 54" fill="none" aria-hidden>
          <path d="M0 43C17 43 17 32 34 32C51 32 50 22 67 25C84 28 85 14 101 16C118 18 119 8 136 10C153 12 153 22 170 20C181 19 184 16 188 14V54H0V43Z" fill="#e7f4ff" />
          <path d="M0 43C17 43 17 32 34 32C51 32 50 22 67 25C84 28 85 14 101 16C118 18 119 8 136 10C153 12 153 22 170 20C181 19 184 16 188 14" stroke="#48a8ff" strokeWidth="2" />
        </svg>
      </div>
      <div className="mt-[8px] space-y-[5px]">
        <TrafficBar label="Search" value="64%" width="64%" />
        <TrafficBar label="Direct" value="23%" width="38%" />
        <TrafficBar label="Social" value="13%" width="24%" />
      </div>
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] bg-[#f5f6f7] p-[7px]">
      <p className="text-[11px] font-semibold leading-none">{value}</p>
      <p className="mt-[3px] text-[5px] leading-none text-[#9aa0a8]">{label}</p>
    </div>
  );
}

function TrafficBar({ label, value, width }: { label: string; value: string; width: string }) {
  return (
    <div className="grid grid-cols-[34px_1fr_22px] items-center gap-[5px] text-[6px]">
      <span className="text-[#666b74]">{label}</span>
      <span className="h-[5px] rounded-full bg-[#edf0f2]">
        <span className="block h-full rounded-full bg-[#62b8ff]" style={{ width }} />
      </span>
      <span className="text-right text-[#9aa0a8]">{value}</span>
    </div>
  );
}

function BrandingVisual() {
  return (
    <div className="absolute left-[48px] top-[24px] h-[182px] w-[192px] rounded-[12px] border border-[#ececec] bg-white p-[10px] shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="mb-[9px] flex items-center justify-between">
        <div>
          <p className="text-[8px] font-semibold leading-none">Brand kit</p>
          <p className="mt-[3px] text-[6px] text-[#9aa0a8]">Applied across every page</p>
        </div>
        <span className="flex h-[20px] w-[20px] items-center justify-center rounded-[6px] bg-[#1f2126] text-[8px] font-semibold text-white">B</span>
      </div>
      <p className="mb-[5px] text-[6px] font-medium text-[#666b74]">Colors</p>
      <div className="mb-[10px] flex gap-[6px]">
        <Swatch color="#1f2126" label="Ink" />
        <Swatch color="#238dff" label="Blue" />
        <Swatch color="#20c06b" label="Green" />
        <Swatch color="#f4f4f4" label="Soft" border />
      </div>
      <p className="mb-[5px] text-[6px] font-medium text-[#666b74]">Typography</p>
      <div className="mb-[10px] grid grid-cols-2 gap-[6px]">
        <FontPreview name="Heading" sample="Raveo" strong />
        <FontPreview name="Body" sample="Inter" />
      </div>
      <div className="rounded-[9px] border border-[#eeeeee] bg-[#fbfbfb] p-[8px]">
        <div className="mb-[7px] flex items-center gap-[6px]">
          <span className="flex h-[20px] w-[20px] items-center justify-center rounded-[6px] bg-[#1f2126] text-[8px] font-semibold text-white">B</span>
          <div>
            <p className="text-[7px] font-semibold leading-none">Bob's Auto Repair</p>
            <p className="mt-[3px] text-[5px] text-[#9aa0a8]">Quality service since 1995</p>
          </div>
        </div>
        <div className="h-[18px] rounded-[5px] bg-[#238dff]" />
      </div>
    </div>
  );
}

function Swatch({ color, label, border = false }: { color: string; label: string; border?: boolean }) {
  return (
    <div className="flex-1">
      <div className={`h-[22px] rounded-[7px] ${border ? "border border-[#d7dbe0]" : ""}`} style={{ backgroundColor: color }} />
      <p className="mt-[3px] text-center text-[5px] text-[#9aa0a8]">{label}</p>
    </div>
  );
}

function FontPreview({ name, sample, strong = false }: { name: string; sample: string; strong?: boolean }) {
  return (
    <div className="rounded-[7px] bg-[#f5f6f7] p-[7px]">
      <p className="text-[5px] text-[#9aa0a8]">{name}</p>
      <p className={`mt-[3px] text-[8px] leading-none ${strong ? "font-semibold" : "font-medium"}`}>{sample}</p>
    </div>
  );
}

function AiSeoVisual() {
  return (
    <div className="absolute left-[34px] top-[28px] h-[176px] w-[220px] rounded-[12px] border border-[#ececec] bg-white p-[10px] shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="mb-[9px] flex items-center gap-[10px]">
        <div className="relative flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#eef7ff]">
          <svg className="absolute inset-[4px]" viewBox="0 0 34 34" fill="none" aria-hidden>
            <circle cx="17" cy="17" r="15" stroke="#dbe4ec" strokeWidth="3" />
            <path d="M17 2a15 15 0 1 1-12 24" stroke="#238dff" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span className="text-[13px] font-semibold">92</span>
        </div>
        <div>
          <p className="text-[8px] font-semibold leading-none">AI SEO score</p>
          <p className="mt-[3px] text-[6px] text-[#9aa0a8]">Ready for local search</p>
        </div>
      </div>
      <div className="mb-[9px] flex flex-wrap gap-[5px]">
        {["auto repair austin", "oil change", "brake service"].map((keyword) => (
          <span key={keyword} className="rounded-full bg-[#f1f7ff] px-[6px] py-[3px] text-[5px] font-medium text-[#238dff]">
            {keyword}
          </span>
        ))}
      </div>
      <div className="space-y-[6px]">
        <SeoSuggestion done title="Meta title generated" subtitle="Bob's Auto Repair in Austin" />
        <SeoSuggestion done title="Sitemap ready" subtitle="5 public pages indexed" />
        <SeoSuggestion title="Add service copy" subtitle="3 suggestions available" action="Apply" />
      </div>
      <div className="mt-[8px] rounded-[8px] border border-[#eeeeee] bg-[#fbfbfb] p-[7px]">
        <p className="text-[5px] text-[#9aa0a8]">Search preview</p>
        <p className="mt-[3px] text-[7px] font-medium text-[#238dff]">Bob's Auto Repair | Austin</p>
        <p className="mt-[3px] text-[5px] leading-[7px] text-[#7e838c]">Brake repair, oil changes, and diagnostics...</p>
      </div>
    </div>
  );
}

function SeoSuggestion({
  title,
  subtitle,
  action,
  done = false,
}: {
  title: string;
  subtitle: string;
  action?: string;
  done?: boolean;
}) {
  return (
    <div className="flex items-center gap-[7px] rounded-[8px] bg-[#f5f6f7] p-[7px]">
      <span className={`flex h-[15px] w-[15px] items-center justify-center rounded-full ${done ? "bg-[#dff6e8] text-[#18a75a]" : "bg-[#eef6ff] text-[#238dff]"}`}>
        {done ? <CheckCircle2 className="h-[9px] w-[9px]" /> : <Plus className="h-[9px] w-[9px]" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[7px] font-semibold leading-none">{title}</p>
        <p className="mt-[3px] truncate text-[5px] leading-none text-[#9aa0a8]">{subtitle}</p>
      </div>
      {action ? <span className="rounded-[5px] bg-white px-[6px] py-[3px] text-[5px] font-medium shadow-sm">{action}</span> : null}
    </div>
  );
}

function FormsVisual() {
  return (
    <div className="absolute left-[22px] top-[26px] h-[180px] w-[244px] overflow-hidden rounded-[12px] border border-[#ececec] bg-white shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="flex h-[27px] items-center gap-[6px] border-b border-[#eeeeee] bg-[#fbfbfb] px-[8px]">
        <GridButton icon={<Plus className="h-[6px] w-[6px]" />} label="Field" />
        <GridButton icon={<Mail className="h-[6px] w-[6px]" />} label="Notify" />
        <div className="ml-auto flex h-[14px] w-[70px] items-center gap-[4px] rounded-[4px] bg-white px-[5px] text-[5px] text-[#b7bbc1]">
          <Search className="h-[6px] w-[6px]" />
          Leads
        </div>
      </div>
      <div className="grid h-[153px] grid-cols-[56px_96px_1fr]">
        <div className="space-y-[6px] border-r border-[#eeeeee] bg-[#fafafa] p-[7px]">
          <FormPaletteItem label="Text" />
          <FormPaletteItem label="Email" />
          <FormPaletteItem label="Phone" />
          <FormPaletteItem label="Select" />
          <FormPaletteItem label="Textarea" />
        </div>
        <div className="bg-[#f4f5f6] p-[8px]">
          <div className="rounded-[9px] bg-white p-[8px] shadow-[0_6px_18px_rgba(15,23,42,0.08)]">
            <p className="mb-[7px] text-[7px] font-semibold">Request a quote</p>
            <FormInput label="Name" />
            <FormInput label="Email" />
            <FormInput label="Service needed" selected />
            <button className="mt-[6px] h-[16px] w-full rounded-[5px] bg-[#238dff] text-[6px] font-medium text-white">
              Send request
            </button>
          </div>
        </div>
        <div className="space-y-[7px] border-l border-[#eeeeee] bg-white p-[7px]">
          <div>
            <p className="text-[12px] font-semibold leading-none">124</p>
            <p className="mt-[3px] text-[5px] text-[#9aa0a8]">new leads</p>
          </div>
          <LeadRow name="Sarah K." service="Brake repair" />
          <LeadRow name="Mike R." service="Oil change" />
          <LeadRow name="Nina P." service="Inspection" />
        </div>
      </div>
    </div>
  );
}

function GridButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="flex h-[14px] items-center gap-[3px] rounded-[4px] bg-white px-[6px] text-[5px] font-medium text-[#4e535a]">
      {icon}
      {label}
    </button>
  );
}

function FormPaletteItem({ label }: { label: string }) {
  return (
    <div className="rounded-[5px] bg-white px-[6px] py-[4px] text-[6px] font-medium text-[#666b74] shadow-sm">
      {label}
    </div>
  );
}

function FormInput({ label, selected = false }: { label: string; selected?: boolean }) {
  return (
    <div className={`mb-[5px] rounded-[5px] border bg-[#fbfbfb] px-[6px] py-[5px] text-[5px] text-[#9aa0a8] ${selected ? "border-[#238dff]" : "border-[#eeeeee]"}`}>
      {label}
    </div>
  );
}

function LeadRow({ name, service }: { name: string; service: string }) {
  return (
    <div className="rounded-[7px] bg-[#f5f6f7] p-[6px]">
      <p className="text-[6px] font-semibold leading-none">{name}</p>
      <p className="mt-[3px] text-[5px] leading-none text-[#9aa0a8]">{service}</p>
    </div>
  );
}

export { ProComponentsSection };
