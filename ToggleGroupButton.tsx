import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, List, Rows3, Grid3x3 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type LayoutOption = "one" | "two" | "three" | "four";

const ALL_OPTIONS: { key: LayoutOption; label: string; icon: React.ReactNode }[] =
  [
    { key: "one", label: "List view", icon: <List size={16} /> },
    { key: "two", label: "Expanded view", icon: <Rows3 size={16} /> },
    { key: "three", label: "Comfortable view", icon: <LayoutGrid size={16} /> },
    { key: "four", label: "Compact view", icon: <Grid3x3 size={16} /> },
  ];

export default function LayoutToggle({
  layout,
  setLayout,
}: {
  layout: LayoutOption;
  setLayout: (opt: LayoutOption) => void;
}) {
  const [visibleKeys, setVisibleKeys] = useState<LayoutOption[]>([]);

  // mappings for each breakpoint
  const allowedMap = useMemo(
    () => ({
      mobile: () => ["two"] as LayoutOption[], // mobile: only "two"
      tablet: () => ["one", "two", "three"] as LayoutOption[],
      desktop: () => ["one", "two", "three", "four"] as LayoutOption[],
    }),
    []
  );

  useEffect(() => {
    // SSR guard
    if (typeof window === "undefined") return;

    const update = () => {
      const w = window.innerWidth;
      let allowed: LayoutOption[] = [];

      if (w < 640) {
        // mobile
        allowed = allowedMap.mobile();
      } else if (w >= 640 && w < 1024) {
        // tablet
        allowed = allowedMap.tablet();
      } else {
        // desktop
        allowed = allowedMap.desktop();
      }

      setVisibleKeys((prev) => {
        // avoid re-setting state unnecessarily
        const eq =
          prev.length === allowed.length &&
          prev.every((k, i) => k === allowed[i]);
        return eq ? prev : allowed;
      });

      // ensure a sensible default if current layout is not allowed
      if (!allowed.includes(layout)) {
        // on mobile force "two"
        if (w < 640) {
          if (layout !== "two") setLayout("two");
        } else {
          // pick preferred when not allowed on larger screens
          const preferredOrder: LayoutOption[] = ["two", "three", "one", "four"];
          const pick = preferredOrder.find((p) => allowed.includes(p));
          if (pick && layout !== pick) setLayout(pick);
        }
      }
    };

    // initial run + listeners
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, [layout, setLayout, allowedMap]);

  const visibleOptions = useMemo(
    () => ALL_OPTIONS.filter((o) => visibleKeys.includes(o.key)),
    [visibleKeys]
  );

  if (visibleOptions.length === 0) return null;

  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-md bg-slate-50 p-1 shadow-sm">
          {visibleOptions.map((opt) => {
            const isActive = layout === opt.key;

            return (
              <Tooltip key={opt.key}>
                <TooltipTrigger asChild>
                  <button
                    aria-pressed={isActive}
                    onClick={() => setLayout(opt.key as LayoutOption)}
                    className={`p-2 rounded-md transition-all cursor-pointer
                      ${
                        isActive
                          ? "bg-gradient-to-r from-teal-500 to-blue-600 shadow text-white"
                          : "text-slate-600 hover:bg-white/60"
                      }
                    `}
                  >
                    {opt.icon}
                  </button>
                </TooltipTrigger>

                <TooltipContent side="top" className="text-xs bg-black text-white">
                  {opt.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
}
