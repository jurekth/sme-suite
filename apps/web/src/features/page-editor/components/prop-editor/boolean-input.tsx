import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface BooleanInputProps {
    value: boolean;
    onChange: (val: boolean) => void;
    label: string;
    description?: string;
}

export const BooleanInput: React.FC<BooleanInputProps> = ({
    value,
    onChange,
    label,
    description,
}) => {
    return (
        <div className="flex items-center justify-between mb-3 py-1">
            <div className="space-y-0.5">
                <Label className="text-sm font-medium text-muted-foreground">{label}</Label>
                {description && (
                    <p className="text-[10px] text-muted-foreground/70">{description}</p>
                )}
            </div>
            <Switch
                checked={value || false}
                onCheckedChange={onChange}
                className="scale-90"
            />
        </div>
    );
};