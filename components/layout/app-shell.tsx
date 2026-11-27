"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { UserMenu } from "@/components/layout/user-menu";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { logout } from "@/features/auth/services/auth-service";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { ApiClientError } from "@/lib/api/api-error";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/home";
  const isTablePage = pathname === "/usuarios";
  const router = useRouter();
  const { clearUser, hydrate, user } = useAuthStore();
  const [isLogoutConfirmationOpen, setIsLogoutConfirmationOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    void hydrate().catch((requestError: unknown) => {
      if (!isActive) return;
      if (requestError instanceof ApiClientError && requestError.status === 401) {
        clearUser();
        router.replace("/login?session=expired");
        router.refresh();
      }
    });
    return () => { isActive = false; };
  }, [clearUser, hydrate, router]);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      clearUser();
      setIsLogoutConfirmationOpen(false);
      router.replace("/login");
      router.refresh();
    } catch (requestError) {
      setLogoutError(requestError instanceof ApiClientError ? requestError.message : "Não foi possível encerrar a sessão. Tente novamente.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-dvh bg-background text-text">
      <a href="#main-content" className="sr-only fixed left-4 top-4 z-80 rounded-lg bg-primary p-3 text-white focus:not-sr-only">Ir para o conteúdo</a>
      <Header>
        <UserMenu email={user?.email} isLoggingOut={isLoggingOut} onLogout={() => { setLogoutError(null); setIsLogoutConfirmationOpen(true); }} />
      </Header>
      <Sidebar />
      <main
        id="main-content"
        tabIndex={-1}
        className={isHome
          ? "home-viewport px-4 pb-4 pt-20 outline-none sm:px-6 sm:pb-6 lg:px-8"
          : isTablePage
            ? "flex h-dvh flex-col px-2 pb-2 pt-18 outline-none sm:px-4 sm:pb-4 sm:pt-20"
            : "min-h-dvh px-2 pb-4 pt-18 outline-none sm:px-4 sm:pt-20"}
      >
        <div className={isTablePage ? "flex min-h-0 w-full flex-1 flex-col" : `w-full ${isHome ? "mx-auto h-full min-h-0 max-w-[1680px]" : ""}`}>{children}</div>
      </main>
      <ConfirmationDialog isOpen={isLogoutConfirmationOpen} title="Sair da conta?" description="Tem certeza que deseja sair? Você poderá entrar novamente com seu e-mail e senha." confirmLabel="Sim, sair" variant="destructive" isLoading={isLoggingOut} errorMessage={logoutError} onCancel={() => { if (!isLoggingOut) { setLogoutError(null); setIsLogoutConfirmationOpen(false); } }} onConfirm={handleLogout} />
    </div>
  );
}
