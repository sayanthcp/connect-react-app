import React, { useState } from "react";
import { MapPin, Eye, SquarePen, RefreshCcw, Hourglass } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CardWarehouseData } from "@/@types/WarehouseType";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import secureLocalStorage from "react-secure-storage";
import {
  setMasterId,
  setMasterIDForWarehouse,
} from "@/redux/store/warehouseOptionsSlice";
import warehouseService from "@/services/WarehousesServices";
import { Bounce, toast } from "react-toastify";
import UnAvailableStatusIcon from "@/assets/icons/UnAvailableStatusIcon";
import AvailableStatusIcon from "@/assets/icons/AvailableStatusIcon";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type StatusKey = "1" | "2" | "0";
const BASE_PREVIEW_URL = import.meta.env.VITE_PREVIEW_URL_ADMIN;

interface Props {
  datas: CardWarehouseData;
  updateCardStatus: (id: number, status: string) => void;
}

const STATUS_OPTIONS: {
  key: StatusKey;
  title: string;
  desc: string;
  color: string;
}[] = [
  {
    key: "1",
    title: "Available",
    desc: "Warehouse is fully available for booking",
    color: "green-500",
  },
  {
    key: "2",
    title: "Partially Available",
    desc: "Warehouse is partially available for booking",
    color: "orange-400",
  },
  {
    key: "0",
    title: "Unavailable",
    desc: "Warehouse is fully booked/offline",
    color: "red-500",
  },
];

