import React from "react";
import { Loader2, Ban, CircleCheck } from "lucide-react";
import PartiallyIcon from "@/assets/icons/PartiallyIcon";
import type { WarehouseData } from "@/@types/WarehouseType";

type LoadingSections = Partial<{
  verification: boolean;
  infrastructure: boolean;
  amenities: boolean;
  logistics: boolean;
  preferences: boolean;
  additionalNotes: boolean;
}>;

interface DetailBoxesProps {
  masterDetailsInfo?: WarehouseData | null;
  loading?: boolean;
  loadingSections?: LoadingSections;
}

/** Small wrapper to show title, spinner or content for a card/section */
const SectionContainer: React.FC<{
  title: string;
  isLoading: boolean;
  children: React.ReactNode;
}> = ({ title, isLoading, children }) => {
  return (
    <div className="px-4 pb-6 md:px-6 bg-gray-100">
      <div className="w-full bg-white border border-gray-100 rounded-lg shadow-sm p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">{title}</h3>
        </div>

        <div className="mt-4">
          {isLoading ? (
            <div className="w-full flex justify-center items-center py-6">
              <Loader2 className="w-6 h-6 animate-spin" aria-hidden />
              <span className="sr-only">Loading...</span>
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
};

const DetailBoxes: React.FC<DetailBoxesProps> = ({
  masterDetailsInfo,
  loading = false,
  loadingSections = {},
}) => {
  // safe fallback so we can use the same property names as before
  const coreInfo = masterDetailsInfo ?? ({} as WarehouseData);

  const renderStatus = (status?: string | null) => {
    const normalizedStatus = status?.toString().trim().toUpperCase();

    switch (normalizedStatus) {
      case "NO":
        return (
          <div className="flex items-center gap-1">
            <span className="text-xs">No</span>
            <Ban className="w-4 h-4 text-red-500" />
          </div>
        );

      case "YES":
        return (
          <div className="flex items-center gap-1">
            <span className="text-xs">Yes</span>
            <CircleCheck className="w-4 h-4 text-green-500" />
          </div>
        );

      default:
        return (
          <div className="flex items-center gap-1">
            <span className="text-xs">Partially</span>
            <PartiallyIcon />
          </div>
        );
    }
  };

  const isLoading = (sectionKey: keyof LoadingSections) => {
    if (typeof loadingSections[sectionKey] === "boolean") {
      return loadingSections[sectionKey];
    }
    return loading;
  };

  return (
    <>
      {/*---- Infrastructure ----*/}
      <SectionContainer
        title="Infrastructure"
        isLoading={isLoading("infrastructure")}
      >
        <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
          {/* Power Supply */}
          <div className="col-span-1">
            <dt className="text-xs text-gray-500">Power Supply</dt>
            <dd className="mt-1 text-xs font-medium text-slate-900 break-words">
              {coreInfo?.detailsInfo?.powerSupply === true
                ? "YES"
                : coreInfo?.detailsInfo?.powerSupply === false
                  ? "NO"
                  : "--"}
            </dd>
          </div>

          {/* Flooring Type */}
          <div className="col-span-1">
            <dt className="text-xs text-gray-500">Flooring Type</dt>
            <dd className="mt-1 text-xs font-medium text-slate-900 break-words">
              {coreInfo?.detailsInfo?.flooringType || ""}
            </dd>
          </div>

          {/* Power Features */}
          {coreInfo?.detailsInfo?.powerFeatures?.map((features) => {
            return (
              <div className="col-span-1">
                <dt className="text-xs text-gray-500">
                  {features?.powerFeatureName}
                </dt>
                <dd className="mt-1 text-xs font-medium text-slate-900 break-words">
                  {renderStatus(features?.powerFeatureValue)}
                </dd>
              </div>
            );
          })}
        </dl>
      </SectionContainer>

      {/*---- Amenities & Safety ----*/}
      <SectionContainer
        title="Amenities & Safety"
        isLoading={isLoading("amenities")}
      >
        <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
          {coreInfo?.amenitiesInfo?.map((amenity) => {
            return (
              <div className="col-span-1">
                <dt className="text-xs text-gray-500">
                  {amenity?.amenityName}
                </dt>
                <dd className="mt-1 text-xs font-medium text-slate-900 break-words">
                  {renderStatus(amenity?.amenityValue)}
                </dd>
              </div>
            );
          })}
        </dl>
      </SectionContainer>

      {/*---- Logistics & Connectivity ----*/}
      <SectionContainer
        title="Logistics & Connectivity"
        isLoading={isLoading("logistics")}
      >
        <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
          {coreInfo?.logisticsInfo?.map((logistics) => {
            return (
              <div className="col-span-1">
                <dt className="text-xs text-gray-500">
                  {logistics?.logisticsName}
                </dt>
                <dd className="mt-1 text-xs font-medium text-slate-900 break-words">
                  {renderStatus(logistics?.logisticsValue)}
                </dd>
              </div>
            );
          })}
        </dl>
      </SectionContainer>

      {/*---- Additional Notes ----*/}
      <SectionContainer
        title="Additional Notes"
        isLoading={isLoading("additionalNotes")}
      >
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4">
          <div className="col-span-1">
            <dd className="mt-1 text-xs font-medium text-simple-text break-words">
              {/* {coreInfo.additionalNotes ?? "No additional notes available."} */}{" "}
              No additional notes available.
            </dd>
          </div>
        </dl>
      </SectionContainer>
    </>
  );
};

export default DetailBoxes;
