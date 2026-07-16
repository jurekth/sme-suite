import { useQuery } from "@tanstack/react-query";
import {
    DEFAULT_ICON_NAME,
    IconAtom,
    getIconifySvgUrl,
    normalizeIconName,
} from "@sme-suite/editor-content";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Loader2, Search } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { Trans, useLingui } from "@lingui/react/macro";

interface IconSearchInputProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
}

interface IconifySearchResponse {
    icons?: string[];
    collections?: Record<string, { name?: string }>;
}

const SEARCH_LIMIT = 32;
const DEFAULT_QUERY = "arrow";

function getSearchSeed(value: string): string {
    const normalized = normalizeIconName(value);
    const [, iconName = DEFAULT_QUERY] = normalized.split(":");
    return iconName.replace(/-/g, " ");
}

function getIconLabel(iconName: string): string {
    const [, icon = iconName] = iconName.split(":");
    return icon.replace(/-/g, " ");
}

export const IconSearchInput: React.FC<IconSearchInputProps> = ({
    value,
    onChange,
    label,
}) => {
    const { t } = useLingui();
    const normalizedValue = useMemo(
        () => normalizeIconName(value || DEFAULT_ICON_NAME),
        [value]
    );
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState(getSearchSeed(normalizedValue));
    const deferredQuery = useDeferredValue(query.trim());
    const effectiveQuery = deferredQuery || DEFAULT_QUERY;

    const { data, isError, isLoading, isFetching } = useQuery({
        queryKey: ["iconify-search", effectiveQuery],
        enabled: open,
        staleTime: 1000 * 60 * 5,
        queryFn: async ({ signal }) => {
            const params = new URLSearchParams({
                query: effectiveQuery,
                limit: String(SEARCH_LIMIT),
                prefix: "lucide",
            });
            const response = await fetch(`https://api.iconify.design/search?${params.toString()}`, {
                signal,
            });

            if (!response.ok) {
                throw new Error("Icon search failed");
            }

            return response.json() as Promise<IconifySearchResponse>;
        },
    });

    const icons = data?.icons ?? [];
    const collectionName = data?.collections?.lucide?.name ?? "Lucide";
    const triggerLabel = normalizedValue.replace("lucide:", "");

    return (
        <div className="mb-3 space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <Popover
                open={open}
                onOpenChange={(nextOpen) => {
                    setOpen(nextOpen);
                    if (nextOpen) {
                        setQuery(getSearchSeed(normalizedValue));
                    }
                }}
            >
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        className="h-10 w-full justify-between rounded-xl bg-background px-3 text-left"
                    >
                        <span className="flex min-w-0 items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border bg-muted/40">
                                <IconAtom color="default" name={normalizedValue} size="md" />
                            </span>
                            <span className="min-w-0">
                                <span className="block truncate text-xs font-medium capitalize">
                                    {triggerLabel.replace(/-/g, " ")}
                                </span>
                                <span className="block truncate text-[11px] text-muted-foreground">
                                    {normalizedValue}
                                </span>
                            </span>
                        </span>
                        <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    </Button>
                </PopoverTrigger>

                <PopoverContent align="start" className="z-[300] w-[320px] p-3">
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                                <Trans>Search {collectionName}</Trans>
                            </Label>
                            <Input
                                autoFocus
                                className="h-9 text-xs"
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder={t`Search icons...`}
                                value={query}
                            />
                        </div>

                        <div className="rounded-xl border bg-muted/15">
                            <ScrollArea className="h-64">
                                <div className="grid grid-cols-4 gap-2 p-2">
                                    {icons.map((iconName) => {
                                        const isSelected = normalizedValue === iconName;

                                        return (
                                            <button
                                                key={iconName}
                                                type="button"
                                                className={cn(
                                                    "flex aspect-square items-center justify-center rounded-xl border bg-background transition-colors hover:border-primary/40 hover:bg-primary/5",
                                                    isSelected && "border-primary bg-primary/10"
                                                )}
                                                onClick={() => {
                                                    onChange(iconName);
                                                    setOpen(false);
                                                }}
                                                title={getIconLabel(iconName)}
                                            >
                                                <img
                                                    alt={getIconLabel(iconName)}
                                                    className="h-5 w-5"
                                                    height={20}
                                                    src={`${getIconifySvgUrl(iconName)}?height=20`}
                                                    width={20}
                                                />
                                            </button>
                                        );
                                    })}

                                    {(isLoading || isFetching) && icons.length === 0 ? (
                                        <div className="col-span-4 flex h-24 items-center justify-center text-muted-foreground">
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        </div>
                                    ) : null}

                                    {!isLoading && !isFetching && !isError && icons.length === 0 ? (
                                        <div className="col-span-4 px-2 py-6 text-center text-xs text-muted-foreground">
                                            <Trans>No icons found for "{effectiveQuery}".</Trans>
                                        </div>
                                    ) : null}

                                    {isError ? (
                                        <div className="col-span-4 px-2 py-6 text-center text-xs text-muted-foreground">
                                            <Trans>Icon search is unavailable right now.</Trans>
                                        </div>
                                    ) : null}
                                </div>
                            </ScrollArea>
                        </div>

                        <div className="rounded-xl border bg-muted/10 px-3 py-2 text-[11px] text-muted-foreground">
                            <Trans>Selected icon id: <span className="font-medium text-foreground">{normalizedValue}</span></Trans>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
};
