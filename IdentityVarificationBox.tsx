

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import regService from "@/services/RegistrationServices";
import { Eye } from "lucide-react";
import React, { useState } from "react";

interface DocumentData {
  documentId: number;
  userId: number;
  fileName: string;
  fileKey: string;
  contentType: string;
  uploadedOn: string;
  isDeleted: number;
  tenantId: number;
  documentType: number;
  idProofType: string;
}

interface IdentityVerificationBoxProps {
  documentData: DocumentData[];
  access_token:string;
}

const IdentityVerificationBox: React.FC<IdentityVerificationBoxProps> = ({
  documentData,
  access_token
}) => {
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<string | null>(null);
  const [docName, setDocName] = useState<string | null>(null);
  // color mappings for visual variety
  const colorMap: Record<string, string> = {
    Aadhaar: "blue",
    "PAN Card": "green",
    "GST Certificate": "yellow",
  };

  const handlePreview = async (fileKey: string, fileName: string) => {
    if (!fileKey) return;
    setLoadingPreview(true);
    try {
      const response = await regService.ViewUserDocument(fileKey,access_token);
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
        setPreviewBlobUrl(url);
        setPreviewType(fileData.contentType); // ← store the MIME type (e.g. application/pdf)
        setPreviewDialogOpen(true);
        setDocName(fileName);
      }
    } catch (error) {
      return error;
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
      setDocName("");
    }
  };

  return (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm space-y-4">
      <h3 className="text-sm font-medium mb-4">
        Identity Documents
      </h3>

      {documentData?.length > 0 ? (
        documentData?.map((doc) => {
          const color = colorMap[doc.idProofType] || "gray";
          return (
            <div
              key={doc.documentId}
              className={`flex justify-between items-center bg-${color}-50 border-l-4 border-${color}-400 rounded-md p-4 shadow-sm hover:shadow-md transition-shadow duration-200`}
            >
              <div>
                <div
                  className={`text-sm font-medium text-${color}-700 capitalize`}
                >
                  {doc.idProofType}
                </div>
                <div className={`text-xs text-${color}-900 mt-1`}>
                  {doc.fileName}
                </div>
              </div>
              <button
                type="button"
                className={`text-dark-blue underline flex items-center gap-1 ${loadingPreview
                  ? "cursor-not-allowed opacity-70"
                  : "cursor-pointer"
                  }`}
                onClick={() =>
                  !loadingPreview && handlePreview(doc?.fileKey, doc.fileName)
                }
              >
                <Eye size={20} className="text-dark-blue" />
              </button>

            </div>
          );
        })
      ) : (
        <div className="text-gray-500 text-xs">No identity documents found.</div>
      )}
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
    </div>
  );
};

export default IdentityVerificationBox;

