import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";

interface DebouncedInputProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
    placeholder?: string;
}

export const DebouncedInput: React.FC<DebouncedInputProps> = ({
    value,
    onChange,
    label,
    placeholder
}) => {
    const [localValue, setLocalValue] = useState(value || '');

    useEffect(() => {
        setLocalValue(value || '');
    }, [value]);

    const handleBlur = () => {
        if (localValue !== value) onChange(localValue);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            onChange(localValue);
        }
    };

    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <Input
                className="h-8 text-xs bg-background"
                value={localValue}
                placeholder={placeholder}
                onChange={(e) => setLocalValue(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
            />
        </div>
    );
};