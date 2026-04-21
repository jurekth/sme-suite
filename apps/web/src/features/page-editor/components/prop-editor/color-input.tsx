import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ColorInputProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
}

export const ColorInput: React.FC<ColorInputProps> = ({ value, onChange, label }) => {
    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <div className="flex gap-2">
                <Input
                    type="color"
                    value={value || '#ffffff'}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-8 w-10 p-1 cursor-pointer"
                />
                <Input
                    type="text"
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="#ffffff"
                    className="h-8 text-xs flex-1"
                />
            </div>
        </div>
    );
};
