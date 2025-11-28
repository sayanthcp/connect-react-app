import { cn } from "@/lib/utils";

type OptionKey = "yes" | "no" | "partial";

interface SegmentSelectProps {
    value: OptionKey | "";
    onChange: (v: OptionKey | "") => void;
    className?: string;
}

export function SegmentSelect({
    value,
    onChange,
    className,
}: SegmentSelectProps) {
    const options: { key: OptionKey; label: string }[] = [
        { key: "yes", label: "Yes" },
        { key: "no", label: "No" },
        { key: "partial", label: "Partial" },   
    ];

    const borderMap: Record<OptionKey, string> = {
        yes: "border-green-500",
        no: "border-red-500",
        partial: "border-yellow-500",
    };

    const bgSelectedMap: Record<OptionKey, string> = {
        yes: "bg-green-500 text-white",
        no: "bg-red-500 text-white",
        partial: "bg-yellow-500 text-black",
    };

    const hoverMap: Record<OptionKey, string> = {
        // On hover we apply the FULL background and matching text color
        yes: "hover:bg-green-500 hover:text-white",
        no: "hover:bg-red-500 hover:text-white",
        partial: "hover:bg-yellow-500 hover:text-black",
    };

    return (
        <div className={cn("flex items-center gap-4", className)}>
            {options.map(({ key, label }) => {
                const isSelected = value === key;
                return (
                    <button
                        key={key}
                        type="button"
                        id="segmentSelect"
                        onClick={() => onChange(key)}
                        className={cn(
                            // base
                            "px-4 py-1 text-xs rounded-md transition-colors duration-150 border focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 cursor-pointer",
                            // border color
                            borderMap[key],
                            // selected or hover behavior
                            isSelected ? bgSelectedMap[key] : `bg-transparent text-gray-800 ${hoverMap[key]}`,
                            // keep border visible when selected
                            isSelected ? "border" : ""
                        )}
                    >
                        {label}
                    </button>
                );
            })}
        </div>
    );
}
