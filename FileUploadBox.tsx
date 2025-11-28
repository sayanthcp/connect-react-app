import { type FC, useEffect, useState } from "react";
import { X, Loader2, FileTextIcon, Eye } from "lucide-react";
import type { FileUploadBoxProps } from "../../@types/RegistrationType";
import { setFormData } from "@/redux/store/ProviderRegistrationSlice";
import { type AppDispatch, type RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import UploadIcon from "@/assets/icons/UploadIcon";
import regService from "@/services/RegistrationServices";
import { Bounce, toast } from "react-toastify";
import { setSeekerFormData } from "@/redux/store/SeekerRegistrationSlice";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import secureLocalStorage from "react-secure-storage";

export const FileUploadBox: FC<FileUploadBoxProps> = ({
  title,
  name,
  maxMb,
  onFileChange,
  docfromApi = [],
  errors,
  userType,
}) => {
  const dispatch: AppDispatch = useDispatch();
  const formData = useSelector(
    (state: RootState) => state.providerRegistration.formData
  );
  const formDataseeker = useSelector(
    (state: RootState) => state.seekerRegistration.seekerFormData
  );

  const [file, setFile] = useState<File | null>(null);
  const [apiFileName, setApiFileName] = useState<string | null>(null);
  const [documents, setDocuments] = useState<any>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<string | null>(null);
  const [docName, setDocName] = useState<string | null>(null);
  const [access_token, setAccess_Token] = useState<string>("");
  const accessTokenRedux = useSelector((state: RootState) => state.AuthRegistration.accessToken);

  useEffect(() => {
    //access token
    const token = typeof window !== "undefined" ? secureLocalStorage.getItem("accessToken") : null;
    if (accessTokenRedux) setAccess_Token(String(accessTokenRedux));
    else if (token) setAccess_Token(String(token));
  }, [accessTokenRedux]);

  const getDocTypeCode = (fieldName: string) => {
    if (fieldName === "businessDocument") return 0;
    if (fieldName === "idProofFile") return 1;
    return null;
  };
  const docTypeCode = getDocTypeCode(name);

  useEffect(() => {
    if (docfromApi?.length > 0) {
      const matchedDoc = docfromApi.find(
        (doc: any) => doc?.documentType === docTypeCode
      );
      setApiFileName(matchedDoc?.fileName || null);
      setDocuments(matchedDoc || null);
    }
  }, [docfromApi, docTypeCode]);

  const handleRemoveFile = (fileKey: any) => {
    regService.DeleteUserDocument(fileKey, access_token)
      .then((response) => {
        if (response?.status === 200) {
          setFile(null);
          setApiFileName(null);
          if (docTypeCode === 0) dispatch(setFormData({ businessDocument: "" }));
          else if (docTypeCode === 1)
            dispatch(setFormData({ idProofFile: "" }));
          else dispatch(setFormData({ businessDocument: "", idProofFile: "" }));
          toast.success("Document deleted successfully", {
            position: "bottom-right",
            autoClose: 4000,
            transition: Bounce,
          });
        } else {
          toast.error("Something went wrong!", {
            position: "bottom-right",
            autoClose: 4000,
          });
        }
      })
      .catch((error) => error);
  };

  const handleRemoveFileSeeker = (fileKey: any) => {
    regService.DeleteUserDocument(fileKey, access_token)
      .then((response) => {
        if (response?.status === 200) {
          setFile(null);
          setApiFileName(null);
          if (docTypeCode === 0)
            dispatch(setSeekerFormData({ businessDocument: "" }));
          else if (docTypeCode === 1)
            dispatch(setSeekerFormData({ idProofFile: "" }));
          else
            dispatch(
              setSeekerFormData({ businessDocument: "", idProofFile: "" })
            );
          toast.success("Document deleted successfully", {
            position: "bottom-right",
            autoClose: 4000,
            transition: Bounce,
          });
        } else {
          toast.error("Something went wrong!", {
            position: "bottom-right",
            autoClose: 4000,
          });
        }
      })
      .catch((error) => error);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    onFileChange(e);
    setApiFileName(null);
  };

  // FIXED PDF preview
  const handlePreview = async (fileKey: string) => {
    if (!fileKey) return;
    setLoadingPreview(true);
    try {
      const response = await regService.ViewUserDocument(fileKey, access_token);
      const fileData = response?.data?.data;

      if (fileData?.fileBytes) {
        const byteCharacters = atob(fileData.fileBytes);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);

        const blob = new Blob([byteArray], { type: fileData.contentType });
        const url = URL.createObjectURL(blob);
        if (docTypeCode === 0) {
          setDocName("Business Document")
        } else {
          setDocName("ID Proof Document")
        }
        setPreviewBlobUrl(url);
        setPreviewType(fileData.contentType); // ← store the MIME type (e.g. application/pdf)
        setPreviewDialogOpen(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingPreview(false);
    }
  };

  const closeDialog = () => {
    setPreviewDialogOpen(false);
    if (previewBlobUrl) {
      URL.revokeObjectURL(previewBlobUrl);
      setPreviewBlobUrl(null);
      setPreviewType(null);
    }
  };

  return (
    <>
      <div className="flex flex-col space-y-3">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition duration-150 relative">
          <input
            type="file"
            name={name}
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept=".pdf,.jpg,.jpeg,.png"
            disabled={
              docTypeCode === 1 &&
              (userType == "1" ? !formData?.idType : !formDataseeker?.idType)
            }
          />
          <div className="flex flex-col items-center">
            <UploadIcon />
            <p className="text-xs text-main-head3 font-medium">
              Click to upload {title}
            </p>
            <p className="text-xs text-simple-text">
              PDF, PNG, JPG, and JPEG (Max {maxMb} MB each)
            </p>
          </div>
        </div>

        {!errors?.[name] && (
          <>
            {(file || apiFileName) && (
              <div className="flex items-center justify-between rounded-md p-2 bg-[#eff6ff] h-12">
                <p className="text-main-head text-xs truncate max-w-[70%] flex items-center gap-2">
                  {loadingPreview ? (
                    <>
                      <Loader2 className="animate-spin w-4 h-4 text-dark-blue" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <FileTextIcon className="text-dark-blue" /> {apiFileName || file?.name}
                    </>
                  )}


                </p>
                <div className="flex gap-2 items-center justify-center">
                  <button
                    type="button"
                    className={`text-dark-blue underline flex items-center gap-1 ${loadingPreview
                      ? "cursor-not-allowed opacity-70"
                      : "cursor-pointer"
                      }`}
                    onClick={() =>
                      !loadingPreview && handlePreview(documents?.fileKey)
                    }
                  >
                    <Eye size={20} className="text-dark-blue" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      userType === "1"
                        ? handleRemoveFile(documents?.fileKey)
                        : handleRemoveFileSeeker(documents?.fileKey)
                    }
                    className="text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ✅ Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={closeDialog}>
        <DialogContent className="max-w-[700px] h-auto">
          <DialogHeader>
            <DialogTitle className="text-dark-blue">Document Preview</DialogTitle>
            <p className="text-sm">{docName}</p>
          </DialogHeader>

          {previewBlobUrl && (
            <div className="w-full h-full">
              {previewType === "application/pdf" ? (
                <iframe
                  src={previewBlobUrl}
                  className="w-full h-[70vh] rounded-md border"
                  title="PDF Preview"
                />
              ) : (
                <img
                  src={previewBlobUrl}
                  alt="Preview"
                  className="w-full h-[70vh] object-contain rounded-md border"
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};