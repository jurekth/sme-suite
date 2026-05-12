import { cn } from "@/lib/utils";


export function Surface({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card"
            className={cn(
                "bg-white border border-neutral-200/60 rounded-xl",
                className
            )}
            {...props}
        />
    )
}