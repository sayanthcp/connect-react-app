import type { Filters } from "@/@types/WarehouseType";
import Asterisk from "@/assets/icons/Asterisk";
import SearchableSelect from "@/components/searchselect/SearchableSelect";
import SearchableSelectAsync from "@/components/searchselect/SearchableSelectAsync";
import { Slider } from "@/components/ui/slider";
import searchService from "@/services/searchKhiladi";
import { useEffect, useState } from "react";

type Props = {
  filters: Filters;
  onChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
};

const PrimaryFilters = ({ filters, onChange }: Props) => {
  const [state, setState] = useState<any>([]);

  useEffect(() => {
    searchService.GetAllStates()
      .then((response) => {
        setState(response?.data?.data);
      })
      .catch((error) => {
        return error;
      })
  }, []);
  // REGION API USING YOUR SERVICE
  async function fetchRegions(query: string, params: any) {
    const res = await searchService.GetRegionBySearch(params, query);

    return res?.data?.data?.map((item: any) => ({
      label: (
        <div className="flex flex-col">
          <span className="font-semibold text-sm">{item?.locationName}</span>
          <span className="text-xs text-gray-500 -mt-1">{item?.regionName}</span>
        </div>
      ),
      value: item?.locationId.toString(),
      raw: item,

    }));
  }

  const stateOptions = state?.map((s: any) => ({
    label: s?.stateName,
    value: s?.stateId.toString(),
    raw: s
  }));

  return (
    <div>
      <p className="text-xs font-medium text-main-head3">PRIMARY FILTERS</p>

      <div className="space-y-4">
        {/* Row 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* State */}
          <div>
            <label
              htmlFor="state"
              className="text-xs font-medium text-main-head2"
            >
              State <Asterisk />
            </label>
            <SearchableSelect
              id="state"
              options={stateOptions}
              value={filters?.stateName ?? null}
              placeholder="Select state"
              onChange={(val, raw) => {
                onChange("stateId", val);
                onChange("stateName", raw?.stateName);   // <-- store name
              }}
              className="w-full"
            />
          </div>

          {/* Region normal select */}
          <div>
            <label className="text-xs font-medium">Region <Asterisk /></label>
            <SearchableSelectAsync
              disabled={!filters?.stateId}
              value={filters?.region?.locationName ?? null}
              placeholder="Search region"
              extraParams={{
                stateId: filters?.stateId,
                locationName: filters?.region?.locationName
              }}
              fetchOptions={fetchRegions}
              onChange={(_, raw) => {
                onChange("region", {
                  regionName: raw?.regionName,
                  locationName: raw?.locationName,
                  latitude: raw?.latitude,
                  longitude: raw?.longitude,
                  locationId: raw?.locationId,
                });
              }}
            />
          </div>

          {/* Proximity */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="w-full max-w-full space-y-4 mt-2">
              <label className="block text-xs font-medium text-main-head2">
                Proximity (km)
              </label>

              <div className="px-2">
                <Slider
                  id="slider1"
                  min={0}
                  max={50}
                  step={5}
                  value={[filters?.proximity]}          // single value wrapped in []
                  onValueChange={(val) => onChange("proximity", val[0])}
                  className="cursor-pointer"
                />
              </div>

              <div className="flex justify-between text-xs">
                <span>{filters?.proximity} km</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
          {/* Area */}
          <div>
            <div className="w-full max-w-full space-y-4 mt-2">
              <label className="block text-xs font-medium text-main-head2">
                Area Required (sq.m)
              </label>
              <div className="px-2">
                <Slider
                  id="slider2"
                  value={filters?.area}
                  min={0}
                  max={100000}
                  step={10}
                  onValueChange={(values) =>
                    onChange("area", [values[0], values[1]])
                  }
                  className="w-full cursor-pointer"
                />
              </div>

              <div className="flex justify-between text-xs">
                <span>{filters?.area[0]} sq.m</span>
                <span>{filters?.area[1]} sq.m</span>
              </div>
            </div>
          </div>

          {/* Price */}
          <div>
            <div className="w-full max-w-full space-y-4 mt-2">
              <label className="block text-xs font-medium text-main-head2">
                Price Range (per sq.m per month)
              </label>

              <div className="px-2">
                <Slider
                  id="slider3"
                  value={filters?.price}
                  min={0}
                  max={1000}
                  step={10}
                  onValueChange={(values) =>
                    onChange("price", [values[0], values[1]])
                  }
                  className="w-full cursor-pointer"
                />
              </div>

              <div className="flex justify-between text-xs">
                <span>₹{filters?.price[0]}K /sq.m/mo</span>
                <span>₹{filters?.price[1]}K /sq.m/mo</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrimaryFilters;