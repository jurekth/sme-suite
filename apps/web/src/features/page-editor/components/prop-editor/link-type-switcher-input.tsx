import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Trans, useLingui } from "@lingui/react/macro";


interface LinkTypeSwitcherInputProps {
    value: string;
    onChange: (val: string) => void;
}

export const LinkTypeSwitcherInput: React.FC<LinkTypeSwitcherInputProps> = ({ value, onChange }) => {
    const { t } = useLingui();
    const current = value === 'page' ? 'page' : 'url';
    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{t`Link Type`}</Label>
            <div className="flex gap-1">
                <Button
                    variant={current === 'url' ? 'default' : 'outline'}
                    size="sm"
                    className="h-7 text-xs flex-1 px-2"
                    onClick={() => onChange('url')}
                >
                    <Trans>URL</Trans>
                </Button>
                <Button
                    variant={current === 'page' ? 'default' : 'outline'}
                    size="sm"
                    className="h-7 text-xs flex-1 px-2"
                    onClick={() => onChange('page')}
                >
                    <Trans>Page</Trans>
                </Button>
            </div>
        </div>
    );
};