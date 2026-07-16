import {
  Box,
  ChevronDown,
  Code2,
  Command,
  Copy,
  GalleryHorizontalEnd,
  PanelsTopLeft,
  Plus,
  Share2,
  Sparkles,
  Square,
} from "lucide-react";
import { Trans, useLingui } from "@lingui/react/macro";

const colorSwatches = [
  "#242424",
  "#e63d65",
  "#1f82ff",
  "#22c766",
  "#f0a41b",
  "#ffffff",
];

function ProComponentsBento() {
  const { t } = useLingui();
  return (
    <section className="w-full overflow-x-auto bg-[#f6f6f6] py-[7px] text-[#1b1b1d]">
      <div className="mx-auto grid h-[806px] w-[768px] grid-cols-6 grid-rows-[319px_224px_231px] gap-[12px]">
        <BentoCard className="col-span-3">
          <CardHeading
            title={t`Supercharge your AI workflow`}
            description={t`Build faster with our Pro Skills and MCPs. Give taste to your agents and build beautiful interfaces by default.`}
          />
          <AiWorkflowVisual />
        </BentoCard>

        <BentoCard className="col-span-3">
          <CardHeading
            title={t`Deep customization`}
            description={t`Total control over your design system. Tweak variables, fine-tune animations, and every detail to fit your exact brand.`}
          />
          <CustomizationVisual />
        </BentoCard>

        <BentoCard className="col-span-2">
          <CompactHeading
            title={t`Pro components`}
            description={t`Pre-built components crafted with care for React and React Native applications.`}
          />
          <ProComponentsVisual />
        </BentoCard>

        <BentoCard className="col-span-4">
          <CompactHeading
            title={t`Templates and blocks`}
            description={t`Full-page templates for email, finance, and AI chat. Start from real structure, not a blank file.`}
          />
          <TemplatesVisual />
        </BentoCard>

        <BentoCard className="col-span-2 border-[#10233c] bg-[#081725] text-white">
          <PremiumVisual />
        </BentoCard>

        <BentoCard className="col-span-2">
          <IconBadge className="left-1/2 top-[20px] -translate-x-1/2">
            <GalleryHorizontalEnd className="h-[12px] w-[12px]" />
          </IconBadge>
          <CompactHeading
            className="top-[57px] text-center"
            title={t`Design to Code`}
            description={t`Exclusive files and a plugin to keep your Figma designs in perfect sync with code.`}
          />
          <DesignToCodeVisual />
        </BentoCard>

        <BentoCard className="col-span-2">
          <IconBadge className="left-1/2 top-[20px] -translate-x-1/2">
            <Command className="h-[12px] w-[12px]" />
          </IconBadge>
          <CompactHeading
            className="top-[57px] text-center"
            title={t`VIP member`}
            description={t`Get high-priority support and exclusive badge in our community.`}
          />
          <VipVisual />
        </BentoCard>
      </div>
    </section>
  );
}

function BentoCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`relative overflow-hidden rounded-[20px] border border-[#dddddd] bg-[#fafafa] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] ${className}`}
    >
      {children}
    </article>
  );
}

function CardHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="absolute inset-x-[54px] top-[20px] text-center">
      <h3 className="text-[12px] font-semibold leading-[15px] tracking-[0] text-[#151518]">
        {title}
      </h3>
      <p className="mt-[2px] text-[9px] font-medium leading-[12px] text-[#8a8e96]">
        {description}
      </p>
    </div>
  );
}

function CompactHeading({
  title,
  description,
  className = "",
}: {
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div className={`absolute left-[18px] right-[18px] top-[18px] ${className}`}>
      <h3 className="text-[11px] font-semibold leading-[14px] tracking-[0] text-inherit">
        {title}
      </h3>
      <p className="mt-[2px] text-[9px] font-medium leading-[12px] text-[#7b8089]">
        {description}
      </p>
    </div>
  );
}

function IconBadge({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`absolute z-10 flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#eeeff1] text-[#b9bcc2] ${className}`}
      aria-hidden
    >
      {children}
    </span>
  );
}

