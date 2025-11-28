import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { useAuth } from "@/auth/AuthContext";

const ApprovalPendingCard = () => {
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const { logout } = useAuth();

    return (
        <div className="min-h-screen overflow-hidden">
            <div className="p-6 max-w-xl mx-auto bg-white rounded-lg shadow-lg border border-gray-200 font-sans text-gray-800">
                <p className="mb-4 text-base leading-relaxed">
                    Your registration is pending approval. You can edit your address details and re-upload documents if needed.
                </p>

                <p className="text-sm text-gray-600">
                    <span className="font-bold">Note:</span> Organization name, email, and password cannot be changed.
                </p>
                <div className="mt-5 flex items-center justify-center">
                <Button
                    onClick={(e: any) => {
                        e.preventDefault(); // prevent dropdown from closing
                        setShowLogoutConfirm(true);
                    }}
                    variant="ordinary"
                    >
                    Logout
                </Button>
            </div>
            </div>
            
            {/* Logout Confirmation Modal */}
            <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
                <AlertDialogContent className="bg-white border-none">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to log out of your account?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => {
                                setShowLogoutConfirm(false);
                                logout();
                            }}
                        >
                            Confirm
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default ApprovalPendingCard;