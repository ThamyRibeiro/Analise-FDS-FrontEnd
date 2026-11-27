import Link from "next/link";
import { ThemeControl } from "@/components/layout/theme-control";
import { Logo } from "@/components/ui/logo";
import { DocumentArt } from "@/components/ui/document-art";
import { ShieldIcon } from "@/components/ui/icons";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-background lg:h-dvh lg:min-h-0 lg:grid-cols-[1fr_1.05fr] lg:overflow-hidden">
      <section className="relative hidden min-h-0 flex-col border-r border-border bg-surface lg:flex lg:p-6 xl:p-8">
        <div className="shrink-0">
          <Logo />
        </div>
        <div className="home-hero-background mt-5 flex min-h-0 flex-1 flex-col justify-center rounded-3xl border border-accent/15 p-6 xl:p-8">
          <DocumentArt className="mb-6" />
          <p className="text-xs font-semibold text-accent-strong">
            ABNT NBR 14725:2023
          </p>
          <h1 className="mt-3 max-w-md text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-text xl:text-[44px]">
            Mais clareza em cada evidência.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-text-muted">
            Da estrutura da FDS aos pontos que precisam de atenção. Reúna as
            informações para uma avaliação profissional bem fundamentada.
          </p>
          <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-text-subtle">
            <ShieldIcon className="size-4 text-accent-strong" />
            Seu documento não é armazenado.
          </div>
        </div>
        <p className="mt-4 shrink-0 text-[11px] text-text-subtle">
          Análise documental como apoio à decisão profissional.
        </p>
      </section>
      <section className="flex min-h-dvh flex-col lg:h-dvh lg:min-h-0 lg:overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Página inicial" className="lg:hidden">
            <Logo />
          </Link>
          <div className="ml-auto">
            <ThemeControl />
          </div>
        </header>
        <div className="flex min-h-0 flex-1 items-center justify-center px-5 py-6 sm:px-8 lg:py-4">
          {children}
        </div>
        <p className="shrink-0 pb-4 text-center text-[11px] text-text-subtle">
          Análise FDS · Verificação documental
        </p>
      </section>
    </main>
  );
}
