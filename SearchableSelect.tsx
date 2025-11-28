import { useState, useRef, useEffect } from "react";
import { Input } from "../ui/input";
import { ChevronDown } from "lucide-react";

type Option = { label: string; value: string; raw?: any };

type Props = {
    options: Option[];
    value: string | null;
    placeholder: string;
    onChange: (value: string, raw?: any) => void;
    id?: string;
    className?: string;
};

export default function SearchableSelect({
    options,
    value,
    placeholder,
    onChange,
    id,
    className = "",
}: Props) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Outside Click Close
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (wrapperRef?.current && !wrapperRef?.current?.contains(e.target as Node)) {
                setOpen(false);
                setQuery("");
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    // Auto focus when open
    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef?.current?.focus(), 20);
        }
    }, [open]);

    const filtered = options?.filter((o) =>
        o?.label?.toLowerCase().includes(query?.toLowerCase())
    );

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            <div
                id={id}
                tabIndex={0}
                onClick={() => setOpen(!open)}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setOpen(!open);
                }}
                className={`
    bg-[#f3f3f5] w-full h-9 rounded-lg px-3 
    flex items-center justify-between
    transition-all duration-150 outline-none cursor-pointer
    border 
    ${open ? "border-simple-text ring-1 ring-gray-300" : "border-transparent"}
  `}
            >
                {/* LEFT TEXT */}
                <div className="flex-1 truncate text-left text-xs">
                    {value ? (
                        options.find((o) => o.value === value || o.label === value)?.label
                    ) : (
                        <span className="text-xs text-[#717182]">{placeholder}</span>
                    )}

                </div>

                {/* RIGHT ARROW */}
                <ChevronDown
                    className={`w-4 h-4 ml-2 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : "rotate-0"
                        }`}
                />
            </div>


            {open && (
                <div className="absolute z-50 w-full mt-1 bg-white rounded-md shadow-lg max-h-60 overflow-hidden">
                    {/* 🔥 Static Search Input */}
                    <div className="sticky top-0 bg-white z-10 ">
                        <Input
                            ref={inputRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search..."
                        />
                    </div>

                    {/* 🔥 Scrollable Options */}
                    <div className="max-h-48 overflow-y-auto">
                        {filtered?.map((opt) => (
                            <div
                                key={opt?.value}
                                className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                                onClick={() => {
                                    onChange(opt?.value, opt?.raw);   // <-- send raw also
                                    setOpen(false);
                                    setQuery("");
                                }}
                            >
                                {opt?.label}
                            </div>
                        ))}

                        {filtered?.length === 0 && (
                            <p className="p-2 text-gray-400 text-sm">No results found</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
