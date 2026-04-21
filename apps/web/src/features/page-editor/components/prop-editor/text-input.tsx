import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";

interface TextInputProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
}

export const TextInput: React.FC<TextInputProps> = ({
    value,
    onChange,
    label,
}) => {
    const [localValue, setLocalValue] = useState(value?.toString() || '');

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            onChange(localValue);
        }
    };

    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <Input
                type="Text"
                className="h-8 text-xs bg-background"
                value={localValue}
                onChange={(e) => setLocalValue(e.target.value)}
                onKeyDown={handleKeyDown}
            />
        </div>
    );
};