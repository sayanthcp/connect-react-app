import { useEffect, useState } from "react";
import PersonalInformationBox from "./profilecompo/PersonalInfoBox";
import ContactInformationBox from "./profilecompo/ContactInfoBox";
import ProfileBox from "./profilecompo/ProfileBox";
import AddressInformationBox from "./profilecompo/AddressInfoBox";
import IdentityVerificationBox from "./profilecompo/IdentityVarificationBox";
import RegistrationServices from "@/services/RegistrationServices";
import secureLocalStorage from "react-secure-storage";
import {
  // setStep,
  // setErrors,
  // setIsConfirmed,
  // setShowSuccess,
  // resetRegistration,
  setFormData,
} from "@/redux/store/ProviderRegistrationSlice";
import { type RootState, type AppDispatch } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { Bounce, toast } from "react-toastify";
import regService from "@/services/RegistrationServices";


interface DocumentData {
  documentId: number;
  userId: number;
  fileName: string;
  fileKey: string;
  contentType: string;
  uploadedOn: string; // ISO date string
  isDeleted: number; // can also be boolean if API returns 0/1
  tenantId: number;
  documentType: number;
  idProofType: string;
}

const ProviderProfile = () => {
  const [documentData, setDocumentData] = useState<DocumentData[]>([]);
  const [keycloakId, setKeycloakId] = useState<string>("");
  const [access_token, setAccess_Token] = useState<string>("");
  const inputClasses =
    "w-full border border-gray-300 rounded-lg p-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition duration-150 placeholder:text-gray-400 h-9";
  const labelClasses = "block text-xs font-medium text-main-head2 mb-1";

  const dispatch: AppDispatch = useDispatch();
  // Redux state
  const formData = useSelector(
    (state: RootState) => state.providerRegistration.formData
  );

  const accessTokenRedux = useSelector((state: RootState) => state.AuthRegistration.accessToken);
  const keycloakIdRedux = useSelector((state: RootState) => state.AuthRegistration.KeycloakId);

  useEffect(() => {
    // Priority: Redux > secureLocalStorage
    const keycloakUserId = typeof window !== "undefined" ? secureLocalStorage.getItem("keycloakUserId") : null;
    if (keycloakIdRedux) setKeycloakId(String(keycloakIdRedux));
    else if (keycloakUserId) setKeycloakId(String(keycloakUserId));
    //access token
    const token = typeof window !== "undefined" ? secureLocalStorage.getItem("accessToken") : null;
    if (accessTokenRedux) setAccess_Token(String(accessTokenRedux));
    else if (token) setAccess_Token(String(token));
  }, [keycloakIdRedux, accessTokenRedux]);

  // Fetch Provider Master Data if logged in
  // Make fetchWarehouseProviderDetails reusable so it can be called from useEffect and after save
  const fetchWarehouseProviderDetails = async () => {
    if (!keycloakId) return;
    try {
      const response =
        await RegistrationServices.GetWarehouseProviderMasterData(access_token);
      const apiData = response?.data?.data;
      if (!apiData) return;

      // Format date for input type=date
      const formattedDate = apiData.dateOfIncorporation
        ? apiData.dateOfIncorporation.split("T")[0]
        : "";

      // Update Redux formData
      dispatch(
        setFormData({
          warehouseName: apiData.warehouseName || "",
          businessType: apiData.businessType || "",
          gstNumber: apiData.gstNumber || "",
          dateOfIncorporation: formattedDate,
          address: apiData.address || "",
          city: apiData.city || "",
          district: apiData.district || "",
          state: apiData.state || "",
          pincode: apiData.pincode || "",
          userName: apiData.userName || "",
          mobileNumber: apiData.mobileNumber || "",
          alternateNumber: apiData.alternateNumber || "",
          emailAddress: apiData.emailAddress || "",
          password: "", // always empty
          createPassword: "", // always empty
          userStatus: apiData.userStatus ?? 0,
          warehouseStatus: apiData.warehouseStatus ?? 0,
          warehouseProviderId: apiData.warehouseProviderId || "",
        })
      );
    } catch (error) {
      return error;
    }
  };

  // Fetch Provider Master Data if logged in (on mount / when keycloakId changes)
  useEffect(() => {
    if (!keycloakId) return;
    fetchWarehouseProviderDetails();
  }, [keycloakId]); // dispatch is stable from useDispatch

  //get document datas
  const getDocuments = () => {
    regService
      .GetUserDocuments(access_token)
      .then((response) => {
        setDocumentData(response?.data?.data);
      })
      .catch((error) => {
        return error;
      });
  };

  useEffect(() => {
    getDocuments();
  }, []);

  const handleSaveSection = async (sectionData: any) => {
    try {
      // Merge the Redux formData with the new section data
      const payload = {
        ...formData, // Redux store values
        ...sectionData, // Fields from the component
      };

      const response = await RegistrationServices.SaveWarehousePersonalDetails(
        payload
      );

      if (response?.status === 200) {
        toast.success("Details updated successfully", {
          position: "bottom-right",
          autoClose: 4000,
          transition: Bounce,
        });
        // update Redux with payload
        dispatch(setFormData(payload));
        // After successful save, re-fetch the provider details to refresh store/state
        await fetchWarehouseProviderDetails();
      } else {
        toast.error("Failed to save. Please try again.", {
          position: "bottom-right",
          autoClose: 4000,
          transition: Bounce,
        });
      }
    } catch (error) {
      return error;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-3">
      {/* Profile Box (full width) */}
      <ProfileBox access_token={access_token}/>
      {/* Grid: Personal + Contact Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PersonalInformationBox
          data={{
            companyName: formData.warehouseName || "",
            businessType: formData.businessType || "",
            gstNumber: formData.gstNumber || "",
            dateOfIncorporation: formData.dateOfIncorporation || "",
          }}
          onSave={(valuesFromFormik) => handleSaveSection(valuesFromFormik)}
          inputClasses={inputClasses}
          labelClasses={labelClasses}
          keycloakId={keycloakId}
        />

        <ContactInformationBox
          data={{
            userName: formData.userName || "",
            email: formData.emailAddress || "",
            mobileNumber: formData.mobileNumber || "",
            alternateNumber: formData.alternateNumber || "",
          }}
          onSave={(valuesFromFormik) => handleSaveSection(valuesFromFormik)}
          inputClasses={inputClasses}
          labelClasses={labelClasses}
          keycloakId={keycloakId}
        />
      </div>
      {/* Personal address + Identity Verification */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AddressInformationBox
          data={{
            address: formData.address || "",
            city: formData.city || "",
            district: formData.district || "",
            state: formData.state || "",
            pincode: formData.pincode || "",
          }}
          onSave={(valuesFromFormik) => handleSaveSection(valuesFromFormik)}
          inputClasses={inputClasses}
          labelClasses={labelClasses}
          keycloakId={keycloakId}
        />

        <IdentityVerificationBox documentData={documentData} access_token={access_token}/>
      </div>
    </div>
  );
};

export default ProviderProfile;
