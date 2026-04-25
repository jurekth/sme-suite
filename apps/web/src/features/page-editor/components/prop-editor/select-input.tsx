import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SelectInputProps<TValue extends string> {
    value: TValue | "";
    onChange: (val: TValue) => void;
    label: string;
    options: ReadonlyArray<{ value: TValue; label: string }>;
}

export function SelectInput<TValue extends string>({
    value,
    onChange,
    label,
    options,
}: SelectInputProps<TValue>) {
    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <Select value={value || options[0]?.value} onValueChange={(nextValue) => onChange(nextValue as TValue)}>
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
}
