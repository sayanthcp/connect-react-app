// pages/SearchWarehouses.tsx
import React, { useCallback, useState } from "react";
import AccordionItem from "@/components/accordian/AccordoinItem";
import { ChevronDown, Search } from "lucide-react";
import PrimaryFilters from "./searchcompo/PrimaryFilters";
import AdditionalFilters from "./searchcompo/AdditionalFilters";
import { Button } from "@/components/ui/button";
import CardData from "../../components/card/CardData";
// import ActiveFilterPills from "@/pages/searchwarehouses/searchcompo/ActiveFilterPills";
import LayoutToggle, {
  type LayoutOption,
} from "@/components/ToggleView/ToggleGroupButton";
import SortIcon from "@/assets/icons/SortIcon";
import searchService from "@/services/searchKhiladi";
import type { Filters } from "@/@types/WarehouseType";
import { useDispatch } from "react-redux";
import { setMasterIDForWarehouse } from "@/redux/store/warehouseOptionsSlice";
import secureLocalStorage from "react-secure-storage";
import { useNavigate } from "react-router-dom";
import NoWarehouseMessage from "./searchcompo/NoWarehouseMessage";

const defaultFilters: Filters = {
  stateId: null,
  stateName: "",
  region: null,
  proximity: 50,
  area: [0, 50000],
  price: [0, 500],
  additional: {},
  sortBy: "relevance", // default to relevance
};

