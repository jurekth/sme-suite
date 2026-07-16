import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect, useState } from "react";
import { useParams } from "@tanstack/react-router";
import { useLingui } from "@lingui/react/macro";
import { useProjectPages } from "@f/page-editor/hooks/use-page";

interface PageSelectInputProps {
    value: string;
    onChange: (pageId: string, pageSlug: string, pageName: string) => void;
    label: string;
}

export const PageSelectInput: React.FC<PageSelectInputProps> = ({ value, onChange, label }) => {
    const { t } = useLingui();
    const { projectId } = useParams({ strict: false });
    const { data: pages = [], isLoading } = useProjectPages(projectId);
    const [selectedPageId, setSelectedPageId] = useState(value || '');

    useEffect(() => {
        setSelectedPageId(value || '');
    }, [value]);

    const handleChange = (pageId: string) => {
        setSelectedPageId(pageId);
        const page = pages.find((p) => p.id === pageId);
        if (page) {
            onChange(page.id, page.slug, page.name);
        }
    };

    return (
        <div className="space-y-1.5 mb-3">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <Select value={selectedPageId} onValueChange={handleChange}>
                <SelectTrigger className="h-8 text-xs bg-background">
                    <SelectValue placeholder={isLoading ? t`Loading pages...` : t`Select a page...`} />
                </SelectTrigger>
                <SelectContent>
                    {pages.map((page) => (
                        <SelectItem key={page.id} value={page.id} className="text-xs">
                            {page.name}
                            <span className="ml-2 text-muted-foreground">
                                /{page.slug || ''}
                            </span>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
};
