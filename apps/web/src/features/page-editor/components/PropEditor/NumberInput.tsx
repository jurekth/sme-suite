import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";

interface NumberInputProps {
    value: number;
    onChange: (val: number) => void;
    label: string;
    min?: number;
    max?: number;
    step?: number;
}

export const NumberInput: React.FC<NumberInputProps> = ({
    value,
    onChange,
    label,
    min,
    max,
    step = 1,
}) => {
    const [localValue, setLocalValue] = useState(value?.toString() || '');

    useEffect(() => {
        setLocalValue(value?.toString() || '');
    }, [value]);

    const handleBlur = () => {
        const num = parseFloat(localValue);
        if (!isNaN(num) && num !== value) {
            onChange(num);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            const num = parseFloat(localValue);
            if (!isNaN(num)) {
                onChange(num);
            }
        }
    };

    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <Input
                type="number"
                className="h-8 text-xs bg-background"
                value={localValue}
                min={min}
                max={max}
                step={step}
                onChange={(e) => setLocalValue(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
            />
        </div>
    );
};