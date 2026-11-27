import { ViewModal } from "@/components/ui/view-modal";
import type { UserDetailsModalProps } from "../types/user-details";

export function UserDetailsModal({ user, onClose }: UserDetailsModalProps) {
  return (
    <ViewModal
      isOpen={user !== null}
      title="Visualizar usuário"
      onClose={onClose}
    >
      {user && (
        <div>
          <div className="mb-6 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-xl border border-primary/20 bg-accent-soft text-lg font-semibold text-accent-strong"
            >
              {user.email[0].toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text">Dados da conta</p>
              <p className="mt-1 text-xs text-text-subtle">Somente leitura</p>
            </div>
          </div>
          <dl className="space-y-4">
            <div>
              <dt className="mb-2 text-xs font-medium text-text-muted">
                E-mail
              </dt>
              <dd className="break-all rounded-lg border border-border bg-background px-3.5 py-3 text-sm text-text">
                {user.email}
              </dd>
            </div>
            <div>
              <dt className="mb-2 text-xs font-medium text-text-muted">
                Identificador
              </dt>
              <dd className="break-all rounded-lg border border-border bg-background px-3.5 py-3 text-xs leading-5 text-text-muted">
                {user.id}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </ViewModal>
  );
}
