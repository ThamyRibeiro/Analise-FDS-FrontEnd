"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AlertIcon, ShieldIcon } from "@/components/ui/icons";
import { login, registerUser } from "@/features/auth/services/auth-service";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { ApiClientError } from "@/lib/api/api-error";

type AuthFormProps = {
  mode: "login" | "register";
  sessionExpired?: boolean;
  registrationCompleted?: boolean;
  nextPath?: string;
};

export function AuthForm({
  mode,
  sessionExpired = false,
  registrationCompleted = false,
  nextPath = "/home",
}: AuthFormProps) {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isLogin = mode === "login";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password.length < 3 || password.length > 128) {
      setError("A senha deve ter entre 3 e 128 caracteres.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isLogin) {
        const response = await login({ email, password });
        setUser(response.user);
        router.replace(nextPath.startsWith("/") ? nextPath : "/home");
        router.refresh();
      } else {
        await registerUser({ email, password });
        router.replace("/login?registered=1");
      }
    } catch (requestError) {
      setError(
        requestError instanceof ApiClientError
          ? requestError.message
          : "Não foi possível concluir a solicitação.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <p className="mb-3 text-sm font-semibold text-accent-strong">
          {isLogin ? "Acesso à plataforma" : "Nova conta"}
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-text sm:text-4xl">
          {isLogin ? "Entre para analisar" : "Crie seu acesso"}
        </h1>
        <p className="mt-3 leading-7 text-text-muted">
          {isLogin
            ? "Use suas credenciais para acessar o ambiente de análise."
            : "Cadastre um e-mail válido e uma senha para começar."}
        </p>
      </div>

      {sessionExpired && !error && (
        <div className="mb-5 flex gap-3 rounded-xl border border-warning/25 bg-warning-soft p-4 text-sm text-warning-strong">
          <AlertIcon className="mt-0.5 size-5 shrink-0" />
          Sua sessão expirou. Entre novamente para continuar.
        </div>
      )}

      {registrationCompleted && !error && (
        <div className="mb-5 flex gap-3 rounded-xl border border-success/25 bg-success-soft p-4 text-sm text-success">
          <ShieldIcon className="mt-0.5 size-5 shrink-0" />
          Cadastro concluído. Entre com suas credenciais para acessar a
          plataforma.
        </div>
      )}

      {error && (
        <div
          className="mb-5 flex gap-3 rounded-xl border border-danger/25 bg-danger-soft p-4 text-sm text-danger"
          role="alert"
        >
          <AlertIcon className="mt-0.5 size-5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-text">
            E-mail
          </span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="voce@empresa.com.br"
            className="h-12 w-full rounded-lg border border-border-strong bg-surface px-3.5 text-[15px] text-text outline-none placeholder:text-text-subtle focus:border-accent focus:ring-2 focus:ring-focus/30"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-text">
            Senha
          </span>
          <input
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            required
            minLength={3}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Digite sua senha"
            className="h-12 w-full rounded-lg border border-border-strong bg-surface px-3.5 text-[15px] text-text outline-none placeholder:text-text-subtle focus:border-accent focus:ring-2 focus:ring-focus/30"
          />
          {!isLogin && (
            <span className="mt-2 block text-xs text-text-subtle">
              Use entre 3 e 128 caracteres.
            </span>
          )}
        </label>

        <Button type="submit" className="h-12 w-full" disabled={isSubmitting}>
          {isSubmitting
            ? isLogin
              ? "Entrando..."
              : "Criando conta..."
            : isLogin
              ? "Entrar"
              : "Criar conta"}
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-text-muted">
        {isLogin ? "Ainda não tem acesso?" : "Já possui uma conta?"}{" "}
        <Link
          href={isLogin ? "/cadastro" : "/login"}
          className="font-semibold text-accent-strong outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus"
        >
          {isLogin ? "Criar conta" : "Entrar"}
        </Link>
      </p>
    </div>
  );
}
