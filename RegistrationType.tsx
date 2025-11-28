// Interface for each step in the progress bar
export interface Step {
    id: number;
    name: string;
}

// Interface for the entire form data structure
export interface FormData {
    // Step 1 Fields
    warehouseName?: string;
    warehouseStatus?: any;
    userStatus?: any;
    businessType?: string;
    gstNumber?: string;
    gender?: string;
    dateOfIncorporation?: string;
    mobileNumber?: string;
    alternateNumber?: string;
    emailAddress?: string;
    createPassword?: string;
    password?: string;
    businessDocument?: string;
    idType?: string;
    idProofFile?: string;
    userName?: string;
    state?: string;
    district?: string;
    city?: string;
    pincode?: string;
    address?: string;
    locationConfirmed?: boolean; 
    warehouseProviderId?: any;
    warehouseSeekerId?: any;
}

// Props for the Success Message component
export interface SuccessMessageProps {
    onReset: () => void;
}

// Props for the File Upload component
export interface FileUploadBoxProps {
    title: string;
    // keyof FormData ensures the 'name' attribute matches a key in the FormData export interface
    name: keyof FormData;
    maxMb: number;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    accept?: string;
    errors?: any
    docfromApi?: any;
    existingFile?: any;
    setExistingFile?: any;
    previewUrl?: any;
    setPreviewUrl?: any;
    userType?: any;
}

export interface ReviewItemProps {
    label: string;
    value: string | undefined;
}
export type FormErrors = Partial<Record<keyof FormData, string>>;

export interface ContactInformationProps {
    formData: any;
    errors: any;
    keycloakId?: string;
    handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    labelClasses: string;
    inputClasses: string;
}
export interface DocumentInfoProps {
    errors?: Partial<Record<keyof FormData, string>>; // optional, for fallback
    labelClasses: string;
    inputClasses: string;
    ID_PROOF_TYPES: string[];
    prevStep: () => void;
    nextStep: () => void;
    access_token:string;
}

export interface PersonalInfoProps {
    labelClasses: string;
    inputClasses: string;
    errors: Partial<Record<keyof FormData, string>>;
    nextStep: () => void;
    keycloakId: string;
    loading: any;
}

export interface ReviewAndSubmitProps {
    goToStep: (targetStep: number) => void;
    formData: FormData;
    isConfirmed: boolean;
    setIsConfirmed: (value: boolean) => void;
    prevStep: () => void;
    handleSubmit: () => void;
}

export interface ProfileBoxProps {
  access_token:string;
}