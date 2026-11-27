import type { ReactNode } from "react";

export type ViewModalProps = {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  showFooter?: boolean;
};