function AiWorkflowVisual() {
  const nodes = [
    { top: 84, left: 72, icon: <Sparkles className="h-[20px] w-[20px]" fill="currentColor" /> },
    { top: 138, left: 50, icon: <Box className="h-[19px] w-[19px]" fill="currentColor" /> },
    { top: 192, left: 50, icon: <Code2 className="h-[21px] w-[21px]" /> },
    { top: 246, left: 73, icon: <Square className="h-[20px] w-[20px]" /> },
  ];

  return (
    <div className="absolute inset-x-0 bottom-0 top-[70px]">
      <div
        className="absolute inset-[13px] opacity-60"
        style={{
          backgroundImage: "radial-gradient(#d4d7dd 0.75px, transparent 0.75px)",
          backgroundSize: "9px 9px",
        }}
      />
      <svg className="absolute left-0 top-0 h-full w-full" viewBox="0 0 378 249" fill="none" aria-hidden>
        <path d="M103 45C128 83 146 103 178 124" stroke="#dadce0" strokeWidth="2" />
        <path d="M81 99C114 116 147 127 178 127" stroke="#dadce0" strokeWidth="2" />
        <path d="M81 154C111 140 145 134 178 128" stroke="#dadce0" strokeWidth="2" />
        <path d="M104 207C128 171 148 148 178 131" stroke="#dadce0" strokeWidth="2" />
        <path d="M224 125H270" stroke="#70aefc" strokeWidth="2" strokeDasharray="3 6" strokeLinecap="round" />
      </svg>
      {nodes.map((node, index) => (
        <span
          key={index}
          className="absolute flex h-[43px] w-[43px] items-center justify-center rounded-[11px] border border-[#e5e5e6] bg-[#f9f9f9] text-black shadow-[0_7px_18px_rgba(20,22,28,0.08)]"
          style={{ left: node.left, top: node.top - 70 }}
          aria-hidden
        >
          {node.icon}
        </span>
      ))}
      <span className="absolute left-[177px] top-[100px] flex h-[52px] w-[52px] items-center justify-center rounded-[14px] border border-[#e3e4e7] bg-[#f8f8f8] text-[#202124] shadow-[0_8px_20px_rgba(18,22,32,0.09)]" aria-hidden>
        <svg width="30" height="31" viewBox="0 0 30 31" fill="none">
          <path d="M8.7 18.7 18.2 9.2c2-2 5.5.2 3.5 3.3L11.6 26.8c-1.8 2.6-5.7.4-4-2.4L20.9 3.3" stroke="#151515" strokeWidth="3.1" strokeLinecap="round" />
          <path d="M13.2 21.6 24 10.7" stroke="#151515" strokeWidth="3.1" strokeLinecap="round" opacity=".9" />
        </svg>
      </span>
      <span className="absolute left-[275px] top-[94px] flex h-[54px] w-[54px] items-center justify-center rounded-[15px] border border-[#c7e3ff] bg-[#43a5ff] shadow-[0_0_0_3px_rgba(69,158,255,0.16),0_10px_30px_rgba(38,133,225,0.36)]" aria-hidden>
        <svg width="29" height="29" viewBox="0 0 29 29" fill="none">
          <path d="M18.7 6.4 9.3 11.1v6.8l9.4 4.7V6.4Z" fill="white" opacity=".96" />
          <path d="M19.8 6.2v16.6l2.6-1.5V7.7l-2.6-1.5Z" fill="white" opacity=".58" />
        </svg>
      </span>
    </div>
  );
}

