import {
  CheckCircle2,
  Globe2,
  Mail,
  Plus,
  Search,
  Smartphone,
} from "lucide-react";
import { Trans, useLingui } from "@lingui/react/macro";

function ProComponentsSection() {
  const { t } = useLingui();

  return (
    <section className="bg-[#f4f4f4] py-[14px] pb-[20px] text-[#18191c]">
      <div className="mx-auto max-w-[894px]">
        <div className="text-center">
          <p className="mb-[3px] text-[14px]  font-semibold leading-[17px] text-[#0085ff]">
            <Trans>Website builder</Trans>
          </p>
          <h2 className="text-[43px] font-semibold leading-[44px] tracking-[0] text-[#1c1d21]">
            <Trans>Built for busy owners.<br /><span className="text-[#a5a5aa]">Every site detail, handled.</span></Trans>
          </h2>
          <p className="mx-auto mt-[12px] max-w-[548px] text-[15px] leading-[22px] text-[#737680]">
            <Trans>Pages, branding, SEO, forms, and analytics work together. We handle<br className="hidden sm:block" />the website tools so you can focus on your business.</Trans>
          </p>
        </div>

        <div className="mt-[38px] grid gap-[14px] md:grid-cols-3">
          <ShowcaseCard title={t`Projects`}>
            <ProjectsVisual />
          </ShowcaseCard>
          <ShowcaseCard title={t`Pages`}>
            <PagesVisual />
          </ShowcaseCard>
          <ShowcaseCard title={t`Analytics`}>
            <AnalyticsVisual />
          </ShowcaseCard>
          <ShowcaseCard title={t`Branding`}>
            <BrandingVisual />
          </ShowcaseCard>
          <ShowcaseCard title={t`AI SEO`}>
            <AiSeoVisual />
          </ShowcaseCard>
          <ShowcaseCard title={t`Forms`}>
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
  const { t } = useLingui();
  const footerIcons = [
    { icon: Globe2, label: t`Web ready` },
    { icon: Smartphone, label: t`Mobile ready` },
  ];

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
  const { t } = useLingui();
  const items = [t`Overview`, t`Pages`, t`Media`, t`Branding`];
  return (
    <div className="absolute left-[36px] top-[26px] h-[174px] w-[216px] rounded-[12px] border border-[#ececec] bg-white text-[#24262b] shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="flex h-[32px] items-center justify-between border-b border-[#eeeeee] px-[10px]">
        <div>
          <p className="text-[8px] font-semibold leading-none"><Trans>Projects</Trans></p>
          <p className="mt-[3px] text-[6px] leading-none text-[#9aa0a8]"><Trans>Manage every business site</Trans></p>
        </div>
        <span className="flex h-[17px] w-[17px] items-center justify-center rounded-[5px] bg-[#eef6ff]">
          <Plus className="h-[10px] w-[10px] text-[#238dff]" />
        </span>
      </div>
      <div className="grid h-[142px] grid-cols-[62px_1fr]">
        <div className="border-r border-[#eeeeee] bg-[#fafafa] px-[7px] py-[8px]">
          {items.map((item, index) => (
            <div
              key={item}
              className={`mb-[5px] rounded-[5px] px-[6px] py-[4px] text-[6px] font-medium ${index === 0 ? "bg-white text-[#202226] shadow-sm" : "text-[#9aa0a8]"}`}
            >
              {item}
            </div>
          ))}
        </div>
        <div className="space-y-[7px] p-[9px]">
          <SiteRow active name={t`Bob's Auto Repair`} pages={t`5 pages`} status={t`Published`} />
          <SiteRow name={t`Main St. Bakery`} pages={t`4 pages`} status={t`Draft`} />
          <SiteRow name={t`Downtown Salon`} pages={t`6 pages`} status={t`Published`} />
          <div className="grid grid-cols-2 gap-[6px] pt-[1px]">
            <MiniStat value="3" label={t`sites`} />
            <MiniStat value="15" label={t`pages`} />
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
  status: string;
  active?: boolean;
}) {
  const { t } = useLingui();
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
        <span className={`rounded-full px-[5px] py-[2px] text-[5px] font-medium ${status === t`Published` ? "bg-[#e7f8ef] text-[#18a75a]" : "bg-[#f1f1f2] text-[#969aa2]"}`}>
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
  const { t } = useLingui();
  const pages = [t`Home`, t`Services`, t`Contact`];
  return (
    <div className="absolute left-[28px] top-[22px] h-[184px] w-[232px] overflow-hidden rounded-[12px] border border-[#ececec] bg-white shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="flex h-[24px] items-center gap-[5px] border-b border-[#eeeeee] bg-[#fbfbfb] px-[8px]">
        {pages.map((page, index) => (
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
          <PageTool label={t`Hero`} active />
          <PageTool label={t`Services`} />
          <PageTool label={t`Reviews`} />
          <PageTool label={t`Contact`} />
        </div>
        <div className="bg-[#f4f5f6] p-[8px]">
          <div className="mx-auto h-[134px] w-[104px] overflow-hidden rounded-[7px] bg-white shadow-[0_6px_18px_rgba(15,23,42,0.09)]">
            <div className="flex h-[12px] items-center justify-between px-[6px] text-[4px] font-semibold">
              <span><Trans>Bob's Auto</Trans></span>
              <span><Trans>Book now</Trans></span>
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
          <p className="text-[6px] font-semibold text-[#4b5058]"><Trans>Settings</Trans></p>
          <PropertyLine label={t`Layout`} value={t`Stack`} />
          <PropertyLine label={t`Spacing`} value="32" />
          <PropertyLine label={t`Theme`} value={t`Auto`} />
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
  const { t } = useLingui();
  return (
    <div className="absolute left-[32px] top-[28px] h-[174px] w-[224px] rounded-[12px] border border-[#ececec] bg-white p-[10px] shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="mb-[8px] flex items-center justify-between">
        <div>
          <p className="text-[8px] font-semibold leading-none"><Trans>Analytics</Trans></p>
          <p className="mt-[3px] text-[6px] text-[#9aa0a8]"><Trans>Last 30 days</Trans></p>
        </div>
        <span className="rounded-full bg-[#e8f8ef] px-[6px] py-[3px] text-[6px] font-medium text-[#18a75a]">+18%</span>
      </div>
      <div className="grid grid-cols-3 gap-[5px]">
        <MetricTile label={t`Visits`} value="2.4k" />
        <MetricTile label={t`Leads`} value="124" />
        <MetricTile label={t`Bounce`} value="31%" />
      </div>
      <div className="mt-[9px] rounded-[9px] border border-[#eeeeee] bg-[#fbfbfb] p-[8px]">
        <svg className="h-[54px] w-full" viewBox="0 0 188 54" fill="none" aria-hidden>
          <path d="M0 43C17 43 17 32 34 32C51 32 50 22 67 25C84 28 85 14 101 16C118 18 119 8 136 10C153 12 153 22 170 20C181 19 184 16 188 14V54H0V43Z" fill="#e7f4ff" />
          <path d="M0 43C17 43 17 32 34 32C51 32 50 22 67 25C84 28 85 14 101 16C118 18 119 8 136 10C153 12 153 22 170 20C181 19 184 16 188 14" stroke="#48a8ff" strokeWidth="2" />
        </svg>
      </div>
      <div className="mt-[8px] space-y-[5px]">
        <TrafficBar label={t`Search`} value="64%" width="64%" />
        <TrafficBar label={t`Direct`} value="23%" width="38%" />
        <TrafficBar label={t`Social`} value="13%" width="24%" />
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
  const { t } = useLingui();
  return (
    <div className="absolute left-[48px] top-[24px] h-[182px] w-[192px] rounded-[12px] border border-[#ececec] bg-white p-[10px] shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="mb-[9px] flex items-center justify-between">
        <div>
          <p className="text-[8px] font-semibold leading-none"><Trans>Brand kit</Trans></p>
          <p className="mt-[3px] text-[6px] text-[#9aa0a8]"><Trans>Applied across every page</Trans></p>
        </div>
        <span className="flex h-[20px] w-[20px] items-center justify-center rounded-[6px] bg-[#1f2126] text-[8px] font-semibold text-white">B</span>
      </div>
      <p className="mb-[5px] text-[6px] font-medium text-[#666b74]"><Trans>Colors</Trans></p>
      <div className="mb-[10px] flex gap-[6px]">
        <Swatch color="#1f2126" label={t`Ink`} />
        <Swatch color="#238dff" label={t`Blue`} />
        <Swatch color="#20c06b" label={t`Green`} />
        <Swatch color="#f4f4f4" label={t`Soft`} border />
      </div>
      <p className="mb-[5px] text-[6px] font-medium text-[#666b74]"><Trans>Typography</Trans></p>
      <div className="mb-[10px] grid grid-cols-2 gap-[6px]">
        <FontPreview name={t`Heading`} sample="Raveo" strong />
        <FontPreview name={t`Body`} sample="Inter" />
      </div>
      <div className="rounded-[9px] border border-[#eeeeee] bg-[#fbfbfb] p-[8px]">
        <div className="mb-[7px] flex items-center gap-[6px]">
          <span className="flex h-[20px] w-[20px] items-center justify-center rounded-[6px] bg-[#1f2126] text-[8px] font-semibold text-white">B</span>
          <div>
            <p className="text-[7px] font-semibold leading-none"><Trans>Bob's Auto Repair</Trans></p>
            <p className="mt-[3px] text-[5px] text-[#9aa0a8]"><Trans>Quality service since 1995</Trans></p>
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
  const { t } = useLingui();
  const keywords = [t`auto repair austin`, t`oil change`, t`brake service`];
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
          <p className="text-[8px] font-semibold leading-none"><Trans>AI SEO score</Trans></p>
          <p className="mt-[3px] text-[6px] text-[#9aa0a8]"><Trans>Ready for local search</Trans></p>
        </div>
      </div>
      <div className="mb-[9px] flex flex-wrap gap-[5px]">
        {keywords.map((keyword) => (
          <span key={keyword} className="rounded-full bg-[#f1f7ff] px-[6px] py-[3px] text-[5px] font-medium text-[#238dff]">
            {keyword}
          </span>
        ))}
      </div>
      <div className="space-y-[6px]">
        <SeoSuggestion done title={t`Meta title generated`} subtitle={t`Bob's Auto Repair in Austin`} />
        <SeoSuggestion done title={t`Sitemap ready`} subtitle={t`5 public pages indexed`} />
        <SeoSuggestion title={t`Add service copy`} subtitle={t`3 suggestions available`} action={t`Apply`} />
      </div>
      <div className="mt-[8px] rounded-[8px] border border-[#eeeeee] bg-[#fbfbfb] p-[7px]">
        <p className="text-[5px] text-[#9aa0a8]"><Trans>Search preview</Trans></p>
        <p className="mt-[3px] text-[7px] font-medium text-[#238dff]"><Trans>Bob's Auto Repair | Austin</Trans></p>
        <p className="mt-[3px] text-[5px] leading-[7px] text-[#7e838c]"><Trans>Brake repair, oil changes, and diagnostics...</Trans></p>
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
  const { t } = useLingui();
  return (
    <div className="absolute left-[22px] top-[26px] h-[180px] w-[244px] overflow-hidden rounded-[12px] border border-[#ececec] bg-white shadow-[0_12px_32px_rgba(15,23,42,0.09)]">
      <div className="flex h-[27px] items-center gap-[6px] border-b border-[#eeeeee] bg-[#fbfbfb] px-[8px]">
        <GridButton icon={<Plus className="h-[6px] w-[6px]" />} label={t`Field`} />
        <GridButton icon={<Mail className="h-[6px] w-[6px]" />} label={t`Notify`} />
        <div className="ml-auto flex h-[14px] w-[70px] items-center gap-[4px] rounded-[4px] bg-white px-[5px] text-[5px] text-[#b7bbc1]">
          <Search className="h-[6px] w-[6px]" />
          <Trans>Leads</Trans>
        </div>
      </div>
      <div className="grid h-[153px] grid-cols-[56px_96px_1fr]">
        <div className="space-y-[6px] border-r border-[#eeeeee] bg-[#fafafa] p-[7px]">
          <FormPaletteItem label={t`Text`} />
          <FormPaletteItem label={t`Email`} />
          <FormPaletteItem label={t`Phone`} />
          <FormPaletteItem label={t`Select`} />
          <FormPaletteItem label={t`Textarea`} />
        </div>
        <div className="bg-[#f4f5f6] p-[8px]">
          <div className="rounded-[9px] bg-white p-[8px] shadow-[0_6px_18px_rgba(15,23,42,0.08)]">
            <p className="mb-[7px] text-[7px] font-semibold"><Trans>Request a quote</Trans></p>
            <FormInput label={t`Name`} />
            <FormInput label={t`Email`} />
            <FormInput label={t`Service needed`} selected />
            <button className="mt-[6px] h-[16px] w-full rounded-[5px] bg-[#238dff] text-[6px] font-medium text-white">
              <Trans>Send request</Trans>
            </button>
          </div>
        </div>
        <div className="space-y-[7px] border-l border-[#eeeeee] bg-white p-[7px]">
          <div>
            <p className="text-[12px] font-semibold leading-none">124</p>
            <p className="mt-[3px] text-[5px] text-[#9aa0a8]"><Trans>new leads</Trans></p>
          </div>
          <LeadRow name={t`Sarah K.`} service={t`Brake repair`} />
          <LeadRow name={t`Mike R.`} service={t`Oil change`} />
          <LeadRow name={t`Nina P.`} service={t`Inspection`} />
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