const WarehouseCard: React.FC<Props> = ({ datas, updateCardStatus }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [, setHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const [localStatusDialogOpen, setLocalStatusDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [selected, setSelected] = useState<StatusKey>("1");
  // If parent passed open/setOpen, treat dialog as controlled. Otherwise use local state.
  const isControlled =
    typeof open === "boolean" && typeof setOpen === "function";
  const statusDialogOpen = isControlled
    ? (open as boolean)
    : localStatusDialogOpen;
  const setStatusDialogOpen = isControlled
    ? (setOpen as React.Dispatch<React.SetStateAction<boolean>>)
    : setLocalStatusDialogOpen;

  // Confirmation messages based on selection
  const confirmationMessages: Record<StatusKey, string> = {
    "1": "Are you sure you want to mark this warehouse as Available? It will be open for new booking requests.",
    "2": "Are you sure you want to mark this warehouse as Partially Available? Only limited space will be shown as available for booking.",
    "0": "Are you sure you want to mark this warehouse as Not Available? It will no longer appear for new bookings.",
  };

  // derived simple fields
  const name = datas.wareHouseName;
  const location = [datas.wareHouseAddress, datas.district, datas.state]
    .filter(Boolean)
    .join(", ");
  const size = datas.userSize ?? "-";
  const price = datas.userRent
    ? `${datas.userRent} / ${datas.userPeriodicity ?? ""}`
    : "-";
  const tags = (datas.commodities ?? []).map((c: any) => c.commodityName);
  // ======= NEW: derive statusLabel, statusIcon and statusBgClass from datas.warehouseStatus =======
  // Accept both number and string forms: 0 / "0", 1 / "1", 2 / "2"
  const rawStatus = datas?.warehouseStatus;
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
    // unexpected / missing -> keep as Unavailable
    statusLabel = "Unavailable";
    StatusIcon = UnAvailableStatusIcon;
    statusBgClass = "bg-red-400";
  }

  // View warehouse details
  const ViewWarehouseDetailsHandler = (warehouseMasterId: number) => {
    // store to redux
    dispatch(setMasterIDForWarehouse(warehouseMasterId));
    secureLocalStorage.setItem(
      "masterIDForWarehouse",
      String(warehouseMasterId)
    );
    navigate("/warehousesdetails");
  };

  // Edit warehouse details
  const editWarehouseDetailsHandler = (warehouseMasterId: number) => {
    // store to redux
    dispatch(setMasterId(warehouseMasterId));
    secureLocalStorage.setItem("warehouseMasterId", String(warehouseMasterId));
    navigate("/addwarehouse");
  };

  // Handle submit from warehouse card (opens confirmation dialog)
  const handleSubmit = () => {
    if (selected === null || selected === undefined) return;
    // close the status dialog and open confirmation
    setStatusDialogOpen(false);
    setConfirmOpen(true);
  };

  // This function calls your backend API to persist the selected status.
  const submitStatusUpdate = async (
    warehouseMasterIdIs: any,
    warehouseProviderIdIs: any
  ) => {
    if (selected === null || selected === undefined) return;

    if (!warehouseMasterIdIs || !warehouseProviderIdIs) {
      return;
    }
    setConfirmLoading(true);
    try {
      const body = {
        warehouseMasterIdIs,
        warehouseProviderIdIs,
        status: selected, // adjust key if your backend expects a different field
      };
      // Example API call using service
      const response = await warehouseService.UpdateWarehouseStatus(body);
      if (response?.status === 200) {
        toast.success("Warehouse status updated", {
          position: "bottom-right",
          autoClose: 4000,
          transition: Bounce,
        });
        updateCardStatus(warehouseMasterIdIs, selected);
      } else {
        toast.error("Something went wrong!", {
          position: "bottom-right",
          autoClose: 4000,
        });
      }

      setConfirmOpen(false);
    } catch (err) {
      return err;
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <Card className="w-full sm:w-[45%] lg:w-[23%] flex flex-col rounded-2xl border border-gray-200 bg-white shadow-lg overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:border-blue-200 hover:from-blue-50 hover:ring-2 hover:ring-blue-200 hover:ring-offset-2">
      <div
        id="card"
        className="relative w-full h-40 md:h-48 lg:h-52 overflow-hidden group rounded-t-xl cursor-pointer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => ViewWarehouseDetailsHandler(datas?.warehouseMasterId)}
      >
        {/* 🔹 Show default image if available, otherwise placeholder */}
        {datas?.defaultPicture ? (
          <img
            src={`${BASE_PREVIEW_URL}/${datas?.defaultPicture}`}
            // alt={`${datas?.defaultPicture}`}
            alt="Image not available "
            className="object-cover w-full h-full transition-transform duration-500 ease-in-out group-hover:scale-105"
          />
        ) : (
          <div className="relative w-full h-full bg-white flex items-center justify-center">
            <img
              src="/src/assets/No-image.jpg"
              alt="No Image Available"
              className="object-cover w-full h-full rounded-t-xl"
            />
          </div>
        )}

        {/* 🔹 Status label */}
        <div
          className={`absolute top-2 right-2 flex items-center gap-1 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-md ${statusBgClass}`}
        >
          <StatusIcon className="w-4 h-4" />
          <span>{statusLabel}</span>
        </div>
      </div>

      <CardContent className="flex flex-col gap-2 p-2">
        <h2 className="text-sm font-medium line-clamp-1">{name}</h2>
        <div className="flex items-center text-xs gap-1">
          <MapPin className="w-4 h-4 flex-shrink-0 text-blue-500" />
          <span className="truncate">{location}</span>
        </div>
        <div className="flex items-center text-xs gap-1">
          <span>
            {size} / {price}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2 h-[85px] max-h-[85px] overflow-hidden items-center">
          {tags?.length > 0 ? (
            (() => {
              const visibleCount = 4; // Always show first 4 tags
              const visibleTags = tags.slice(0, visibleCount);
              const remaining = tags.length - visibleCount;

              return (
                <>
                  {visibleTags?.map((tag: any, i: number) => (
                    <span
                      key={i}
                      className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                  {remaining > 0 && (
                    <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap">
                      +{remaining} more
                    </span>
                  )}
                </>
              );
            })()
          ) : (
            <span className="text-xs italic text-gray-400">No Commodities</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-2 p-4 pt-0 border-t border-gray-100">
        <div className="flex w-full items-center justify-between sm:justify-center sm:gap-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  id="edit-details"
                  onClick={() =>
                    editWarehouseDetailsHandler(datas?.warehouseMasterId)
                  }
                  className="flex items-center justify-center bg-white border border-blue-300 text-blue-600 rounded-lg w-12 h-10 sm:w-14 sm:h-10 transition-all hover:bg-blue-50 hover:border-blue-400"
                  aria-label="Edit"
                >
                  <SquarePen className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent
                className="bg-black text-white text-xs px-2 py-1 rounded-md shadow-none"
                sideOffset={5}
              >
                Edit
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  id="view-details"
                  onClick={() =>
                    ViewWarehouseDetailsHandler(datas?.warehouseMasterId)
                  }
                  className="flex items-center justify-center bg-white border border-blue-300 text-blue-600 rounded-lg w-12 h-10 sm:w-14 sm:h-10 transition-all hover:bg-blue-50 hover:border-blue-400"
                  aria-label="View"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent
                className="bg-black text-white text-xs px-2 py-1 rounded-md shadow-none"
                sideOffset={5}
              >
                View
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  id="view-status"
                  onClick={() => setStatusDialogOpen(true)}
                  className="flex items-center justify-center bg-white border border-blue-300 text-blue-600 rounded-lg w-12 h-10 sm:w-14 sm:h-10 transition-all hover:bg-blue-50 hover:border-blue-400"
                  aria-label="Refresh"
                >
                  <RefreshCcw className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent
                className="bg-black text-white text-xs px-2 py-1 rounded-md shadow-none"
                sideOffset={5}
              >
                Update Status
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          {/* Status Dialog */}
          <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
            <DialogContent className="sm:max-w-xl w-[90%] md:w-[400px] md:h-[450px] rounded-lg p-0 overflow-hidden bg-white">
              <div className="flex items-start justify-between p-4 md:p-0 md:pt-4 md:pl-4 border-b border-gray-200">
                <div>
                  <DialogTitle className="text-lg font-medium">
                    Update Warehouse Status
                  </DialogTitle>
                  <p className="text-xs text-simple-text">
                    Change the availability status for {name}
                  </p>
                </div>
              </div>
              <div className="px-4 space-y-4">
                {STATUS_OPTIONS.map((opt) => {
                  const colorMap: Record<string, string> = {
                    "green-500": "bg-green-500",
                    "orange-400": "bg-orange-400",
                    "red-500": "bg-red-500",
                  };
                  const borderMap: Record<string, string> = {
                    "green-500": "border-green-500 bg-green-100",
                    "orange-400": "border-orange-400 bg-orange-100",
                    "red-500": "border-red-500 bg-red-100",
                  };
                  const selectedClasses =
                    selected === opt.key
                      ? `${borderMap[opt.color]} shadow-md`
                      : "border-gray-200 bg-white hover:shadow-sm";
                  return (
                    <button
                      id="status-select"
                      key={opt.key}
                      type="button"
                      onClick={() => setSelected(opt.key)}
                      className={`w-full flex items-center justify-between p-4 rounded-lg border transition-shadow ${selectedClasses}`}
                    >
                      <div className="text-left">
                        <div className="text-sm font-medium">{opt.title}</div>
                        <div className="text-xs text-simple-text">
                          {opt.desc}
                        </div>
                      </div>
                      <div className="ml-4">
                        <span
                          className={`inline-block w-3.5 h-3.5 rounded-full ${
                            colorMap[opt.color]
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-end px-6 py-4 border-t border-gray-200 bg-white gap-2">
                <Button
                  id="cancel-button"
                  variant="cancel"
                  onClick={() => setStatusDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  id="update-status"
                  variant="ordinary"
                  onClick={handleSubmit}
                >
                  Update Status
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        {/* Confirmation Dialog (render once) */}
        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent className="sm:max-w-md w-[90%] md:w-[480px] rounded-lg p-6 bg-white">
            <DialogTitle className="text-lg font-medium mb-2">
              Status Updated
            </DialogTitle>
            <p className="text-gray-700 text-xs">
              {selected ? confirmationMessages[selected] : ""}
            </p>
            <div className="flex justify-end mt-4 gap-2">
              <Button
                id="cancel-btn"
                variant="cancel"
                onClick={() => setConfirmOpen(false)}
                disabled={confirmLoading}
              >
                Cancel
              </Button>
              <Button
                id="submit-btn"
                variant="submit"
                onClick={() => {
                  void submitStatusUpdate(
                    datas?.warehouseMasterId,
                    datas?.warehouseProviderId
                  );
                }}
                disabled={confirmLoading}
              >
                {confirmLoading ? "Saving..." : "OK"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
};

export default WarehouseCard;
