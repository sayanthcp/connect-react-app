import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { MapPin, Heart, IndianRupee, Ruler, Eye, Star } from "lucide-react";
import { Button } from "../ui/button";

type LayoutOption = "one" | "two" | "three" | "four";

type Props = {
  name?: string;
  location?: string;
  area?: number | string;
  standaredArea?: number | string;
  price?: number | string;
  standardPrice?: number | string;
  isFavourite?: boolean;
  commodities?: string[];
  defaultImage?: string;
  userUom?: string;
  userPeriodicity?: string;
  onPrimaryAction?: () => void;
  onToggleFavourite?: () => void;
  layout?: LayoutOption;
  rating?: number;
  reviewCount?: number;
};

// ------------------------------
// Formatting Helpers
// ------------------------------
const formatNumber = (val: any) =>
  typeof val === "number" ? val?.toLocaleString() : val || "—";

export default function CardData({
  name = "Warehouse",
  location = "Location",
  area,
  standaredArea,
  price,
  standardPrice,
  isFavourite = false,
  commodities = [],
  defaultImage,
  userUom,
  userPeriodicity,
  onPrimaryAction,
  // onToggleFavourite,
  layout = "three",
  rating = 4.2,
  reviewCount = 87,
}: Props) {
  const getImageUrl = (img?: string) => {
    if (!img) return "/src/assets/No-image.jpg";
    return `${import.meta.env.VITE_PREVIEW_URL_ADMIN}/${img}`;
  };

  const commodityText = commodities?.length > 0 ? commodities?.join(", ") : "";
  // ------------------------------
  // Availability Logic
  // ------------------------------
  const rawStatus = "1";
  const status = String(rawStatus);
  let statusLabel = "Unavailable";
  let statusBgClass = "bg-red-400";

  if (status === "1") {
    statusLabel = "Available";
    statusBgClass = "bg-[#f0fdf4] text-green-800";
  } else if (status === "2") {
    statusLabel = "Partially Available";
    statusBgClass = "bg-orange-300";
  }

  // ------------------------------
  // Shared Card Styles
  // ------------------------------
  const baseCardClasses =
    "flex flex-col rounded-xl bg-white shadow-sm overflow-hidden transition hover:-translate-y-0.5";

  // ===================================================================
  //  LAYOUT - COMPACT HORIZONTAL (layout “one”)
  // ===================================================================
  if (layout === "one") {
    return (
      <Card
        className={`${baseCardClasses} w-full flex-row border-none shadow-md`}
      >
        <div className="w-1/3 min-h-[160px] relative bg-gray-100 overflow-hidden rounded-l-lg">
          <div
            className={`absolute top-3 left-3 text-xs px-2 py-0.5 rounded-sm z-10 ${statusBgClass}`}
          >
            {statusLabel}
          </div>

          <div className="relative w-full h-60 bg-gray-50 overflow-hidden">
            <img
              src={getImageUrl(defaultImage)}
              alt={name}
              className="w-full h-full object-cover"
            />
          </div>

          <button
            aria-label={isFavourite ? "Remove favourite" : "Add to favourite"}
            // onClick={onToggleFavourite}
            className="absolute top-3 right-3 p-1 rounded-full bg-white shadow-sm z-10"
          >
            <Heart
              className={`w-4 h-4 ${
                isFavourite ? "text-red-500 fill-red-500" : "text-gray-400"
              }`}
            />
          </button>
        </div>

        {/* RIGHT CONTENT */}
        <div className="w-2/3 flex flex-col justify-between p-4">
          <div>
            {/* Name + Rating */}
            <div className="flex flex-col gap-1 mb-2">
              <div className="text-sm font-bold truncate" title={name}>
                {name}
              </div>

              <div className="flex items-center gap-1 text-xs">
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star className="w-3 h-3 fill-yellow-500" />
                  <span className="font-bold">{rating.toFixed(1)}</span>
                </div>
                <span className="text-gray-500">| {reviewCount} ratings</span>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-center gap-2 text-xs text-gray-700 mb-3">
              <MapPin className="w-3 h-3 text-blue-500" />
              <span className="truncate">{location}</span>
            </div>

            {/* Area */}
            <div className="flex items-center gap-2 text-gray-700 mb-2">
              <Ruler className="w-3 h-3 text-green-600 opacity-70" />
              <div className="flex flex-col text-xs">
                <span className="font-medium">Area</span>
                <span className="text-dark-blue">
                  {formatNumber(area)}{" "}
                  {userUom === "m2"
                    ? "m\u00B2"
                    : userUom === "yd2"
                    ? "yd\u00B2"
                    : userUom === "sqft"
                    ? "sq.ft"
                    : userUom || "sq.ft"}{" "}
                  <span className="text-gray-500 italic">
                    {formatNumber(standaredArea)} sq.m
                  </span>
                </span>
              </div>
            </div>

            {/* Rent */}
            <div className="flex items-center gap-2 text-gray-700">
              <IndianRupee className="w-3 h-3 text-green-600 opacity-70" />
              <div className="flex flex-col text-xs">
                <span className="font-medium">Rent</span>
                <span className="text-green-600">
                  ₹{formatNumber(price)} /
                  {userUom === "m2"
                    ? "m\u00B2"
                    : userUom === "yd2"
                    ? "yd\u00B2"
                    : userUom === "sqft"
                    ? "sq.ft"
                    : userUom || "sq.ft"}
                  /{" "}
                  {userPeriodicity === "monthly"
                    ? "month"
                    : userPeriodicity === "annual"
                    ? "year"
                    : userPeriodicity === "daily"
                    ? "day"
                    : userPeriodicity === "weekly"
                    ? "week"
                    : "month"}{" "}
                  <span className="text-gray-500 italic">
                    ₹{formatNumber(standardPrice)} /sq.m/month
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center pt-3 mt-3">
            {commodityText ? (
              <div className="flex gap-1 flex-wrap max-w-[70%]">
                {commodityText.split(",").map((c) => (
                  <span
                    key={c}
                    className="text-[10px] px-2 py-0.5 bg-slate-100 rounded-full"
                  >
                    {c.trim()}
                  </span>
                ))}
              </div>
            ) : (
              <div />
            )}

            <Button
              variant="ordinary"
              onClick={onPrimaryAction}
              className="text-xs h-8 flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              View Details
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // ===================================================================
  //  LAYOUT - VERTICAL CARDS (layout: two/three/four)
  // ===================================================================
  return (
    <Card className={`${baseCardClasses} border-none shadow-lg`}>
      <div className="relative w-full h-36 bg-gray-50 overflow-hidden">
        <div
          className={`absolute top-3 left-3 text-xs px-2 py-0.5 rounded-sm z-10 ${statusBgClass}`}
        >
          {statusLabel}
        </div>

        <div className="relative w-full h-40 bg-gray-50 overflow-hidden">
          <img
            src={getImageUrl(defaultImage)}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>

        <button
          aria-label={isFavourite ? "Remove favourite" : "Add to favourite"}
          // onClick={onToggleFavourite}
          className="absolute top-3 right-3 p-1 rounded-full bg-white shadow-md z-10"
        >
          <Heart
            className={`w-4 h-4 ${
              isFavourite ? "text-red-500 fill-red-500" : "text-gray-400"
            }`}
          />
        </button>
      </div>

      <CardContent className="p-2 flex flex-col gap-2">
        {/* Title */}
        <div className="text-sm font-bold truncate" title={name}>
          {name}
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1 text-xs">
          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
          <span className="font-bold">{rating.toFixed(1)}</span>
          <span className="text-gray-500">| {reviewCount} ratings</span>
        </div>

        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-gray-700">
          <MapPin className="w-3 h-3 text-blue-500" />
          <span className="truncate">{location}</span>
        </div>

        {/* Area */}
        <div className="flex items-center gap-1 text-gray-700">
          <Ruler className="w-3 h-3 text-green-600 opacity-70" />
          <div className="flex flex-col text-xs">
            <span className="font-medium">Area</span>
            <span className="text-dark-blue">
              {formatNumber(area)}{" "}
              {userUom === "m2"
                ? "m\u00B2"
                : userUom === "yd2"
                ? "yd\u00B2"
                : userUom === "sqft"
                ? "sq.ft"
                : userUom || "sq.ft"}{" "}
              <span className="text-gray-500 italic">
                {formatNumber(standaredArea)} sq.m
              </span>
            </span>
          </div>
        </div>

        {/* Rent */}
        <div className="flex items-center gap-1 text-gray-700 max-h-[30px]">
          <IndianRupee className="w-3 h-3 text-green-600 opacity-70" />
          <div className="flex flex-col text-xs">
            <span className="font-medium">Rent</span>
            <span className="text-green-600">
              ₹{formatNumber(price)} /
              {userUom === "m2"
                ? "m\u00B2"
                : userUom === "yd2"
                ? "yd\u00B2"
                : userUom === "sqft"
                ? "sq.ft"
                : userUom || "sq.ft"}
              /
              {userPeriodicity === "monthly"
                ? "month"
                : userPeriodicity === "annual"
                ? "year"
                : userPeriodicity === "daily"
                ? "day"
                : userPeriodicity === "weekly"
                ? "week"
                : "month"}{" "}
              <span className="text-gray-500 italic">
                ₹{formatNumber(standardPrice)} /sq.m/month
              </span>
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-2 pt-0">
        <Button variant="ordinary" className="w-full" onClick={onPrimaryAction}>
          <Eye className="w-4 h-4 mr-1" />
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}
