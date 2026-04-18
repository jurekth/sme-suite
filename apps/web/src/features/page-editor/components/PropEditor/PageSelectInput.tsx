import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { orpc } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useParams } from "@tanstack/react-router";

interface PageSelectInputProps {
    value: string;
    onChange: (pageId: string, pageSlug: string, pageName: string) => void;
    label: string;
}

export const PageSelectInput: React.FC<PageSelectInputProps> = ({ value, onChange, label }) => {
    const { projectId } = useParams({ from: '/_authenticated/project/$projectId/page/$pageId' });
    const { data: pages = [], isLoading } = useQuery(
        orpc.page.getAll.queryOptions({ input: { projectId } })
    );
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
                    <SelectValue placeholder={isLoading ? 'Loading pages...' : 'Select a page...'} />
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