function CustomizationVisual() {
  const { t } = useLingui();
  return (
    <div className="absolute inset-x-0 bottom-0 top-[78px]">
      <div className="absolute left-[34px] top-[28px] flex h-[30px] w-[65px] items-center justify-center rounded-full bg-white text-[8px] font-semibold shadow-[0_7px_20px_rgba(22,26,34,0.12)]">
        <Trans>Export</Trans>
        <Code2 className="ml-[5px] h-[10px] w-[10px]" />
      </div>
      <div className="absolute left-[33px] top-[74px] h-[151px] w-[94px] rounded-[14px] bg-[#f2f1ee]" />
      <div className="absolute left-[48px] top-[91px] h-[122px] w-[55px] rounded-full bg-[radial-gradient(circle_at_46%_32%,rgba(0,0,0,0.06),rgba(0,0,0,0.22)_45%,rgba(0,0,0,0)_71%)] opacity-70 blur-[1px]" />
      <div className="absolute left-[43px] top-[150px] h-[2px] w-[72px] rotate-1 rounded-full bg-[#101010]" />
      <div className="absolute left-[206px] top-[27px] h-[230px] w-[149px] rounded-[14px] border border-[#eeeeee] bg-white shadow-[0_12px_40px_rgba(20,23,31,0.12)]">
        <div className="flex h-[48px] items-center justify-between border-b border-[#eee] px-[10px]">
          <div className="flex -space-x-[5px]">
            <Avatar color="#d48659" />
            <Avatar color="#8fc45b" />
          </div>
          <button className="rounded-full bg-[#edf5ff] px-[10px] py-[5px] text-[8px] font-semibold text-[#2276d7]">
            <Trans>Share</Trans>
          </button>
        </div>
        <div className="px-[11px] py-[12px]">
          <div className="flex items-center justify-between text-[8px] font-semibold">
            <span className="inline-flex items-center gap-[6px]">
              <Copy className="h-[9px] w-[9px]" />
              <Trans>Predefined</Trans>
            </span>
            <ChevronDown className="h-[10px] w-[10px] text-[#737780]" />
          </div>
          <div className="mt-[12px] flex items-center gap-[6px]">
            {colorSwatches.map((color, index) => (
              <span
                key={color}
                className={`h-[14px] w-[14px] rounded-full border ${index === 2 ? "ring-[3px] ring-[#237cff]" : ""}`}
                style={{ backgroundColor: color, borderColor: color === "#ffffff" ? "#d9d9dc" : color }}
              />
            ))}
          </div>
          <div className="mt-[13px] flex items-center justify-between text-[8px]">
            <span className="inline-flex items-center gap-[6px] font-medium">
              <PanelsTopLeft className="h-[9px] w-[9px]" />
              <Trans>Auto calc values</Trans>
            </span>
            <span className="h-[9px] w-[20px] rounded-full bg-[#1683ff] p-[2px]">
              <span className="block h-[5px] w-[5px] translate-x-[11px] rounded-full bg-white" />
            </span>
          </div>
          <div className="mt-[18px] text-[8px] font-semibold"><Trans>Accent</Trans></div>
          <div className="mt-[12px] flex items-center justify-between text-[8px] text-[#878b94]">
            <span><Trans>Main</Trans></span>
            <span className="inline-flex items-center gap-[5px] rounded-[8px] bg-[#f0f0f1] px-[9px] py-[6px] font-semibold text-[#737780]">
              <span className="h-[9px] w-[9px] rounded-full bg-[#42a3ff]" />
              0A0A0A
            </span>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[80px] bg-gradient-to-b from-transparent to-[#fafafa]" />
    </div>
  );
}

function Avatar({ color }: { color: string }) {
  return (
    <span className="h-[20px] w-[20px] rounded-full border-2 border-white" style={{ backgroundColor: color }} />
  );
}

function ProComponentsVisual() {
  const { t } = useLingui();
  return (
    <div className="absolute inset-x-0 bottom-0 top-[76px]">
      <div className="absolute left-[61px] top-[9px] w-[132px] rounded-[14px] bg-white py-[6px] text-[8px] shadow-[0_14px_34px_rgba(22,25,31,0.16)]">
        <MenuRow label={t`Create Issue`} muted icon={<Plus className="h-[8px] w-[8px]" />} />
        <MenuRow label={t`Kanban Board`} icon={<ChevronDown className="h-[8px] w-[8px]" />} />
        <MenuRow label={t`List View`} icon={<PanelsTopLeft className="h-[8px] w-[8px]" />} />
        <MenuRow label={t`Timeline`} icon={<Code2 className="h-[8px] w-[8px]" />} />
        <div className="my-[4px] h-px bg-[#ececef]" />
        <MenuRow label={t`Copy Link`} muted icon={<Copy className="h-[8px] w-[8px]" />} />
        <MenuRow label={t`Team Settings`} muted icon={<Share2 className="h-[8px] w-[8px]" />} />
      </div>
    </div>
  );
}

function MenuRow({
  label,
  icon,
  muted = false,
}: {
  label: string;
  icon: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <div className={`flex h-[21px] items-center justify-between px-[12px] ${muted ? "text-[#a2a6ad]" : "text-[#202126]"}`}>
      <span>{label}</span>
      <span className="text-[#9da1a9]">{icon}</span>
    </div>
  );
}

function TemplatesVisual() {
  const { t } = useLingui();
  const sidebarItems = [t`Portfolio`, t`Spending`, t`Transactions`];
  const tabs = [t`Overview`, t`Holdings`, t`DeFi`];
  return (
    <div className="absolute inset-x-0 bottom-0 top-[83px]">
      <div className="absolute left-[38px] top-[5px] h-[130px] w-[123px] rounded-[18px] border border-[#ebecee] bg-white shadow-[0_8px_22px_rgba(20,24,32,0.06)]">
        <div className="mx-auto mt-[7px] h-[10px] w-[38px] rounded-full bg-[#edeef0]" />
        <div className="mt-[15px] flex items-center gap-[7px] px-[11px]">
          <span className="h-[13px] w-[13px] rounded-full bg-[#ffb24a]" />
          <div>
            <div className="h-[6px] w-[36px] rounded bg-[#27282c]" />
            <div className="mt-[3px] h-[4px] w-[46px] rounded bg-[#d5d7dc]" />
          </div>
          <ChevronDown className="ml-auto h-[10px] w-[10px] rounded-full bg-[#f0f1f3] p-[2px]" />
        </div>
        <div className="mx-[10px] mt-[12px] flex h-[19px] items-center rounded-[7px] bg-[#f3f4f5] px-[7px] text-[6px] text-[#8a8f98]">
          <Trans>Search...</Trans>
        </div>
        <EmailRow color="#7b72ff" title={t`Michael Curry`} time={t`10:21 AM`} />
        <EmailRow color="#ea52bb" title={t`David Lee`} time={t`Dec 14`} />
      </div>

      <div className="absolute left-[176px] top-[4px] h-[138px] w-[336px] rounded-[18px] border border-[#e7e9ed] bg-white shadow-[0_8px_24px_rgba(20,24,32,0.06)]">
        <div className="grid h-full grid-cols-[100px_1fr]">
          <div className="border-r border-[#edeef0] px-[10px] py-[12px]">
            <span className="mb-[18px] block h-[13px] w-[13px] rounded-full bg-[#e9f4ff] text-[#2689ff]">
              <Sparkles className="h-[13px] w-[13px] p-[2px]" />
            </span>
            <div className="mb-[10px] h-[16px] rounded-[7px] bg-[#f2f3f5] px-[8px] pt-[5px] text-[6px] font-semibold">
              <Trans>Dashboard</Trans>
            </div>
            {sidebarItems.map((item) => (
              <div key={item} className="mb-[9px] text-[6px] font-medium text-[#6b7079]">
                {item}
              </div>
            ))}
          </div>
          <div className="px-[12px] py-[11px]">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-semibold"><Trans>Good afternoon, Fred</Trans></p>
              <span className="rounded-full bg-[#f4f5f6] px-[8px] py-[4px] text-[6px]"><Trans>Swap</Trans></span>
            </div>
            <div className="mt-[13px] flex gap-[5px]">
              {tabs.map((item, index) => (
                <span key={item} className={`rounded-full px-[9px] py-[5px] text-[6px] ${index === 0 ? "bg-white shadow-sm" : "bg-[#f4f5f6] text-[#80848c]"}`}>
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-[13px] rounded-[11px] border border-[#eef0f2] p-[9px]">
              <p className="text-[7px] font-semibold"><Trans>Portfolio</Trans></p>
              <p className="mt-[5px] text-[15px] font-semibold leading-none">$24,801.32</p>
              <p className="mt-[3px] text-[6px] text-[#11ad59]">$124.77 (5.23%)</p>
              <svg className="mt-[2px] h-[25px] w-full" viewBox="0 0 160 25" fill="none" aria-hidden>
                <path d="M0 18C13 18 13 11 26 12C39 13 39 21 52 16C65 11 66 8 79 10C92 12 93 4 106 6C119 8 119 18 132 16C145 14 146 6 160 8" stroke="#6fc2ff" strokeWidth="1.8" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[110px] bg-gradient-to-l from-[#fafafa] to-transparent" />
    </div>
  );
}

function EmailRow({ color, title, time }: { color: string; title: string; time: string }) {
  return (
    <div className="mt-[9px] flex items-start gap-[7px] px-[11px]">
      <span className="mt-[1px] h-[12px] w-[12px] rounded-full" style={{ backgroundColor: color }} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[6px] font-semibold leading-none">{title}</p>
        <p className="mt-[3px] truncate text-[5px] leading-none text-[#a3a7ae]">
          <Trans>Status has 48 Hours Driving</Trans>
        </p>
      </div>
      <span className="text-[5px] text-[#637083]">{time}</span>
    </div>
  );
}

function PremiumVisual() {
  const { t } = useLingui();
  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_54%_88%,#2168ff_0,#1e5feb_19%,transparent_42%),linear-gradient(152deg,#081727_0%,#0a1627_45%,#07101d_100%)]">
      <div className="absolute left-[128px] top-[34px] h-[3px] w-[3px] rounded-full bg-[#24466f]" />
      <IconBadge className="left-1/2 top-[20px] -translate-x-1/2 bg-white/15 text-white/70">
        <PanelsTopLeft className="h-[12px] w-[12px]" />
      </IconBadge>
      <div className="absolute inset-x-[18px] top-[57px] text-center">
        <h3 className="text-[11px] font-semibold leading-[14px]"><Trans>Premium design systems</Trans></h3>
        <p className="mt-[3px] text-[9px] font-medium leading-[13px] text-[#a9b6c9]">
          <Trans>Switch aesthetics in a click. Includes Glass, Brutalist, and more.</Trans>
        </p>
      </div>
      <div className="absolute left-[58px] top-[121px] h-[132px] w-[139px] rounded-[13px] border border-white/10 bg-[#151f42]/90 shadow-[0_20px_40px_rgba(0,0,0,0.36)] backdrop-blur">
        <p className="px-[13px] pt-[10px] text-[7px] font-medium text-[#aeb8ca]"><Trans>Workspaces</Trans></p>
        <WorkspaceRow color="#6ff7d0" label={t`Acme`} />
        <WorkspaceRow color="#8bc9ff" label={t`Acme Labs`} />
        <div className="mx-[11px] my-[7px] h-px bg-white/10" />
        <div className="flex h-[20px] items-center gap-[7px] px-[13px] text-[8px]">
          <Plus className="h-[9px] w-[9px]" />
          <Trans>Add workspace</Trans>
        </div>
        <div className="mx-[11px] h-px bg-white/10" />
        <div className="flex h-[25px] items-center gap-[7px] px-[13px] text-[8px]">
          <Command className="h-[9px] w-[9px]" />
          <Trans>Profile</Trans>
        </div>
      </div>
    </div>
  );
}

function WorkspaceRow({ color, label }: { color: string; label: string }) {
  return (
    <div className="mt-[9px] flex items-center gap-[8px] px-[13px] text-[8px] font-medium">
      <span className="h-[9px] w-[9px] rounded-full shadow-[0_0_14px_currentColor]" style={{ backgroundColor: color, color }} />
      {label}
    </div>
  );
}

function DesignToCodeVisual() {
  return (
    <div className="absolute inset-x-0 bottom-0 top-[98px]">
      <div className="absolute left-[62px] top-[2px] h-[129px] w-[129px] rotate-45 bg-gradient-to-br from-[#f0f1f2] via-white to-[#e3e4e8] shadow-[0_10px_30px_rgba(20,24,34,0.08)]" />
      <div className="absolute left-[107px] top-[34px] h-[25px] w-[25px] rounded-[8px] bg-[#ff623d]" />
      <div className="absolute left-[131px] top-[34px] h-[25px] w-[25px] rounded-[8px] bg-[#ff5936]" />
      <div className="absolute left-[107px] top-[58px] h-[25px] w-[25px] rounded-[8px] bg-[#8065ff]" />
      <div className="absolute left-[131px] top-[58px] h-[25px] w-[25px] rounded-[8px] bg-[#33bfff]" />
      <div className="absolute left-[107px] top-[82px] h-[25px] w-[25px] rounded-[8px] bg-[#28d18a]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70px] bg-gradient-to-b from-transparent to-[#fafafa]" />
    </div>
  );
}

function VipVisual() {
  const rows = [
    { color: "#d859e9", dot: "#c06af6", width: 76 },
    { color: "#26d986", dot: "#4fe785", width: 95 },
    { color: "#e9c850", dot: "#f2c641", width: 86 },
  ];

  return (
    <div className="absolute inset-x-0 bottom-0 top-[106px]">
      <div className="absolute left-[84px] top-[2px] h-[13px] w-[13px] rounded-full bg-[#dfdfe2]" />
      <div className="absolute left-[139px] top-[16px] h-[8px] w-[8px] rounded-full bg-[#ededf0]" />
      <div className="absolute left-[149px] top-[4px] h-[5px] w-[5px] rounded-full bg-[#d8d9de]" />
      <div className="absolute left-[160px] top-[24px] h-[10px] w-[10px] rounded-full bg-[#eeeeef]" />
      <div className="space-y-[15px] px-[72px] pt-[10px]">
        {rows.map((row) => (
          <div key={row.color} className="flex items-center gap-[12px]">
            <span
              className="flex h-[29px] w-[29px] items-center justify-center rounded-full shadow-[0_7px_18px_rgba(40,42,52,0.1)]"
              style={{ background: `linear-gradient(180deg, ${row.color}, #fff0d6)` }}
            >
              <span className="h-[12px] w-[12px] rounded-full bg-white/80" />
            </span>
            <span className="block h-[7px] rounded-full bg-[#ececef]" style={{ width: row.width }} />
            <span className="h-[9px] w-[9px] rounded-full" style={{ backgroundColor: row.dot }} />
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[54px] bg-gradient-to-b from-transparent to-[#fafafa]" />
    </div>
  );
}

export { ProComponentsBento };
