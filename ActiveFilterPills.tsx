// components/ActiveFilterPills.tsx
import React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Filters } from "@/@types/WarehouseType";

type Props = {
  submittedFilters: Filters;
  /**
   * onRemove receives a key string.
   * For top-level keys: "stateId", "region", "area", "price"
   * For additional item removals: "additional:sectionKey:itemValue"
   */
  onRemove: (key: string) => void;
  onClearAll: () => void;
  defaultFilters?: Filters;
  stateMap?: Record<string, string>;
  regionMap?: Record<string, string>;
};

const ActiveFilterPills: React.FC<Props> = ({
  submittedFilters,
  onRemove,
  onClearAll,
  defaultFilters,
  stateMap = {},
  regionMap = {},
}) => {
  const defaults = defaultFilters ?? {
    stateId: null,
    region: null,
    proximity: [5, 50],
    area: [0, 50000],
    price: [0, 500],
    additional: {},
  };

  const pills = React.useMemo(() => {
    const out: { key: string; label: string; display: string }[] = [];

    // stateId
    if (submittedFilters?.stateName) {
      const display =
        stateMap[submittedFilters.stateName] ?? String(submittedFilters.stateName);
      out.push({ key: "stateName", label: "State", display });
    }

    // region
    if (submittedFilters?.region) {
      const display = submittedFilters.region.locationName;
      out.push({ key: "region", label: "Region", display });
    }


    // proximity (only if differs from defaults)
    if (
      typeof submittedFilters?.proximity === "number" &&
      submittedFilters?.proximity !== defaults.proximity
    ) {
      out.push({
        key: "proximity",
        label: "Proximity",
        display: `${submittedFilters?.proximity} km`,
      });
    }
    // area
    if (
      Array.isArray(submittedFilters?.area) &&
      (submittedFilters.area[0] !== defaults.area[0] ||
        submittedFilters.area[1] !== defaults.area[1])
    ) {
      out.push({
        key: "area",
        label: "Area",
        display: `${submittedFilters.area[0]} - ${submittedFilters.area[1]}`,
      });
    }

    // price
    if (
      Array.isArray(submittedFilters?.price) &&
      (submittedFilters.price[0] !== defaults.price[0] ||
        submittedFilters.price[1] !== defaults.price[1])
    ) {
      out.push({
        key: "price",
        label: "Price",
        display: `${submittedFilters.price[0]}K - ${submittedFilters.price[1]}K`,
      });
    }

    // additional: create a separate pill for each selected item
    if (
      submittedFilters?.additional &&
      typeof submittedFilters.additional === "object"
    ) {
      Object.entries(submittedFilters.additional).forEach(
        ([sectionKey, values]) => {
          if (!values || !Array.isArray(values) || values.length === 0) return;
          values.forEach((val) => {
            // key format: additional:sectionKey:itemValue
            out.push({
              key: `additional:${sectionKey}:${val}`,
              label: sectionKey.replace(/([A-Z])/g, " $1"),
              display: String(val),
            });
          });
        }
      );
    }

    return out;
  }, [submittedFilters, defaults, stateMap, regionMap]);

  if (!pills.length) return null;

  return (
    <div className="mb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-md">
      {/* Pills container */}
      <div
        className="
      flex w-full sm:w-auto flex-wrap sm:flex-wrap gap-2 overflow-y-auto sm:overflow-visible py-1 sm:py-0 px-2 sm:px-0 bg-slate-50 sm:bg-transparent rounded-md [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        role="list"
        aria-label="Active filters"
      >
        {pills.map((p) => (
          <div
            key={p.key}
            role="listitem"
            className="flex items-center gap-2 flex-shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-800 shadow-sm max-w-[48%] sm:max-w-xs"
            title={`${p.label}: ${p.display}`}
          >
            <div className="font-medium text-xs hidden sm:inline-block">
              {p.label}:
            </div>

            <div className="truncate text-xs max-w-[8rem] sm:max-w-xs">
              {p.display}
            </div>

            <button
              onClick={() => onRemove(p.key)}
              aria-label={`Remove ${p.label}`}
              className="ml-1 inline-flex items-center justify-center rounded-full p-1 hover:bg-slate-200"
              title="Remove"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          id="all-clear"
          variant="ordinary"
          onClick={onClearAll}
          className="h-8 rounded-full px-2 sm:px-3 text-xs"
          aria-label="Clear all filters"
          title="Clear all filters"
        >
          <span className="flex items-center gap-2">
            <X size={14} />
            <span>Clear all</span>
          </span>
        </Button>
      </div>
    </div>
  );
};

export default ActiveFilterPills;
