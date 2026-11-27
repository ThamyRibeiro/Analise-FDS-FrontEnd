"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertIcon, ShieldIcon, UsersIcon } from "@/components/ui/icons";
import { GlobalSpinner } from "@/components/ui/global-spinner";
import { UserDetailsModal } from "./user-details-modal";
import { Button } from "@/components/ui/button";
import { TableToolbar } from "@/components/layout/table-toolbar";
import { TablePanel } from "@/components/ui/table-panel";
import { listUsers } from "@/features/auth/services/auth-service";
import type { User } from "@/features/auth/types/auth";
import { ApiClientError } from "@/lib/api/api-error";

export function UsersList() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;
    listUsers()
      .then((data) => {
        if (active) setUsers(data);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (
          requestError instanceof ApiClientError &&
          requestError.status === 401
        ) {
          router.replace("/login?session=expired");
          return;
        }
        setError(
          requestError instanceof ApiClientError
            ? requestError.message
            : "Não foi possível carregar as contas.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router, attempt]);

  const filteredUsers = users.filter((user) =>
    user.email
      .toLocaleLowerCase("pt-BR")
      .includes(query.trim().toLocaleLowerCase("pt-BR")),
  );

  return (
    <section
      className="flex min-h-0 w-full flex-1 flex-col gap-3"
      aria-labelledby="users-title"
    >
      <h1 id="users-title" className="sr-only">
        Usuários
      </h1>
      <TableToolbar
        icon={UsersIcon}
        summary={
          isLoading ? (
            "Consultando contas..."
          ) : error ? (
            "Consulta indisponível"
          ) : (
            <>
              <strong className="text-[15px] font-semibold text-text">
                {filteredUsers.length}
              </strong>
              {query.trim() ? ` de ${users.length}` : ""}{" "}
              {users.length === 1 ? "registro" : "registros"}
            </>
          )
        }
        searchLabel="Buscar por e-mail"
        searchValue={query}
        onSearchChange={setQuery}
        isSearchDisabled={isLoading || Boolean(error)}
      />
      <TablePanel
        label="Lista de usuários"
        footer={
          <span className="flex items-center gap-2">
            <ShieldIcon className="size-3.5 shrink-0" />
            Senhas e dados de autenticação nunca são exibidos.
          </span>
        }
      >
        {isLoading ? (
          <GlobalSpinner message="Carregando usuários..." />
        ) : error ? (
          <div
            className="flex min-h-full flex-col items-center justify-center px-5 py-10 text-center"
            role="alert"
          >
            <AlertIcon className="size-7 shrink-0 text-danger" />
            <p className="mt-4 max-w-lg text-sm text-text-muted">{error}</p>
            <Button
              className="mt-5 shrink-0"
              variant="secondary"
              onClick={() => {
                setError(null);
                setIsLoading(true);
                setAttempt(attempt + 1);
              }}
            >
              Tentar novamente
            </Button>
          </div>
        ) : (
          <>
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">
                Contas cadastradas na plataforma
              </caption>
              <thead className="sticky top-0 z-10 border-b border-border bg-surface-subtle text-[11px] font-semibold text-text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Usuário
                  </th>
                  <th
                    scope="col"
                    className="hidden w-72 px-4 py-3 sm:table-cell"
                  >
                    Identificador
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    tabIndex={0}
                    title="Clique duas vezes para visualizar"
                    onDoubleClick={(event) => {
                      event.currentTarget.focus();
                      setSelectedUser(user);
                    }}
                    onKeyDown={(event) => {
                      if (
                        event.target === event.currentTarget &&
                        (event.key === "Enter" || event.key === " ")
                      ) {
                        event.preventDefault();
                        setSelectedUser(user);
                      }
                    }}
                    className="cursor-pointer outline-none hover:bg-accent-soft/30 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-xs font-semibold text-accent-strong"
                          aria-hidden="true"
                        >
                          {user.email[0].toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <button
                            type="button"
                            aria-label={`Visualizar usuário ${user.email}`}
                            onClick={() => setSelectedUser(user)}
                            className="break-all text-left text-[13px] font-medium text-text outline-none focus-visible:ring-2 focus-visible:ring-focus sm:pointer-events-none sm:hidden"
                          >
                            {user.email}
                          </button>
                          <p className="hidden break-all text-[13px] font-medium text-text sm:block">
                            {user.email}
                          </p>
                          <span className="mt-1 block break-all font-mono text-[10px] text-text-subtle sm:hidden">
                            <span className="sr-only">Identificador: </span>
                            {user.id}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="hidden break-all px-4 py-2.5 font-mono text-[11px] text-text-muted sm:table-cell">
                      {user.id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filteredUsers.length && (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <UsersIcon className="size-8 text-text-subtle" />
                <p className="mt-4 text-sm font-semibold text-text">
                  {query
                    ? "Nenhuma conta encontrada"
                    : "Nenhuma conta cadastrada"}
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  {query
                    ? "Tente buscar por outro e-mail."
                    : "As contas cadastradas aparecerão aqui."}
                </p>
              </div>
            )}
          </>
        )}
      </TablePanel>
      <UserDetailsModal
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
      />
    </section>
  );
}
