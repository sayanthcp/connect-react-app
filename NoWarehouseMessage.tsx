import { Building } from "lucide-react";

const NoWarehouseMessage = () => {
  return (
    <div className="min-h-[240px] flex items-center justify-center">
      <div className="text-center max-w-2xl mx-auto px-4">
        {/* Icon */}
        <div className="mx-auto w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center">
          <Building className="w-8 h-8 text-blue-400" />
        </div>

        {/* Title */}
        <h3 className="mt-4 text-lg font-semibold text-main-head2">
          Ready to Find Your Warehouse?
        </h3>

        {/* Description */}
        <p className="mt-2 text-sm text-simple-text">
          Fill in your search criteria above and click
          <span className="font-medium">Search</span> to discover warehouses
          that match your requirements.
        </p>
      </div>
    </div>
  );
};

export default NoWarehouseMessage;
