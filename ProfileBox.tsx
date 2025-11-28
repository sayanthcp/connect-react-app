import type { RootState } from "@/redux/store";
import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import secureLocalStorage from "react-secure-storage";
import { getCroppedImage } from "@/components/warehouse/cropImage";
import Cropper from "react-easy-crop";
import userService from "@/services/RegistrationServices";
import { Bounce, toast } from "react-toastify";
import { setProfileImage } from "@/redux/store/profileSlice";
import { UserPenIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Profile from "@/assets/NoUserDp.png";
import type { ProfileBoxProps } from "@/@types/RegistrationType";

const ProfileBox: React.FC<ProfileBoxProps> = ({
  access_token,
}) => {
  const [profileImage, setProfileLocalImage] = useState<string | null>(null);
  const [croppingImage, setCroppingImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [profileDetails, setProfileDetails] = useState<any>(null);
  const dispatch = useDispatch();
  const BASE_PREVIEW_URL = import.meta.env.VITE_PREVIEW_URL_ADMIN;
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = URL.createObjectURL(e.target.files[0]);
      setCroppingImage(file);
      e.target.value = "";
    }
  };
  const onCropComplete = useCallback((_: any, croppedPixels: any) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleAutoCrop = useCallback(async () => {
    if (!croppingImage || !croppedAreaPixels) return;
    try {
      const { file, url } = await getCroppedImage(
        croppingImage,
        croppedAreaPixels,
        "profile.png"
      );
      setProfileLocalImage(url); // update profile image
      setCroppingImage(null); // close modal
      const form = new FormData();
      form.append("file", file);
      const UserType = "PROVIDER";
      const response = await userService.UploadProfileImage(form, UserType);

      if (response?.status === 200) {
        const imageFileName = response.data.data;
        const imageUrl = `${BASE_PREVIEW_URL}/${imageFileName}`;
        setProfileLocalImage(imageUrl);
        dispatch(setProfileImage(imageUrl));
        toast.success("Uploaded successfully", {
          position: "bottom-right",
          autoClose: 4000,
          transition: Bounce,
        });
      } else {
        toast.error("Upload failed");
      }
    } catch (error) {
      return error;
    }
  }, [croppingImage, croppedAreaPixels, dispatch]);

  const [userType, setUserType] = useState<string>("");
  const reduxUserType = useSelector(
    (state: RootState) => state.AuthRegistration.userType
  );

  useEffect(() => {
    // Priority: Redux > secureLocalStorage
    const storedType =
      typeof window !== "undefined"
        ? secureLocalStorage.getItem("userType")
        : null;
    if (reduxUserType) setUserType(String(reduxUserType));
    else if (storedType) setUserType(String(storedType));
  }, [reduxUserType]);

  useEffect(() => {
    const fetchProfileImage = async () => {
      try {
        const UserType = "PROVIDER";
        const response = await userService.GetProfileImage(UserType);
        if (response?.status === 200 && response?.data?.data) {
          const imageFileName = response.data.data;
          const imageUrl = `${BASE_PREVIEW_URL}/${imageFileName}`;
          setProfileLocalImage(imageUrl);
        }
      } catch (error) {
        return error;
      }
    };

    fetchProfileImage();
  }, []);
  useEffect(() => {
    const fetchProfiledetails = async () => {
      try {
        const response = await userService.GetWarehouseProviderMasterData(access_token);
        if (response?.status === 200 && response?.data?.data) {
          setProfileDetails(response.data.data);
        }
      } catch (error) {
        return error;
      }
    };
    fetchProfiledetails();
  }, []);
  return (
    <div className="w-full rounded-b-2xl shadow-lg h-75 md:h-70">
      {/* Cover Photo */}
      <div className="w-full h-32 bg-gradient-to-r from-green-500 to-blue-500 relative rounded-t-2xl">
        {/* Profile Image */}
        <div className="absolute -bottom-12 left-6">
          <div className="relative w-32 h-35">
            {profileImage ? (
              <img
                src={profileImage}
                className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-md"
                alt="Profile"
              />
            ) : (
              <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-200 flex items-center justify-center shadow-md">
                <img
                  src={Profile}
                  alt="Default Profile"
                  className="w-16 h-16 object-cover rounded-full opacity-80"
                />
              </div>
            )}

            {/* Upload Button */}
            <label
              htmlFor="profile-upload"
              className="absolute bottom-2 right-0 bg-black text-white p-2 rounded-full cursor-pointer border-2 border-white transition-all shadow-md"
            >
              <UserPenIcon size={18} strokeWidth={2.2} />
            </label>
            <input
              id="profile-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="mt-16 px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-0 h-23">
        <div className="flex-1">
          <span
            className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold mt-1 shadow-sm ring-1 ring-inset ${userType === "1"
                ? "bg-blue-100 text-blue-800 ring-blue-200"
                : userType === "2"
                  ? "bg-green-100 text-green-800 ring-green-200"
                  : "bg-gray-100 text-gray-800 ring-gray-200"
              }`}
          >
            {userType === "1"
              ? "Provider"
              : userType === "2"
                ? "Seeker"
                : "Provider"}
          </span>
          <h3 className="text-lg font-semibold mt-1 text-gray-900 ">
            {profileDetails?.userName}
          </h3>
          <p className=" text-xs text-gray-1000 mt-1 ">
            {profileDetails?.emailAddress}
          </p>
          <p className="text-gray-1000 text-xs mb-10">
            {profileDetails?.mobileNumber}
          </p>
        </div>
      </div>
      {croppingImage && (
        <div className="fixed inset-0 bg-black/70 z-[9999] flex items-center justify-center">
          <div className="bg-white rounded-xl p-4 w-[90vw] max-w-3xl relative">
            <h2 className="font-semibold text-lg mb-4 text-center">
              Adjust your profile picture
            </h2>
            <div className="relative w-full h-[400px] bg-gray-200">
              <Cropper
                image={croppingImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <div className="mt-4 flex flex-col">
              <input
                type="range"
                min={1}
                max={4}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="flex justify-end gap-3 mt-5">
                <Button onClick={() => setCroppingImage(null)} variant="cancel">
                  Skip
                </Button>
                <Button onClick={handleAutoCrop} variant="ordinary">
                  Crop & Save
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileBox;
