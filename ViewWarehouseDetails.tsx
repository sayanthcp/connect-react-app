import React, { useState, useEffect } from "react";
import BackButton from "@/components/backbutton/BackButton";
import { Button } from "@/components/ui/button";
import {
  Pencil,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Package,
  IndianRupee,
  Hourglass,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import warehouseService from "@/services/WarehousesServices";
import type { WarehouseData } from "@/@types/WarehouseType";
import DetailBoxes from "./DetailBoxes";
import secureLocalStorage from "react-secure-storage";
import { setMasterIDForWarehouse } from "@/redux/store/warehouseOptionsSlice";
import UnAvailableStatusIcon from "@/assets/icons/UnAvailableStatusIcon";
import AvailableStatusIcon from "@/assets/icons/AvailableStatusIcon";
import { useNavigate } from "react-router-dom";
import type { RootState } from "@/redux/store";

const BASE_PREVIEW_URL = import.meta.env.VITE_PREVIEW_URL_ADMIN;

const ViewWarehouseDetails: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [serverImage, setServerImages] = useState<
    { id: string; url: string; name?: string }[]
  >([]);
  const userType = secureLocalStorage.getItem("keycloakUserType");

  const prev = () => {
    if (serverImage?.length === 0) return;
    setIndex((i) => (i - 1 + serverImage?.length) % serverImage?.length);
  };
  const next = () => {
    if (serverImage?.length === 0) return;
    setIndex((i) => (i + 1) % serverImage?.length);
  };
  const goTo = (i: number) => {
    if (i < 0 || i >= serverImage?.length) return;
    setIndex(i);
  };

  // Auto-advance (3s), paused while expanded
  useEffect(() => {
    if (isExpanded) return;
    if (serverImage?.length <= 1) return;

    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % serverImage?.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isExpanded, serverImage?.length]);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const masterID = useSelector(
    (s: RootState) => s.warehouseOptions.masteridforwarehouse
  );
  const [masterDetailsInfo, setMasterDetailsInfo] =
    useState<WarehouseData | null>(null);

  useEffect(() => {
    const id = secureLocalStorage.getItem("masterIDForWarehouse");
    if (id) dispatch(setMasterIDForWarehouse(id));
    if (!id) return;

    warehouseService.GetWarehouseMasterInfo(id).then((res) => {
      setMasterDetailsInfo(res?.data?.data || null);
    });
  }, [dispatch]);

  const rawStatus = masterDetailsInfo?.warehouseCoreInfo?.warehouseStatus;
  const statusStr =
    rawStatus !== undefined && rawStatus !== null ? String(rawStatus) : null;
  // default values
  let statusLabel = "Unavailable";
  let StatusIcon: any = UnAvailableStatusIcon;
  let statusBgClass = "bg-red-400";

  if (statusStr === "1") {
    statusLabel = "Available";
    StatusIcon = AvailableStatusIcon;
    statusBgClass = "bg-green-400";
  } else if (statusStr === "2") {
    statusLabel = "Partially Available";
    StatusIcon = Hourglass;
    statusBgClass = "bg-orange-300";
  } else if (statusStr === "0") {
    statusLabel = "Unavailable";
    StatusIcon = UnAvailableStatusIcon;
    statusBgClass = "bg-red-400";
  } else {
    statusLabel = "Unavailable";
    StatusIcon = UnAvailableStatusIcon;
    statusBgClass = "bg-red-400";
  }

  // Edit warehouse details
  const editWareHouseDetails = (warehouseMasterId: any) => {
    secureLocalStorage.setItem("warehouseMasterId", String(warehouseMasterId));
    navigate("/addwarehouse");
  };
  const generateId = () =>
    crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now();
  /* Fetch SERVER IMAGES */
  const fetchServerImages = async () => {
    try {
      const res = await warehouseService.GetWarehouseImages(masterID);
      if (
        res?.status === 200 &&
        res?.data?.data?.images &&
        Array.isArray(res?.data?.data?.images)
      ) {
        const mapped = res?.data?.data?.images?.map((i: any) => ({
          id: generateId(),
          url: `${BASE_PREVIEW_URL}/${i.imageKey}`,
          name: i.imageName,
        }));
        setServerImages(mapped);
        setIndex(0); // reset to first when new images load
      }
    } catch (error) {
      return error;
    }
  };

  useEffect(() => {
    if (masterID) fetchServerImages();
  }, [masterID]);

  const hasImages = serverImage?.length > 0;
  const currentImage = hasImages ? serverImage[index] : null;

  return (
    <div className="w-full bg-gray-100 rounded-lg shadow-sm overflow-hidden">
      {/* Top bar */}
      <div className="w-full flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <BackButton currentPage={"Back to Warehouses"} />
        </div>
        {userType === "PROVIDER" &&
          <Button
            id="edit-details-btn"
            onClick={() =>
              editWareHouseDetails(
                masterDetailsInfo?.warehouseCoreInfo?.warehouseMasterId
              )
            }
            variant="ordinary"
            className="flex items-center gap-2"
          >
            <Pencil className="w-4 h-4" />
            Edit Details
          </Button>
        }
      </div>

      {/* Sub-header */}
      <div className="px-4 pt-4 pb-2 md:px-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">
              {masterDetailsInfo?.warehouseCoreInfo?.wareHouseName || "--"}
            </h2>
            <div className="mt-2 flex items-center text-xs text-muted-foreground">
              <MapPin className="w-4 h-4 mr-2" />
              <span>
                {masterDetailsInfo?.warehouseCoreInfo?.wareHouseAddress || "--"}
                {masterDetailsInfo?.warehouseCoreInfo?.district || "--"}
                {masterDetailsInfo?.warehouseCoreInfo?.state || "--"}
                {masterDetailsInfo?.warehouseCoreInfo?.pincode || "--"}
              </span>
            </div>
          </div>

          <div
            className={`flex items-center justify-center gap-1 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-md ${statusBgClass}`}
          >
            <StatusIcon className="w-4 h-4" />
            <span>{statusLabel}</span>
          </div>
        </div>
      </div>

      {/* Main content: Carousel + Core Informations */}
      <div className="px-4 pb-6 md:px-6">
        <div className="w-full grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Carousel */}
          <div className="md:col-span-3">
            <div className="bg-gray-50 rounded-lg overflow-hidden border border-gray-100">
              <div className="relative w-full h-64 md:h-80 lg:h-96 flex items-center justify-center bg-black/5">
                {/* Render only the current image so it fits inside the box */}
                {currentImage ? (
                  <img
                    src={currentImage?.url}
                    alt={currentImage.name ?? `warehouse-image-${index}`}
                    className="object-contain w-full h-full transition-all duration-500 ease-in-out bg-white"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full text-sm text-gray-500">
                    {/* <div className="relative w-full h-full bg-white flex items-center justify-center"> */}
                    <img
                      src="/src/assets/No-image.jpg"
                      alt="No Image Available"
                      className="object-cover w-full h-full  rounded-t-xl"
                    />
                    {/* </div> */}
                  </div>
                )}

                {/* Expand Icon (unchanged) */}
                <button
                  id="expand-btn"
                  onClick={() => setIsExpanded(true)}
                  aria-label="Expand image"
                  className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 shadow-md hover:bg-white transition"
                >
                  <Maximize2 className="w-5 h-5 text-gray-700" />
                </button>

                {/* Prev / Next controls - ALWAYS VISIBLE inside preview box */}
                <button
                  id="prev-btn"
                  onClick={prev}
                  aria-label="previous"
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 shadow-md hover:bg-white z-20"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  id="next-btn"
                  onClick={next}
                  aria-label="next"
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 shadow-md hover:bg-white z-20"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Thumbnails */}
              <div className="px-3 py-3">
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {serverImage?.map((src, i) => (
                    <button
                      id="image-button"
                      key={src?.id}
                      onClick={() => goTo(i)}
                      className={`flex-none w-20 h-12 md:w-28 md:h-16 rounded-md overflow-hidden border ${i === index
                        ? "border-blue-500 ring-2 ring-blue-200"
                        : "border-transparent"
                        }`}
                      aria-label={`Go to image ${i + 1}`}
                    >
                      <img
                        src={src?.url}
                        alt={src?.name ?? `thumb-${i}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Core Information */}
          <aside className="md:col-span-1">
            <div className="rounded-lg border border-gray-100 p-4 bg-white shadow-sm sticky top-4">
              <h4 className="text-sm font-medium mb-3">Core Information</h4>

              <div className="space-y-4">
                {/* Total Size */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-teal-100 rounded-lg">
                    <Package className="w-5 h-5 text-teal-700" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-gray-500">Total Size</div>
                    <div className="text-xs font-medium text-slate-900">
                      {masterDetailsInfo?.warehouseCoreInfo?.userSize || "--"}
                    </div>
                  </div>
                </div>

                {/* Rental Price */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <IndianRupee className="w-5 h-5 text-green-700" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-gray-500">Rental Price</div>
                    <div className="text-xs font-medium text-slate-900">
                      {masterDetailsInfo?.warehouseCoreInfo?.userRent || "--"}
                    </div>
                  </div>
                </div>

                {/* Commodities */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Package className="w-5 h-5 text-blue-700" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-gray-500 pb-2">
                      Commodities
                    </div>
                    <div className="text-xs font-medium flex flex-wrap gap-2">
                      {masterDetailsInfo?.warehouseCoreInfo?.commodities?.map(
                        (item) => (
                          <span
                            key={item.commodityId}
                            className="bg-slate-100 text-slate-700 text-xs font-medium px-2 py-0.5 rounded-md border border-slate-200"
                          >
                            {item?.commodityName || "--"}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Detail Boxes Section */}
      <DetailBoxes masterDetailsInfo={masterDetailsInfo} />

      {/* Expanded View Modal (unchanged design) */}
      {isExpanded && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center p-4">
          <button
            id="is-expand-btn"
            onClick={() => setIsExpanded(false)}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-full transition"
            aria-label="Close expanded view"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          <div className="relative w-full max-w-5xl">
            {currentImage ? (
              <img
                key={currentImage.id}
                src={currentImage.url}
                className="w-full h-[70vh] object-contain rounded-md transition-all duration-500 ease-in-out"
              />
            ) : (
              <div className="w-full h-[70vh] flex items-center justify-center text-white/90">
                <img
                  src="/src/assets/No-image.jpg"
                  alt="No Image Available"
                  className="object-cover w-60  md:60  rounded-t-xl"
                />
              </div>
            )}

            <button
              id="previous-button"
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/20 hover:bg-white/40"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
            <button
              id="next-button"
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/20 hover:bg-white/40"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          </div>

          <div className="mt-6 flex gap-3 overflow-x-auto max-w-4xl pb-3">
            {serverImage?.map((src, i) => (
              <button
                id="image-btn"
                key={src?.id}
                onClick={() => goTo(i)}
                className={`flex-none w-24 h-16 rounded-md overflow-hidden border ${i === index
                  ? "border-blue-500 ring-2 ring-blue-300"
                  : "border-white/20"
                  }`}
              >
                <img src={src?.url} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewWarehouseDetails;
