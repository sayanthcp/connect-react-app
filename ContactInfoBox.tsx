import React, { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { type RootState } from "@/redux/store";
import { setFormData } from "@/redux/store/ProviderRegistrationSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Asterisk from "@/assets/icons/Asterisk";
// import { cn } from "@/lib/utils";

interface ContactInfo {
  userName: string;
  email: string;
  mobileNumber: string;
  alternateNumber: string;
}

interface Props {
  data: ContactInfo;
  onSave: (data: ContactInfo & { keycloakId: string }) => void;
  inputClasses: string;
  labelClasses: string;
  keycloakId: string;
}

const phoneRegex = /^(\+91[-\s]?|91[-\s]?|0)?[6-9]\d{9}$/;

const validationSchema = Yup.object().shape({
  userName: Yup.string()
    .matches(
      /^[A-Za-z. ]+$/,
      "Contact person name must contain only letters, dots, and spaces."
    )
    .required("Contact person name is required"),
  email: Yup.string()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address.")
    .required("Email address is required"),
  mobileNumber: Yup.string()
    .required("Mobile number is required")
    .matches(phoneRegex, "Enter a valid 10-digit Mobile number."),
  alternateNumber: Yup.string()
    .notRequired()
    .matches(phoneRegex, "Enter a valid 10-digit Alternate mobile number."),
});

const ContactInformationBox: React.FC<Props> = ({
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

  // If parent data changes, exit edit mode (keeps behavior consistent)
  useEffect(() => {
    setIsEditing(false);
  }, [data]);

  return (
    <div className="bg-white shadow-md rounded-md p-6">
      <Formik
        initialValues={{
          userName: formData.userName || "",
          email: formData.emailAddress || "",
          mobileNumber: formData.mobileNumber || "",
          alternateNumber: formData.alternateNumber || "",
        }}
        enableReinitialize
        validationSchema={validationSchema} // your Yup schema
        onSubmit={(values) => {
          // Update Redux store
          dispatch(
            setFormData({
              ...formData,
              userName: values.userName,
              emailAddress: values.email,
              mobileNumber: values.mobileNumber,
              alternateNumber: values.alternateNumber,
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
              <h3 className="text-sm font-medium">Contact Information</h3>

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
                  type="button"
                  variant={isEditing ? "submit" : "ordinary"}
                  onClick={() =>
                    isEditing ? submitForm() : setIsEditing(true)
                  }
                >
                  {isEditing ? "Save" : "Edit"}
                </Button>
              </div>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 gap-4">
              {/* Person Name */}
              <div>
                <label className={labelClasses}>
                  Contact Person Name <Asterisk />
                </label>
                <Input
                  id="userName"
                  name="userName"
                  type="text"
                  placeholder="Enter Contact Person name"
                  readOnly={!isEditing} // controlled by isEditing
                  value={values.userName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClasses}
                  disabled={!isEditing}
                />
                {touched.userName && errors.userName && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.userName}
                  </div>
                )}
              </div>

              {/* Email */}
              <div>
                <label className={labelClasses}>
                  Email Address <Asterisk />
                </label>
                <Input
                  disabled
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter email address"
                  readOnly={!isEditing}
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClasses}
                />
                {touched.email && errors.email && (
                  <div className="text-red-500 text-xs mt-1">
                    {errors.email}
                  </div>
                )}
              </div>

              {/* Mobile & Alternate */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="mobileNumber" className={labelClasses}>
                    Mobile Number <Asterisk />
                  </label>
                  <Input
                    id="mobileNumber"
                    type="tel"
                    name="mobileNumber"
                    placeholder="Enter mobile number"
                    readOnly={!isEditing}
                    value={values.mobileNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClasses}
                    disabled={!isEditing}
                  />
                  {touched.mobileNumber && errors.mobileNumber && (
                    <div className="text-red-500 text-xs mt-1">
                      {errors.mobileNumber}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="alternateNumber" className={labelClasses}>
                    Alternate Number (Optional)
                  </label>
                  <Input
                    id="alternateNumber"
                    type="tel"
                    name="alternateNumber"
                    placeholder="Enter alternate number"
                    readOnly={!isEditing}
                    value={values.alternateNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClasses}
                    disabled={!isEditing}
                  />
                  {touched.alternateNumber && errors.alternateNumber && (
                    <div className="text-red-500 text-xs mt-1">
                      {errors.alternateNumber}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default ContactInformationBox;
