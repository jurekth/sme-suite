import { useEffect, useState } from "react";
import { Trans, useLingui } from "@lingui/react/macro";

import { useI18nLocale } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { TabHeader } from "@/features/settings/components/shared";
import { isLocale, locales, localeLabels, type Locale } from "@/lib/i18n";

export function AccountPreferencesTab() {
  const { t } = useLingui();
  const { locale, setLocale } = useI18nLocale();
  const [pendingLocale, setPendingLocale] = useState<Locale>(locale);

  useEffect(() => setPendingLocale(locale), [locale]);

  function onValueChange(value: string) {
    if (isLocale(value)) setPendingLocale(value);
  }

  function onSave() {
    if (pendingLocale === locale) return;
    setLocale(pendingLocale);
    toast.success(t`Language preference updated`);
  }

  return (
    <div className="max-w-[628px]">
      <TabHeader
        title={t`Preferences`}
        description={t`Choose how Klero works for you on this device.`}
      />
      <section>
        <div>
          <h2 className="text-base font-semibold"><Trans>Interface language</Trans></h2>
          <p className="mt-1 text-sm text-muted-foreground">
            <Trans>This preference is saved in this browser.</Trans>
          </p>
        </div>
        <div className="mt-5 space-y-[22px]">
          <Select value={pendingLocale} onValueChange={onValueChange}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {locales.map((value) => (
                <SelectItem key={value} value={value}>{localeLabels[value]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={onSave}
              disabled={pendingLocale === locale}
              className="h-9 rounded-full px-5"
            >
              <Trans>Save changes</Trans>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
