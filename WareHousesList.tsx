import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Loader2 } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import WarehouseCard from "./listcomponents/WarehouseCard";
import warehouseService from "@/services/WarehousesServices";
import type { CardWarehouseData } from "@/@types/WarehouseType";
import SortIcon from "@/assets/icons/SortIcon";

const TAKE = 10;

const WareHousesList: React.FC = () => {
  const navigate = useNavigate();

  // UI states
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState(""); // "" means all
  const [sort, setSort] = useState("DATE");
  const [filterOpen, setFilterOpen] = useState(false);

  // data + loading
  const [warehouses, setWarehouses] = useState<CardWarehouseData[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [, setTotalCount] = useState<number | null>(null);

  // refs for stable values used by the observer / fetch logic
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const inFlightRef = useRef(false);
  const ignoreObserverRef = useRef(false);
  const skipRef = useRef(0);

  // Keep "applied" filter values in refs so infinite-scroll uses the currently-applied filters
  const appliedSearchRef = useRef("");
  const appliedStatusRef = useRef("");
  const appliedSortRef = useRef("DATE");

  // Sync refs when state changes only when those states become "applied" (via 'View' or sort selection).
  // (We won't update these refs on each keystroke - only when user hits View/Enter or changes sort.)

  // Update card status locally (optimistic UI)
  const UpdateCardStatus = useCallback((id: number, newStatus: string) => {
    setWarehouses((prev) =>
      prev.map((w) =>
        w.warehouseMasterId === id ? { ...w, warehouseStatus: newStatus } : w
      )
    );
  }, []);

  // Unified page fetcher
  const fetchPage = useCallback(
    async (
      requestedSkip: number,
      take = TAKE,
      options?: {
        search?: string;
        status?: string;
        sort?: string;
        reset?: boolean;
      }
    ) => {
      // prevent duplicate fetches
      if (inFlightRef.current) return;
      // if not a forced reset and no more data, bail
      if (!options?.reset && !hasMore) return;

      inFlightRef.current = true;
      setLoading(true);

      const searchToSend = options?.search ?? appliedSearchRef.current;
      const statusToSend = options?.status ?? appliedStatusRef.current;
      const sortToSend = options?.sort ?? appliedSortRef.current;

      try {
        const res = await warehouseService.GetWarehouseCardData(
          requestedSkip,
          take,
          searchToSend,
          statusToSend,
          sortToSend
        );

        const items: CardWarehouseData[] = res?.data?.data ?? [];
        const returnedTotal =
          typeof res?.data?.totalCount === "number"
            ? res.data.totalCount
            : null;

        setWarehouses((prev) =>
          requestedSkip === 0 ? items : [...prev, ...items]
        );

        if (typeof returnedTotal === "number") {
          setTotalCount(returnedTotal);
          setHasMore(requestedSkip + items.length < returnedTotal);
        } else {
          // fallback heuristic
          setHasMore(items.length === take);
        }

        // advance skipRef by number of items returned
        skipRef.current = requestedSkip + items.length;
      } catch (error) {
        console.error("Failed to load warehouse cards:", error);
        setHasMore(false);
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [hasMore]
  );

  // Initial load (first page) - applies defaults
  useEffect(() => {
    appliedSearchRef.current = "";
    appliedStatusRef.current = "";
    appliedSortRef.current = "DATE";
    skipRef.current = 0;
    setWarehouses([]);
    setHasMore(true);
    setTotalCount(null);
    fetchPage(0, TAKE, { search: "", status: "", sort: "DATE", reset: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle "View" button or Enter key: apply current UI filters and fetch fresh first page
  const applyFiltersAndFetch = useCallback(() => {
    const trimmed = searchTerm.trim();
    appliedSearchRef.current = trimmed;
    appliedStatusRef.current = status;
    appliedSortRef.current = sort;

    // reset list and skip
    setWarehouses([]);
    skipRef.current = 0;
    setHasMore(true);
    setTotalCount(null);

    // ignore the very next observer event (will come from resetting DOM)
    ignoreObserverRef.current = true;

    fetchPage(0, TAKE, { search: trimmed, status, sort, reset: true });
  }, [searchTerm, status, sort, fetchPage]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") applyFiltersAndFetch();
  };

  // When user changes sort from the sort dropdown: apply it immediately and fetch fresh results
  const handleFilterSelect = (value: string) => {
    setSort(value);
    // Immediately apply the sort for infinite-scroll/fetch
    appliedSortRef.current = value;

    // reset list and fetch
    setWarehouses([]);
    skipRef.current = 0;
    setHasMore(true);
    setTotalCount(null);

    ignoreObserverRef.current = true;
    fetchPage(0, TAKE, {
      search: appliedSearchRef.current,
      status: appliedStatusRef.current,
      sort: value,
      reset: true,
    });
  };

  // IntersectionObserver for infinite-scroll sentinel
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (!first.isIntersecting) return;

        // drop the first event right after we reset the list (to avoid double-fetch)
        if (ignoreObserverRef.current) {
          ignoreObserverRef.current = false;
          return;
        }

        if (inFlightRef.current) return;
        if (!hasMore) return;

        const nextSkip = skipRef.current;
        fetchPage(nextSkip, TAKE);
      },
      { root: null, rootMargin: "200px", threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchPage, hasMore]);

  const addWarehouseHandler = () => navigate("/addwarehouse");

  return (
    <div className="flex flex-col mb-6 gap-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="text-center md:text-left">
          <h1 className="text-lg font-semibold text-main-head">
            My Warehouses
          </h1>
          <p className="text-xs text-simple-text mt-1">
            View, manage, and update your listed warehouses.
          </p>
        </div>
        <div className="flex justify-center md:justify-end">
          <Button
            id="create-new-warehouse"
            onClick={addWarehouseHandler}
            variant="ordinary"
          >
            Create New Warehouse
          </Button>
        </div>
      </div>

      {/* Search / Status / View */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 rounded-lg border border-gray-200 p-2">
        <div className="relative flex-1 bg-white">
          <Input
            id="warehouse-search"
            type="text"
            placeholder="Search warehouses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleInputKeyDown}
            className="pl-10"
            aria-label="Search warehouses"
          />
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>

        <Select
          value={status || "all"}
          onValueChange={(v) => setStatus(v === "all" ? "" : v)}
        >
          <SelectTrigger
            id="warehouse-status"
            className="w-full md:w-48 bg-white"
          >
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="1">Available</SelectItem>
            <SelectItem value="2">Partially Available</SelectItem>
            <SelectItem value="0">Unavailable</SelectItem>
          </SelectContent>
        </Select>

        <Button
          id="search-view"
          variant="ordinary"
          onClick={applyFiltersAndFetch}
        >
          View
        </Button>
      </div>

      {/* Sort + Cards */}
      <div className="relative bg-slate-100 p-4 rounded-lg">
        <div className="absolute top-4 right-4 z-20" aria-hidden>
          <div className="relative bg-blue-200 p-1 rounded-lg">
            <span
              id="sort-icon"
              onClick={() => setFilterOpen((s) => !s)}
              className="cursor-pointer p-1 rounded flex items-center justify-center"
              aria-label="Open sort options"
            >
              <SortIcon />
            </span>

            {filterOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-xl shadow-lg z-10">
                {[
                  { label: "Recently Added", value: "DATE" },
                  { label: "Size", value: "SIZE" },
                  { label: "Name", value: "NAME" },
                ]?.map(({ label, value }) => (
                  <button
                    id={`filter-dropdown-${value}`}
                    key={value}
                    onClick={() => {
                      setFilterOpen(false);
                      handleFilterSelect(value);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-gray-100 text-sm ${
                      sort === value ? "bg-gray-100 font-medium" : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 px-2 sm:px-4 lg:pl-4 lg:pr-0 mt-12 justify-start">
          {/* Skeletons when first loading */}
          {loading && warehouses.length === 0
            ? Array.from({ length: 4 }).map((_, idx) => (
                <Card
                  key={idx}
                  className="w-full sm:w-[45%] lg:w-[23%] flex flex-col shadow-xl rounded-xl border border-gray-200 overflow-hidden animate-pulse"
                >
                  <div className="h-40 md:h-48 lg:h-52 bg-gray-200 rounded-t-xl" />
                  <CardContent className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-1/4" />
                    <div className="flex gap-1 mt-2">
                      <div className="h-5 w-10 bg-gray-200 rounded-full" />
                      <div className="h-5 w-12 bg-gray-200 rounded-full" />
                    </div>
                  </CardContent>
                  <CardFooter className="flex gap-2 p-4 pt-0">
                    <div className="h-8 w-20 bg-gray-200 rounded" />
                    <div className="h-8 w-20 bg-gray-200 rounded" />
                  </CardFooter>
                </Card>
              ))
            : warehouses.length > 0
            ? warehouses.map((item) => (
                <WarehouseCard
                  key={item.warehouseMasterId}
                  datas={item}
                  updateCardStatus={UpdateCardStatus}
                />
              ))
            : !loading &&
              warehouses.length === 0 && (
                <div className="w-full flex items-center justify-center min-h-[60vh] text-center text-simple-text text-sm font-medium bg-gray-50 rounded-xl p-2 md:p-0">
                  <p>
                    There are no warehouses created under your account.
                    <br />
                    Please add a warehouse to get started.
                  </p>
                </div>
              )}

          {/* sentinel for infinite scroll */}
          <div ref={sentinelRef} className="w-full h-2" />

          {/* loader while fetching more pages */}
          {loading && warehouses.length > 0 && (
            <div className="w-full flex justify-center items-center py-6">
              <Loader2 className="w-6 h-6 animate-spin" aria-hidden />
              <span className="sr-only">Loading...</span>
            </div>
          )}

          {/* end message */}
          {!hasMore && !loading && warehouses.length > 0 && (
            <div className="w-full text-center text-xs text-simple-text py-4">
              You've reached the end of the list.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WareHousesList;
