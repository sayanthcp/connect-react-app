import React, { type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface AccordionItemProps {
  id?: number; // ✅ Add id
  icon?: ReactNode;
  title: string;
  bg: string;
  subtitle: string;
  children: ReactNode;
  isOpen?: boolean;
  onToggle?: any;
}

const AccordionItem: React.FC<AccordionItemProps> = ({
  id,
  icon,
  title,
  bg,
  subtitle,
  children,
  isOpen,
  onToggle,
}) => {
  const isDisabled = !id;

  return (
    <div className="border-b border-gray-200">
      {/* Accordion Header */}
      <button
        className={`flex items-center justify-between w-full py-2 text-left focus:outline-none cursor-pointer
        ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}`}
        onClick={!isDisabled ? onToggle : undefined} // ✅ Block toggle
        aria-expanded={isOpen}
        disabled={isDisabled} // ✅ Disable button
      >
        <div className="flex items-center space-x-4">
          {icon && <div className={`p-2 rounded-xl ${bg}`}>{icon}</div>}
          <div>
            <h3 className="text-sm font-semibold text-gray-800">{title}</h3>

            {/* ✅ Hide subtitle on mobile */}
            <p className="text-xs text-simple-text hidden sm:block">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="text-simple-text">
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </button>

      {/* Accordion Content */}
      {isOpen && !isDisabled && (
        <div className="pb-6 pt-2 transition-all duration-300 ease-in-out">
          {children}
        </div>
      )}
    </div>
  );
};

export default AccordionItem;
