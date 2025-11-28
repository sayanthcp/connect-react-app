// BackButton.tsx
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface BackButtonProps {
  currentPage?: string;
  fallbackPath?: string; // Optional fallback (e.g., "/dashboard")
}

export default function BackButton({
  currentPage = "-",
  fallbackPath = "/",
}: BackButtonProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1); // go to previous page
    } else {
      navigate(fallbackPath); // fallback route if no history
    }
  };

  return (
    <div className="flex w-full items-center justify-between mb-2">
      <h1 className="text-lg font-semibold flex items-center gap-3">
        <TooltipProvider delayDuration={100}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleBack}
                className="bg-white border border-gray-200 shadow-sm hover:shadow-md focus:ring-2 focus:ring-offset-1 focus:ring-slate-300"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent
              side="top"
              align="center"
              className="bg-black text-white text-xs px-2 py-1 rounded-md shadow-md"
            >
              Back
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <span className="hidden md:inline text-lg font-semibold text-main-head">
          {currentPage}
        </span>
      </h1>
    </div>
  );
}
