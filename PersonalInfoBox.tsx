import React, { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { format } from "date-fns";
import { type RootState } from "@/redux/store";
import { setFormData } from "@/redux/store/ProviderRegistrationSlice";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import Asterisk from "@/assets/icons/Asterisk";

const BUSINESS_TYPES = [
  "Private",
  "Public",
  "Sole Proprietorship",
  "LLP",
  "Partnership",
];

interface PersonalInfo {
  companyName: string;
  businessType: string;
  gstNumber: string;
  dateOfIncorporation?: string;
}

interface PersonalInformationBoxProps {
  data: PersonalInfo;
  onSave: (data: PersonalInfo & { keycloakId: string }) => void;
  inputClasses: string;
  labelClasses: string;
  keycloakId: string;
}

const validationSchema = Yup.object().shape({
  companyName: Yup.string()
    .min(2, "Too Short!")
    .max(50, "Too Long!")
    .required("Full Name / Company Name is required"),

  businessType: Yup.string().required("Business Type is required"),

  dateOfIncorporation: Yup.date()
    .typeError("Invalid date format")
    .required("Date of Incorporation is required")
    .max(new Date(), "Date cannot be in the future"),

  gstNumber: Yup.string()
    .nullable()
    .matches(
      /^[0-9A-Z]{0,15}$/,
      "Invalid GST format (15 alphanumeric characters)"
    )
    .optional(),
});

const PersonalInformationBox: React.FC<PersonalInformationBoxProps> = ({
  data,
  onSave,
  inputClasses,
  labelClasses,
  keycloakId,
}) => {
  const dispatch = useDispatch();
  const formData = useSelector(
    (state: RootState) => state.providerRegistration.formData
  );

  const [isEditing, setIsEditing] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Exit edit mode if parent data changes
  useEffect(() => {
    setIsEditing(false);
  }, [data]);
  const variant = !isEditing ? "disabledSoft" : "outline";
  return (
    <div className="bg-white shadow-md rounded-md p-6">
      <Formik
        initialValues={{
          companyName: formData.warehouseName || "",
          businessType: formData.businessType || "",
          gstNumber: formData.gstNumber || "",
          dateOfIncorporation: formData.dateOfIncorporation || "",
        }}
        enableReinitialize
        validationSchema={validationSchema}
        onSubmit={(values) => {
          // Update Redux store
          dispatch(
            setFormData({
              ...formData,
              warehouseName: values.companyName,
              businessType: values.businessType,
              gstNumber: values.gstNumber,
              dateOfIncorporation: values.dateOfIncorporation,
            })
          );

          // Prepare payload with keycloakId
          const payload = { ...values, keycloakId };
          onSave(payload);
          setIsEditing(false);
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleBlur,
          resetForm,
          submitForm,
        }) => (
          <Form>
            {/* Edit / Save Buttons */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
              <h3 className="text-sm font-medium">Personal Information</h3>

              {/* Right side buttons */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                {isEditing && (
                  <Button
                    disabled
                    variant="cancel"
                    className="bg-gray-200 text-gray-800 hover:bg-gray-300"
                    onClick={() => {
                      resetForm();
                      setIsEditing(false);
                    }}
                  >
                    Cancel
                  </Button>
                )}

                <Button
                  disabled
                  variant={isEditing ? "submit" : "ordinary"}
                  type="button"
                  onClick={() =>
                    isEditing ? submitForm() : setIsEditing(true)
                  }
                >
                  {isEditing ? "Save" : "Edit"}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Company Name */}
              <div className="md:col-span-2">
                <label htmlFor="companyName" className={labelClasses}>
                  Organization Name <Asterisk />
                </label>
                <Input
                  id="companyName"
                  name="companyName"
                  type="text"
                  placeholder="Enter organization name"
                  readOnly={!isEditing}
                  value={values.companyName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClasses}
                  disabled={!isEditing}
                />
                {touched.companyName && errors.companyName && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.companyName}
                  </div>
                )}
              </div>

              {/* Business Type */}
              <div>
                <label htmlFor="businessType" className={labelClasses}>
                  Business Type <Asterisk />
                </label>
                <Select
                  value={values.businessType}
                  onValueChange={(value) =>
                    handleChange({ target: { name: "businessType", value } })
                  }
                  disabled={!isEditing}
                >
                  <SelectTrigger id="businessType" className={inputClasses}>
                    <SelectValue placeholder="Select business type" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-200 rounded-md shadow-lg">
                    {BUSINESS_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {touched.businessType && errors.businessType && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.businessType}
                  </div>
                )}
              </div>

              {/* Date of Incorporation */}
              <div>
                <label htmlFor="dateOfIncorporation" className={labelClasses}>
                  Year of Incorporation <Asterisk />
                </label>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant={variant}
                      className={cn(
                        "w-full justify-start text-left font-normal cursor-pointer",
                        !values.dateOfIncorporation && "text-muted-foreground",
                        errors.dateOfIncorporation ? "border-red-500" : "",
                        inputClasses
                      )}
                      disabled={!isEditing}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {values.dateOfIncorporation
                        ? format(
                            new Date(values.dateOfIncorporation),
                            "dd-MM-yyyy"
                          )
                        : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-white border border-gray-200 rounded-md shadow-lg">
                    <Calendar
                      mode="single"
                      selected={
                        values.dateOfIncorporation
                          ? new Date(values.dateOfIncorporation)
                          : undefined
                      }
                      onSelect={(date) => {
                        if (date) {
                          handleChange({
                            target: {
                              name: "dateOfIncorporation",
                              value: date.toLocaleDateString("en-CA"),
                            },
                          });
                          setCalendarOpen(false);
                        }
                      }}
                      captionLayout="dropdown"
                      fromYear={1900}
                      toYear={new Date().getFullYear()}
                    />
                  </PopoverContent>
                </Popover>
                {touched.dateOfIncorporation && errors.dateOfIncorporation && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.dateOfIncorporation}
                  </div>
                )}
              </div>

              {/* GST Number */}
              <div className="md:col-span-2">
                <label htmlFor="gstNumber" className={labelClasses}>
                  GST Number (Optional)
                </label>
                <Input
                  id="gstNumber"
                  name="gstNumber"
                  type="text"
                  placeholder="Enter GST number"
                  readOnly={!isEditing}
                  value={values.gstNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClasses}
                  disabled={!isEditing}
                />
                {touched.gstNumber && errors.gstNumber && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.gstNumber}
                  </div>
                )}
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default PersonalInformationBox;
