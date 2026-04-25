import type { PropField } from "../../lib/types";
import { BooleanInput } from "../prop-editor/boolean-input";
import { ButtonGroupInput } from "../prop-editor/button-group-input";
import { ColorInput } from "../prop-editor/color-input";
import { DebouncedInput } from "../prop-editor/debounced-input";
import { IconSearchInput } from "../prop-editor/icon-search-input";
import { LinkTypeSwitcherInput } from "../prop-editor/link-type-switcher-input";
import { NumberInput } from "../prop-editor/number-input";
import { PageSelectInput } from "../prop-editor/page-select-input";
import { SelectInput } from "../prop-editor/select-input";
import { SliderInput } from "../prop-editor/slider-input";

interface PropertyFieldRendererProps {
    field: PropField;
    value: unknown;
    onChange: (val: unknown) => void;
    onMultiChange?: (data: Record<string, unknown>) => void;
}

export const PropertyFieldRenderer: React.FC<PropertyFieldRendererProps> = ({
    field,
    value,
    onChange,
    onMultiChange,
}) => {
    switch (field.type) {
        case 'text':
            return (
                <DebouncedInput
                    label={field.label}
                    value={(value as string) || ''}
                    onChange={onChange}
                    placeholder={field.placeholder}
                />
            );

        case 'number':
            return (
                <NumberInput
                    label={field.label}
                    value={(value as number) ?? 0}
                    onChange={onChange}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                />
            );

        case 'boolean':
            return (
                <BooleanInput
                    label={field.label}
                    value={(value as boolean) || false}
                    onChange={onChange}
                    description={field.description}
                />
            );

        case 'select':
            return (
                <SelectInput
                    label={field.label}
                    value={(value as string) || field.options[0]?.value || ''}
                    onChange={onChange}
                    options={field.options}
                />
            );

        case 'button-group':
            return (
                <ButtonGroupInput
                    label={field.label}
                    value={(value as string) || field.options[0]?.value || ''}
                    onChange={onChange}
                    options={field.options}
                />
            );

        case 'color':
            return (
                <ColorInput
                    label={field.label}
                    value={(value as string) || ''}
                    onChange={onChange}
                />
            );

        case 'slider':
            return (
                <SliderInput
                    label={field.label}
                    value={(value as number) ?? field.min}
                    onChange={onChange}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                />
            );

        case 'link-type':
            return (
                <LinkTypeSwitcherInput
                    value={(value as string) || 'url'}
                    onChange={(val) => {
                        onChange(val);
                        if (val === 'page' && onMultiChange) {
                            onMultiChange({ linkType: 'page' });
                        } else if (val === 'url' && onMultiChange) {
                            onMultiChange({ linkType: 'url', pageId: undefined, pageSlug: undefined });
                        }
                    }}
                />
            );

        case 'page-select':
            return (
                <PageSelectInput
                    label={field.label}
                    value={(value as string) || ''}
                    onChange={(pageId, pageSlug, _pageName) => {
                        if (onMultiChange) {
                            onMultiChange({ pageId, pageSlug, href: pageSlug === '' ? '/' : `/${pageSlug}` });
                        }
                    }}
                />
            );

        case 'icon-search':
            return (
                <IconSearchInput
                    label={field.label}
                    value={(value as string) || ''}
                    onChange={onChange}
                />
            );

        default:
            return null;
    }
};
