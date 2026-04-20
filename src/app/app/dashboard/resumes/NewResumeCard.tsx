import React from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import "./resume-card-hover.css";

interface NewResumeCardProps {
    onClick: () => void;
    t: any;
}

export const NewResumeCard = ({ onClick, t }: NewResumeCardProps) => {
    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={onClick}
        >
            <Card
                className={cn(
                    "group relative border border-dashed cursor-pointer transition-all duration-200 aspect-[210/297] flex flex-col overflow-hidden",
                    "hover:border-gray-400 hover:bg-gray-50",
                    "dark:hover:border-primary dark:hover:bg-primary/10"
                )}
            >
                {/* Semi-circle decorations */}
                <div className="hover-semicircle-tr">
                    <div className="semi-inner bg-gradient-to-bl from-primary/15 via-primary/8 to-transparent dark:from-primary/25 dark:via-primary/12" />
                </div>
                <div className="hover-semicircle-bl">
                    <div className="semi-inner bg-gradient-to-tr from-amber-400/15 via-amber-400/8 to-transparent dark:from-amber-400/20 dark:via-amber-400/10" />
                </div>

                <CardContent className="flex-1 p-0 text-center flex flex-col items-center justify-center relative z-[7]">
                    <div className="hover-card-content flex flex-col items-center justify-center">
                        <motion.div
                            className="mb-4 p-4 rounded-full bg-gray-100 dark:bg-primary/10"
                            whileHover={{ rotate: 90 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Plus className="h-8 w-8 text-gray-600 dark:text-primary" />
                        </motion.div>
                        <CardTitle className="text-xl text-gray-900 dark:text-gray-100 px-4">
                            {t("dashboard.resumes.newResume")}
                        </CardTitle>
                        <CardDescription className="mt-2 text-gray-600 dark:text-gray-400 px-4">
                            {t("dashboard.resumes.newResumeDescription")}
                        </CardDescription>
                    </div>
                </CardContent>

                {/* Hover overlay */}
                <div className="hover-overlay-content">
                    <div className="relative z-10 flex flex-col items-center gap-4">
                        <div className="sparkle-icon">
                            <svg className="w-10 h-10 text-primary/80 dark:text-primary" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41L12 0Z" />
                            </svg>
                        </div>
                        <span className="text-lg font-bold bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent dark:from-primary dark:to-violet-400">
                            {t("dashboard.resumes.createDialog.createNow")}
                        </span>
                        <div className="text-[11px] text-gray-400 dark:text-gray-500">
                            {t("dashboard.resumes.createDialog.startFromBlank")}
                        </div>
                    </div>
                </div>
            </Card>
        </motion.div>
    );
};
