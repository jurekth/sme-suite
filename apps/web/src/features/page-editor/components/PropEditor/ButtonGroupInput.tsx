import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface ButtonGroupInputProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
    options: Array<{ value: string; label: string }>;
}

export const ButtonGroupInput: React.FC<ButtonGroupInputProps> = ({
    value,
    onChange,
    label,
    options,
}) => {
    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <div className="flex gap-1">
                {options.map((opt) => (
                    <Button
                        key={opt.value}
                        variant={value === opt.value ? 'default' : 'outline'}
                        size="sm"
                        className="h-7 text-xs flex-1 px-2"
                        onClick={() => onChange(opt.value)}
                    >
                        {opt.label}
                    </Button>
                ))}
            </div>
        </div>
    );
};