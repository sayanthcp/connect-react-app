import { type FC } from "react";
import type { SuccessMessageProps } from "../../@types/RegistrationType";
import { motion } from "framer-motion";
import { Button } from "../ui/button";

export const SuccessMessage: FC<SuccessMessageProps> = ({ onReset }) => (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white p-8 rounded-xl shadow-2xl text-center max-w-sm w-full"
        >
            <div className="text-green-500 text-6xl mb-4">
                {/* Checkmark Icon SVG */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Registration Complete!</h3>
            <p className="text-gray-600 mb-6">
                Thank you for registering. We are reviewing your application.
            </p>
            <Button
                onClick={onReset}
            >
                Close & Start Over
            </Button>
        </motion.div>
    </div>
);