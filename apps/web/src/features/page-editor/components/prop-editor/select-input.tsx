import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SelectInputProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
    options: Array<{ value: string; label: string }>;
}

export const SelectInput: React.FC<SelectInputProps> = ({
    value,
    onChange,
    label,
    options,
}) => {
    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <Select value={value || options[0]?.value} onValueChange={onChange}>
                <SelectTrigger className="h-8 text-xs bg-background">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value} className="text-xs">
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
};