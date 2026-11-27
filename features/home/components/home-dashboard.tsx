"use client";

import Link from "next/link";
import {
  ChevronIcon,
  ReportIcon,
  ShieldIcon,
  UsersIcon,
} from "@/components/ui/icons";
import { DocumentArt } from "@/components/ui/document-art";
import { NavigationCard } from "@/components/ui/navigation-card";
import { useAuthStore } from "@/features/auth/stores/auth-store";

export function HomeDashboard() {
  const user = useAuthStore((state) => state.user);
  const name = user?.email.split("@")[0];

  return (
    <div className="home-content">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-text sm:text-2xl">
            {name ? `Olá, ${name}.` : "Bem-vindo à Análise FDS."}
          </h1>
          <p className="home-subtitle mt-1 text-sm text-text-muted">
            Seu espaço para uma leitura mais criteriosa.
          </p>
        </div>
        <span className="hidden shrink-0 items-center gap-2 text-xs text-text-subtle sm:flex">
          <ShieldIcon className="size-4 text-accent-strong" /> Análise
          documental
        </span>
      </div>

      <div className="home-stage">
        <section className="home-hero home-hero-background relative flex flex-col justify-center rounded-2xl border border-accent/20 p-5 sm:p-7 lg:p-9">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-accent-strong">
              <ReportIcon className="size-4" /> ABNT NBR 14725:2023
            </span>
            <h2 className="home-hero-title mt-4 max-w-sm text-[28px] font-semibold leading-[1.14] tracking-[-0.035em] text-text sm:text-4xl lg:text-[42px]">
              Do documento à evidência.
            </h2>
            <p className="home-secondary mt-4 max-w-[30ch] text-sm leading-6 text-text-muted">
              Uma visão organizada da FDS para apoiar cada etapa da sua
              avaliação.
            </p>
            <div className="home-hero-meta mt-5 flex flex-wrap gap-2 text-[11px] font-medium text-text-muted sm:mt-6">
              <span className="rounded-md border border-border bg-surface/70 px-2.5 py-1">
                16 seções
              </span>
              <span className="rounded-md border border-border bg-surface/70 px-2.5 py-1">
                Até 100 páginas
              </span>
              <span className="rounded-md border border-border bg-surface/70 px-2.5 py-1">
                PDF até 50 MiB
              </span>
            </div>
          </div>
          <div className="home-secondary pointer-events-none absolute bottom-8 right-8 hidden opacity-65 xl:block">
            <DocumentArt />
          </div>
        </section>

        <section className="home-accesses" aria-label="Acessos rápidos">
          <NavigationCard
            href="/analises"
            title="Analisar FDS"
            description="Envie um documento e consulte achados, seções e evidências."
            action="Começar uma análise"
            icon={ReportIcon}
          />
          <NavigationCard
            href="/usuarios"
            title="Usuários"
            description="Consulte as contas cadastradas na plataforma."
            action="Ver contas"
            icon={UsersIcon}
            tone="cyan"
          />
        </section>
      </div>

      <div className="home-support flex items-center gap-3 rounded-xl border border-border bg-surface/60 px-4 py-3 text-xs text-text-muted sm:px-5">
        <ShieldIcon className="size-5 shrink-0 text-module-privacy" />
        <p className="flex-1">
          <strong className="font-semibold text-text">
            Apoio à decisão profissional.
          </strong>
          <span className="home-support-detail">
            {" "}
            O PDF e o resultado não são armazenados. Revise as evidências antes
            de concluir.
          </span>
        </p>
        <Link
          href="/analises"
          className="hidden shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 font-semibold text-accent-strong outline-none hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-focus sm:flex"
        >
          Abrir análise
          <ChevronIcon className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
