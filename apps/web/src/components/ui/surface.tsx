import { cn } from "@/lib/utils";


export function Surface({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card"
            className={cn(
                "rounded-xl border border-[#eef0f3] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.03)]",
                className
            )}
            {...props}
        />
    )
}