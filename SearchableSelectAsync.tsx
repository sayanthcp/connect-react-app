import { useState, useRef, useEffect } from "react";
import { Input } from "../ui/input";
import { ChevronDownIcon } from "lucide-react";

type Option = { label: string; value: string; raw?: any };

type Props = {
    value: string | null;
    placeholder: string;
    onChange: (value: string, raw?: any) => void;
    fetchOptions: (query: string, extraParams?: any) => Promise<Option[]>;
    extraParams?: any;
    disabled?: boolean;      // ← ADD THIS
    id?: string;
    className?: string;
};

export default function SearchableSelectAsync({
    value,
    disabled,
    placeholder,
    onChange,
    fetchOptions,
    extraParams,
    id,
    className = "",
}: Props) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [options, setOptions] = useState<Option[]>([]);

    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
console.log(extraParams?.stateId,"value");

    // close on outside click
    useEffect(() => {
        function handle(e: MouseEvent) {
            if (wrapperRef?.current && !wrapperRef?.current?.contains(e.target as Node)) {
                setOpen(false);
                setQuery("");
            }
        }
        document.addEventListener("mousedown", handle);
        return () => document.removeEventListener("mousedown", handle);
    }, []);

    // auto focus input
    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef?.current?.focus(), 20);
        }
    }, [open]);

    // debounce API
useEffect(() => {
    if (!open || disabled || !extraParams) return;

    if (debounceRef?.current) clearTimeout(debounceRef?.current);

    debounceRef.current = setTimeout(async () => {
        setLoading(true);
        const result = await fetchOptions(query, extraParams?.stateId);
        setOptions(result);
        setLoading(false);
    }, 350);

    return () => {
        if (debounceRef?.current) clearTimeout(debounceRef?.current);
    };
}, [query, extraParams, open, disabled]);

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            <div
                id={id}
                tabIndex={disabled ? -1 : 0}
                onClick={() => !disabled && setOpen(!open)}
                onKeyDown={(e) => {
                    if (!disabled && (e.key === "Enter" || e.key === " ")) {
                        setOpen(!open);
                    }
                }}
                className={`
        bg-[#f3f3f5] w-full h-9 rounded-lg px-3 
        flex items-center justify-between
        transition-all duration-150 
        border cursor-pointer
        ${disabled ? "opacity-50 !cursor-not-allowed" : ""}
        ${open ? "border-simple-text ring-1 ring-gray-300" : "border-transparent"}
    `}
            >

                <div className="flex-1 text-left text-xs truncate">
                    {value ? (
                        options?.find((o) => o?.value === value)?.label || value
                    ) : (
                        <span className="text-xs text-[#717182]">{placeholder}</span>
                    )}
                </div>

                {/* Down Arrow */}
                <ChevronDownIcon
                    className={`w-4 h-4 ml-2 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : "rotate-0"
                        }`}
                />
            </div>


           {!disabled && open && (
                <div className="absolute z-50 w-full mt-1 bg-white rounded-md shadow-lg max-h-60 overflow-hidden">

                    {/* Sticky Search Input */}
                    <div className="sticky top-0 bg-white z-10 ">
                        <Input
                            ref={inputRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search..."
                            className="w-full px-2 py-2 text-sm outline-none"
                        />
                    </div>

                    <div className="max-h-48 overflow-y-auto">
                        {loading && <p className="p-2 text-sm text-gray-500">Searching...</p>}

                        {!loading &&
                            options?.map((opt) => (
                                <div
                                    key={opt?.value}
                                    className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                                    onClick={() => {
                                        onChange(opt?.value, opt?.raw);
                                        setOpen(false);
                                        setQuery("");
                                    }}
                                >
                                    {opt?.label}
                                </div>
                            ))}

                        {!loading && options?.length === 0 && query !== "" && (
                            <p className="p-2 text-gray-400 text-sm">No results</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
