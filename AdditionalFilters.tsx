// pages/searchwarehouses/searchcompo/AdditionalFilters.tsx
import { X } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";

type TypeItem = { id: string; label: string };
type Section = { id: string; title: string; items: TypeItem[] };

const SECTIONS: Section[] = [
  {
    id: "warehouse",
    title: "Warehouse Certifications",
    items: [
      { id: "Compliance", label: "Compliance Certification" },
      { id: "Sustainability", label: "Sustainability Certification" },
    ],
  },
  {
    id: "commodity",
    title: "Commodity Type",
    items: [
      { id: "generalGoods", label: "General Goods" },
      { id: "perishables", label: "Perishables" },
      { id: "hazardous", label: "Hazardous Materials" },
      { id: "others", label: "Others" },
    ],
  },
  {
    id: "flooring",
    title: "Flooring",
    items: [
      { id: "concrete", label: "Concrete" },
      { id: "epoxy", label: "Epoxy" },
    ],
  },
  {
    id: "connectivity",
    title: "Connectivity",
    items: [
      { id: "highway", label: "Highway Access" },
      { id: "railway", label: "Railway Proximity" },
      { id: "port", label: "Port Access" },
      { id: "airport", label: "Airport Proximity" },
    ],
  },
  {
    id: "amenities",
    title: "Amenities & Safety",
    items: [
      { id: "power", label: "Power Supply" },
      { id: "fire", label: "Fire Safety" },
      { id: "security", label: "Security" },
      { id: "drainage", label: "Drainage" },
      { id: "water", label: "Water Supply" },
      { id: "waste", label: "Waste Disposal" },
    ],
  },
   {
    id: "powersupply",
    title: "Power Supply",
    items: [
      { id: "cctv", label: "CCTV" },
      { id: "temperatureControl", label: "Temperature Control" },
      { id: "refrigeration", label: "Refrigeration" },
      { id: "backupPower", label: "Backup Power" }
    ],
  },
  {
    id: "logistics",
    title: "Logistics",
    items: [
      { id: "parking", label: "Parking" },
      { id: "racking", label: "Racking" },
    ],
  },
];

type Selections = Record<string, string[]>;

type Props = {
  /**
   * optional initial selections, shape: { sectionId: [itemIds...] }
   * e.g. { warehouse: ['general'], amenities: ['power','security'] }
   */
  initial?: Selections;
  /**
   * called when selections change. receives the full selections object
   */
  onChange?: (selections: Selections) => void;
  className?: string;
};

const pillActive = "bg-cyan-800 text-white shadow";
const pillInactive = "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50";

const AdditionalFilters: React.FC<Props> = ({ initial = {}, onChange, className = "" }) => {
  // state: map of sectionId -> selected item ids
  const [selected, setSelected] = useState<Selections>(() => {
    const base: Selections = {};
    SECTIONS.forEach((s) => {
      base[s.id] = Array.isArray(initial[s.id]) ? [...initial[s.id]] : [];
    });
    return { ...base };
  });

  // ref to indicate we're applying an incoming initial prop sync
  const syncingRef = useRef(false);

  // Sync: when parent sends a new initial, update local selected state without calling onChange
  useEffect(() => {
    syncingRef.current = true;

    setSelected((prev) => {
      const next: Selections = {};
      SECTIONS.forEach((s) => {
        if (Array.isArray(initial[s.id])) {
          next[s.id] = [...initial[s.id]];
        } else {
          next[s.id] = Array.isArray(prev[s.id]) ? [...prev[s.id]] : [];
        }
      });
      return next;
    });

    // Clear syncing flag on next tick (after state has been scheduled)
    const id = setTimeout(() => {
      syncingRef.current = false;
    }, 0);

    return () => clearTimeout(id);
  }, [initial]);

  // notify parent when selected changes — but skip when we're syncing
  useEffect(() => {
    if (syncingRef.current) return;
    onChange?.(selected);
  }, [selected, onChange]);

  // toggle an item inside a section
  const toggleItem = useCallback((sectionId: string, itemId: string) => {
    setSelected((prev) => {
      const prevList = prev[sectionId] ?? [];
      const nextList = prevList.includes(itemId) ? prevList.filter((i) => i !== itemId) : [...prevList, itemId];
      return { ...prev, [sectionId]: nextList };
    });
  }, []);

  // remove via X icon (stopPropagation handled in markup)
  const removeItem = useCallback((sectionId: string, itemId: string) => {
    setSelected((prev) => {
      const prevList = prev[sectionId] ?? [];
      const nextList = prevList.filter((i) => i !== itemId);
      return { ...prev, [sectionId]: nextList };
    });
  }, []);

  // keyboard handler
  const handleKeyDown = (e: React.KeyboardEvent, sectionId: string, itemId: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleItem(sectionId, itemId);
    }
  };

  return (
    <div className={`space-y-2 bg-gray-100 p-2 rounded-md ${className}`}>
      {SECTIONS.map((section) => (
        <div key={section.id} className="space-y-3">
          <h3 className="text-xs font-medium">{section.title}</h3>
          <div className="flex flex-wrap gap-2">
            {section.items.map((it) => {
              const active = (selected[section.id] ?? []).includes(it.id);
              return (
                <button
                  id="filters-accordion"
                  key={it.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleItem(section.id, it.id)}
                  onKeyDown={(e) => handleKeyDown(e, section.id, it.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs transition-all cursor-pointer ${
                    active ? pillActive : pillInactive
                  }`}
                >
                  <span className="truncate">{it.label}</span>

                  {active && (
                    <span
                      role="button"
                      tabIndex={0}
                      title={`Remove ${it.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeItem(section.id, it.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          removeItem(section.id, it.id);
                        }
                      }}
                      className="flex items-center justify-center rounded-full bg-opacity-10 text-white hover:bg-opacity-20"
                      aria-hidden
                    >
                      <X size={14} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdditionalFilters;
