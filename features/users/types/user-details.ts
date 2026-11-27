import type { User } from "@/features/auth/types/auth";

export type UserDetailsModalProps = { user: User | null; onClose: () => void };