const SearchWarehouses: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [nestedOpen, setNestedOpen] = useState<number | null>(null);
  const [warehouses, setWarehouses] = useState<any>([]);
  const [filters, setFilters] = useState<Filters>(() => ({
    ...defaultFilters,
  }));
  // const [submittedFilters, setSubmittedFilters] = useState<Filters>(() => ({
  //   ...defaultFilters,
  // }));
  // sorting
  const [sort, setSort] = useState<string>(
    defaultFilters.sortBy ?? "relevance"
  );
  const [filterOpen, setFilterOpen] = useState(false);
  // incrementing key to force remount AdditionalFilters (clears its internal state)
  const [resetKey, setResetKey] = useState<number>(0);

  // Layout state: default to 3-card view
  const [layout, setLayout] = useState<LayoutOption>("three");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toggleAccordion = (index: number) =>
    setOpenIndex((prev) => (prev === index ? null : index));
  const toggleNestedAccordion = (index: number) =>
    setNestedOpen((prev) => (prev === index ? null : index));

  // Generic update helper for top-level fields
  const updateFilter = useCallback(
    <K extends keyof Filters>(key: K, value: Filters[K]) => {
      setFilters((prev: any) => ({ ...prev, [key]: value }));
    },
    []
  );

  // Handler to receive full "additional" selections object from AdditionalFilters
  const handleAdditionalChange = useCallback(
    (selections: Record<string, string[]>) => {
      setFilters((prev: any) => {
        const prevAdd: Record<string, string[]> = prev.additional ?? {};
        const keys = Array.from(
          new Set([...Object.keys(prevAdd), ...Object.keys(selections)])
        );

        // quick deep-ish equality for arrays (order matters here)
        const same = keys.every((k) => {
          const a = prevAdd[k] ?? [];
          const b = selections[k] ?? [];
          if (a.length !== b.length) return false;
          for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
          return true;
        });

        if (same) return prev; // no change
        return { ...prev, additional: { ...selections } };
      });
    },
    []
  );

  // inside your component render:
  const SORT_OPTIONS = [
    { label: "Relevance", value: "relevance" },
    { label: "Nearest Warehouses", value: "nearest" },
    { label: "Price: Low to High", value: "price_low" },
    { label: "Price: High to Low", value: "price_high" },
    { label: "Area: Small to Large", value: "area_low" },
    { label: "Area: Large to Small", value: "area_high" },
  ];

  const activeLabel =
    SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "relevance";

  // called from the dropdown buttons
  const handleFilterSelect = (value: string) => {
    // update UI state
    setSort(value);
    // keep filters.sortBy in sync immediately (helpful if other parts read filters)
    setFilters((prev: any) => ({ ...prev, sortBy: value }));

    // Immediately submit with the chosen value (pass it to avoid race with setState)
    handleSubmit(value);
  };

  // robust handleSubmit that falls back correctly
  const handleSubmit = (sortValue?: string) => {
    // prefer explicit param, then filters.sortBy, then sort state, then default
    const selectedSort =
      typeof sortValue !== "undefined"
        ? sortValue
        : filters?.sortBy ?? sort ?? "relevance";

    const payload = {
      stateId: filters.stateId,
      stateName: filters.stateName,
      region: filters.region,
      proximity: filters.proximity,
      areaMin: Array.isArray(filters.area) ? filters.area[0] : 0,
      areaMax: Array.isArray(filters.area) ? filters.area[1] : 0,
      priceMin: Array.isArray(filters.price) ? filters.price[0] : 0,
      priceMax: Array.isArray(filters.price) ? filters.price[1] : 0,
      sortBy: selectedSort, // guaranteed value
      additional: filters.additional,
    };

    searchService
      .SearchWarehouse(payload)
      .then((response) => {
        setWarehouses(response?.data?.data || []);
      })
      .catch((error) => {
        return error;
      });

    // Save snapshot for active pills
    // setSubmittedFilters(() => ({ ...filters, sortBy: selectedSort }));
  };

  const handleReset = () => {
    setFilters({ ...defaultFilters });
    // setSubmittedFilters({ ...defaultFilters });
    setSort(defaultFilters.sortBy ?? "relevance");
    // force remount AdditionalFilters to clear its internal state
    setResetKey((k) => k + 1);
  };

  // Remove a single submitted filter (called by pill ×)
  // accepted keys: "stateId", "region", "area", "price", "additional:sectionKey" or "additional:sectionKey:itemValue"
  // const handleRemoveSubmitted = (key: string) => {
  //   const parts = key.split(":"); // allows additional:section:item
  //   const main = parts[0];

  //   if (main === "stateName") {
  //     setFilters((prev: any) => ({ ...prev, stateName: null }));
  //     setSubmittedFilters((prev: any) => ({ ...prev, stateName: null }));
  //   } else if (main === "region") {
  //     setFilters((prev: any) => ({ ...prev, region: null }));
  //     setSubmittedFilters((prev: any) => ({ ...prev, region: null }));
  //   } else if (main === "proximity") {
  //     setFilters((prev: any) => ({
  //       ...prev,
  //       proximity: defaultFilters.proximity, // single number
  //     }));

  //     setSubmittedFilters((prev: any) => ({
  //       ...prev,
  //       proximity: defaultFilters.proximity, // single number
  //     }));
  //   } else if (main === "area") {
  //     setFilters((prev: any) => ({ ...prev, area: [...defaultFilters.area] }));
  //     setSubmittedFilters((prev: any) => ({
  //       ...prev,
  //       area: [...defaultFilters.area],
  //     }));
  //   } else if (main === "price") {
  //     setFilters((prev: any) => ({
  //       ...prev,
  //       price: [...defaultFilters.price],
  //     }));
  //     setSubmittedFilters((prev: any) => ({
  //       ...prev,
  //       price: [...defaultFilters.price],
  //     }));
  //   } else if (main === "additional") {
  //     // parts: ["additional", "sectionKey"] OR ["additional", "sectionKey", "itemValue"]
  //     const sectionKey = parts[1];
  //     const itemValue = parts[2];

  //     if (!sectionKey) return;

  //     if (typeof itemValue === "undefined") {
  //       // clear that whole section
  //       setFilters((prev: any) => ({
  //         ...prev,
  //         additional: { ...(prev.additional ?? {}), [sectionKey]: [] },
  //       }));
  //       setSubmittedFilters((prev: any) => ({
  //         ...prev,
  //         additional: { ...(prev.additional ?? {}), [sectionKey]: [] },
  //       }));
  //     } else {
  //       // remove the single item from that section
  //       setFilters((prev: any) => {
  //         const prevSection = Array.isArray(prev.additional?.[sectionKey])
  //           ? prev.additional[sectionKey]
  //           : [];
  //         const nextSection = prevSection.filter(
  //           (v: string) => v !== itemValue
  //         );
  //         return {
  //           ...prev,
  //           additional: {
  //             ...(prev.additional ?? {}),
  //             [sectionKey]: nextSection,
  //           },
  //         };
  //       });

  //       setSubmittedFilters((prev: any) => {
  //         const prevSection = Array.isArray(prev.additional?.[sectionKey])
  //           ? prev.additional[sectionKey]
  //           : [];
  //         const nextSection = prevSection.filter(
  //           (v: string) => v !== itemValue
  //         );
  //         return {
  //           ...prev,
  //           additional: {
  //             ...(prev.additional ?? {}),
  //             [sectionKey]: nextSection,
  //           },
  //         };
  //       });
  //     }
  //   }
  // };

  // Handle view button click
  const handleViewDetails = (warehouseMasterId: number) => {
    // store to redux
    dispatch(setMasterIDForWarehouse(warehouseMasterId));
    secureLocalStorage.setItem(
      "masterIDForWarehouse",
      String(warehouseMasterId)
    );
    navigate("/warehousesdetails");
  };

  // Build wrapper class for each card depending on selected layout.
  // These classes control how many cards per row at larger breakpoints.
  const wrapperClassForLayout = (layoutOpt: LayoutOption) => {
    switch (layoutOpt) {
      case "one":
        return "w-full";
      case "two":
        return "w-full sm:w-1/2";
      case "three":
        return "w-full sm:w-1/2 md:w-1/3";
      case "four":
        return "w-full sm:w-1/2 md:w-1/3 lg:w-1/4";
      default:
        return "w-full sm:w-1/2 md:w-1/3";
    }
  };

  return (
    <div className="min-h-screen">
      <div className="mb-2 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-main-head">
            Find Your Perfect Warehouses
          </h1>
        </div>
      </div>

      {/* Outer Accordion */}
      <div className="bg-white p-2 rounded-md">
        <AccordionItem
          id={5000000}
          icon={<Search size={20} className="text-teal-600" />}
          title="Search Filters"
          bg="bg-teal-100"
          subtitle="Click to expand and modify search"
          isOpen={openIndex === 0}
          onToggle={() => toggleAccordion(0)}
        >
          <>
            {/* Primary Filters (controlled via filters state) */}
            <PrimaryFilters filters={filters} onChange={updateFilter} />

            {/* Nested Accordion */}
            <div className="mt-4 bg-slate-200 rounded-md p-1">
              <AccordionItem
                id={6000000}
                icon={""}
                title="Advanced Filters"
                bg="bg-blue-50"
                subtitle="Expand to refine your results"
                isOpen={nestedOpen === 0}
                onToggle={() => toggleNestedAccordion(0)}
              >
                <div className="p-2 text-sm text-gray-700">
                  {/* pass initial selections and get updates via onChange */}
                  <AdditionalFilters
                    key={resetKey} // remount when resetKey changes
                    initial={filters.additional ?? {}}
                    onChange={handleAdditionalChange}
                  />
                </div>
              </AccordionItem>
            </div>

            {/* Buttons: right aligned at bottom */}
            <div className="mt-4 flex justify-end gap-2">
              <Button
                id="search-clear"
                variant="ordinary"
                onClick={handleReset}
              >
                Clear
              </Button>

              <Button
                disabled={!filters.stateId || !filters.region}
                id="search-submit"
                variant="submit"
                onClick={() => handleSubmit()}
              >
                Search
              </Button>
            </div>
          </>
        </AccordionItem>
      </div>

      {/* Active filter pills - show submitted snapshot */}
      {/* <ActiveFilterPills
        submittedFilters={submittedFilters}
        onRemove={handleRemoveSubmitted}
        onClearAll={handleReset}
        defaultFilters={defaultFilters}
      /> */}

      <div className="flex justify-end items-center gap-2 py-2">
        {/* Layout Toggle group */}
        <LayoutToggle layout={layout} setLayout={setLayout} />
        {/* Sorting */}
        <div className="relative">
          <div
            className="inline-flex items-center gap-2 border-2 border-gray-200 p-1 rounded-lg cursor-pointer select-none"
            role="button"
            tabIndex={0}
            aria-haspopup="menu"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((s) => !s)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFilterOpen((s) => !s);
              } else if (e.key === "Escape") {
                setFilterOpen(false);
              }
            }}
          >
            <span
              id="sort-icon"
              className="p-1 rounded flex items-center justify-center"
              aria-hidden
            >
              <SortIcon />
            </span>
            {/* Selected label - looks like a dropdown */}
            <span className="text-sm font-medium text-slate-800 px-2 py-1">
              {activeLabel}
            </span>
            <span className="pr-1">
              <ChevronDown
                size={16}
                className={`transition-transform ${
                  filterOpen ? "rotate-180" : "rotate-0"
                }`}
              />
            </span>
          </div>

          {/* Dropdown menu */}
          {filterOpen && (
            <div
              className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-20 overflow-hidden"
              role="menu"
              aria-label="Sort options"
            >
              {SORT_OPTIONS.map(({ label, value }) => {
                const active = sort === value;
                return (
                  <button
                    id={`filter-dropdown-${value}`}
                    key={value}
                    role="menuitem"
                    onClick={() => {
                      setFilterOpen(false);
                      handleFilterSelect(value);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex items-center justify-between ${
                      active ? "bg-gray-100 font-medium" : "bg-white"
                    }`}
                  >
                    <span>{label}</span>
                    {active ? (
                      <span className="text-xs text-teal-600">✓</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Card Section */}
      <div className="flex flex-wrap -mx-2 mt-4">
        {warehouses && warehouses.length > 0 ? (
          warehouses.map((warehouse: any) => (
            <div
              key={warehouse?.warehouseMasterId}
              className={`px-2 mb-4 ${wrapperClassForLayout(layout)}`}
            >
              <CardData
                name={warehouse?.warehouseName}
                location={warehouse?.warehouseAddress}
                area={warehouse?.userSize}
                standaredArea={warehouse?.standardSize}
                price={warehouse?.userRent}
                standardPrice={warehouse?.standardRent}
                isFavourite={warehouse?.isFavourite}
                commodities={warehouse?.commodities}
                defaultImage={warehouse?.defaultPicture}
                userUom={warehouse?.userUom}
                userPeriodicity={warehouse?.userPeriodicity}
                onPrimaryAction={() =>
                  handleViewDetails(warehouse?.warehouseMasterId)
                }
                layout={layout}
              />
            </div>
          ))
        ) : (
          <div className="w-full px-2">
            <NoWarehouseMessage />
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchWarehouses;
