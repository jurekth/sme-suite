import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface SliderInputProps {
    value: number;
    onChange: (val: number) => void;
    label: string;
    min: number;
    max: number;
    step?: number;
}

export const SliderInput: React.FC<SliderInputProps> = ({ value, onChange, label, min, max, step }) => {
    return (
        <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
                <span className="text-xs text-muted-foreground">{value}</span>
            </div>
            <Slider
                value={[typeof value === 'number' ? value : min]}
                onValueChange={([val]) => { if (val !== undefined) onChange(val); }}
                min={min}
                max={max}
                step={step}
            />
        </div>
    );
};