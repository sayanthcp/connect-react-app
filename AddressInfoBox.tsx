import React, { useState, useEffect, useRef, useMemo } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { INDIAN_STATES } from "@/lib/states";
import { useDispatch, useSelector } from "react-redux";
import { type RootState } from "@/redux/store";
import { setFormData } from "@/redux/store/ProviderRegistrationSlice";
import { Button } from "@/components/ui/button";
// import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import Asterisk from "@/assets/icons/Asterisk";

interface AddressInfo {
  address: string;
  city: string;
  state: string;
  pincode: string;
  district: string;
}

interface AddressInformationBoxProps {
  data: AddressInfo;
  onSave: (data: AddressInfo & { keycloakId: string }) => void;
  inputClasses: string;
  labelClasses: string;
  keycloakId: string;
}

const validationSchema = Yup.object().shape({
  address: Yup.string()
    .required("Organization Address is required")
    .max(100, "Address cannot exceed 100 characters"),
  city: Yup.string().required("City is required"),
  district: Yup.string().required("District is required"),
  state: Yup.string().required("State is required"),
  pincode: Yup.string()
    .required("Pin code is required")
    .matches(/^\d+$/, "Pin code must contain only digits"),
});

const AddressInformationBox: React.FC<AddressInformationBoxProps> = ({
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
  const [search, setSearch] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredStates = useMemo(() => {
    return INDIAN_STATES.filter((s) =>
      s.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  useEffect(() => {
    if (openSearch && searchInputRef.current) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [openSearch]);

  // exit edit mode if parent data changes externally
  useEffect(() => {
    setIsEditing(false);
  }, [data]);

  return (
    <div className="bg-white shadow-md rounded-md p-6">
      <Formik
        initialValues={{
          address: formData.address || "",
          city: formData.city || "",
          district: formData.district || "",
          state: formData.state || "",
          pincode: formData.pincode || "",
        }}
        enableReinitialize
        validationSchema={validationSchema}
        onSubmit={(values) => {
          // Update Redux store
          dispatch(
            setFormData({
              ...formData,
              address: values.address,
              city: values.city,
              district: values.district,
              state: values.state,
              pincode: values.pincode,
            })
          );

          // Prepare payload with keycloakId
          const payload = { ...values, keycloakId };
          onSave(payload);
          setIsEditing(false); // exit edit mode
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
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-4">
              <h3 className="text-sm font-medium">Address</h3>

              {/* Right side buttons */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                {isEditing && (
                  <Button
                    variant="cancel"
                    className="bg-gray-200 text-gray-800 hover:bg-gray-300 cursor-pointer"
                    onClick={() => {
                      resetForm();
                      setIsEditing(false);
                    }}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  variant={isEditing ? "submit" : "ordinary"}
                  type="button"
                  onClick={() =>
                    isEditing ? submitForm() : setIsEditing(true)
                  }
                  // className={cn(
                  //   "px-4 py-1 rounded-md text-white transition-colors",
                  //   isEditing
                  //     ? "bg-green-600 hover:bg-green-700 cursor-pointer"
                  //     : "bg-gradient-to-r from-green-500 to-blue-500 cursor-pointer"
                  // )}
                >
                  {isEditing ? "Save" : "Edit"}
                </Button>
              </div>
            </div>

            {/* Street - full width */}
            {/* <div className="mb-4">
              <label className={labelClasses}>Organization Address *</label>
              <Field
                id="address"
                name="address"
                type="text"
                value={values.address}
                onChange={handleChange}
                onBlur={handleBlur}
                readOnly={!isEditing}
                className={inputClasses}
              />
              {touched.address && errors.address && (
                <div className="text-red-500 text-sm mt-1">
                  {errors.address}
                </div>
              )}
            </div> */}
            <div>
              <label htmlFor="address" className={labelClasses}>
                Organization Address <Asterisk />
              </label>
              <Textarea
                disabled={!isEditing}
                id="address"
                name="address"
                placeholder="Enter your complete organization address, building name, street address, etc."
                onChange={(e) => {
                  let newValue = e.target.value;
                  if (newValue.length > 100) newValue = newValue.slice(0, 100);
                  handleChange({
                    target: { name: "address", value: newValue },
                  });
                }}
                value={values.address || ""}
                required
                className={`${inputClasses} resize-none h-20`}
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-sm text-red-600">{errors?.address}</span>
                <span className="text-sm text-simple-text">
                  {values.address ? values.address.length : 0}/100
                </span>
              </div>
            </div>

            {/* City & District */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className={labelClasses}>
                  City <Asterisk />
                </label>
                <Input
                  disabled={!isEditing}
                  id="city"
                  name="city"
                  type="text"
                  value={values.city}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  readOnly={!isEditing}
                  // className={`w-full border rounded-md px-3 py-2 ${
                  //   isEditing
                  //     ? "border-gray-400 bg-white"
                  //     : "border-gray-200 bg-gray-100 cursor-not-allowed"
                  // }`}
                  className={inputClasses}
                />
                {touched.city && errors.city && (
                  <div className="text-red-500 text-xs mt-1">{errors.city}</div>
                )}
              </div>

              <div>
                <label className={labelClasses}>
                  District <Asterisk />
                </label>
                <Input
                  disabled={!isEditing}
                  id="district"
                  name="district"
                  type="text"
                  value={values.district}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  readOnly={!isEditing}
                  className={inputClasses}
                />
                {touched.district && errors.district && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.district}
                  </div>
                )}
              </div>
            </div>

            {/* State & Pin Code */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* <div>
                <label className={labelClasses}>State *</label>
                <Field
                  id="state"
                  name="state"
                  type="text"
                  value={values.state}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  readOnly={!isEditing}
                  className={inputClasses}
                />
                {touched.state && errors.state && (
                  <div className="text-red-500 text-sm mt-1">
                    {errors.state}
                  </div>
                )}
              </div> */}
              <div>
                <label htmlFor="state" className={labelClasses}>
                  State <Asterisk />
                </label>
                <Select
                  value={values.state || ""}
                  onValueChange={(value) =>
                    handleChange({ target: { name: "state", value } })
                  }
                  open={openSearch}
                  onOpenChange={setOpenSearch}
                  disabled={!isEditing}
                >
                  <SelectTrigger id="state" className={inputClasses}>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>

                  <SelectContent className="bg-white border border-gray-200 rounded-md shadow-lg max-h-[250px]">
                    {/* Keep the input outside of map to prevent re-mounting */}
                    <div className="p-2">
                      <Input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search states..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {filteredStates.map((s) => (
                      <SelectItem key={s.id} value={s.id.toString()}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-xs text-red-600">{errors?.state}</span>
              </div>

              <div>
                <label className={labelClasses}>
                  Pin Code <Asterisk />
                </label>
                <Input
                  id="pincode"
                  name="pincode"
                  type="text"
                  value={values.pincode}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  readOnly={!isEditing}
                  // className={`w-full border rounded-md px-3 py-2 ${
                  //   isEditing
                  //     ? "border-gray-400 bg-white"
                  //     : "border-gray-200 bg-gray-100 cursor-not-allowed"
                  // }`}
                  className={inputClasses}
                  disabled={!isEditing}
                />
                {touched.pincode && errors.pincode && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.pincode}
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

export default AddressInformationBox;
