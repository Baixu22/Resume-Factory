"use client";

import { useTranslations } from "@/i18n/compat/client";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogLiquidFooter,
} from "@/components/ui/alert-dialog";

interface ThemedAlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
}

const ThemeModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
}: ThemedAlertDialogProps) => {
  const t = useTranslations("themeModal.delete");

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("title")}
            <span className="px-1 font-semibold text-destructive">{title}</span>
          </AlertDialogTitle>
          <AlertDialogDescription>
            <>
              {t.raw("description").split("{title}")[0]}
              {t.raw("description").split("{title}")[1]}
            </>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogLiquidFooter
          variant="destructive"
          cancelText={t("cancelText")}
          actionText={t("confirmText")}
          onActionClick={onConfirm}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ThemeModal;
