import { authDestination, authHref } from "@/modules/auth/destination";
import { MemberPage } from "@/components/site/MemberPage";
import Link from "next/link";
import type { Metadata } from "next";
import { inputClass, primaryButtonClass } from "@/components/ui/form-classes";
import { isResetTokenFormat } from "@/lib/auth/reset-token";
import { AuthErrorBanner } from "@/components/auth/AuthErrorBanner";
import { resetPasswordAction } from "@/modules/auth/actions";
import { resolveAuthError } from "@/modules/auth/auth-errors";
import { PasswordInput } from "@/components/ui/PasswordInput";

export const metadata: Metadata = { title: "Nova senha" };

interface ResetPasswordPageProps {
  searchParams: Promise<{ next?: string; token?: string; error?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { next: rawNext, token, error: rawError } = await searchParams;
  const next = authDestination(rawNext);
  const error = resolveAuthError("resetPassword", rawError);
  // Shape check only — whether the token is real (and unexpired) is decided by
  // the server action, so this page never confirms a token's validity.
  const hasUsableToken = Boolean(token && isResetTokenFormat(token));

  return (
    <MemberPage title="Criar nova senha">

      {hasUsableToken ? (
        <>
          <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
            Escolha uma senha de no mínimo 8 caracteres. Ao concluir, todas as sessões abertas
            nesta conta serão encerradas.
          </p>

          {error && <AuthErrorBanner error={error} next={next} />}

          <form action={resetPasswordAction} className="mt-7 flex flex-col gap-4">
            {next && <input type="hidden" name="next" value={next} />}
            <input type="hidden" name="token" value={token} />
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Nova senha
              <PasswordInput
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Confirmar nova senha
              <PasswordInput
                name="passwordConfirm"
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClass}
              />
            </label>

            <button type="submit" className={primaryButtonClass}>
              Salvar nova senha
            </button>
          </form>
        </>
      ) : (
        <>
          <p className="mt-4 text-sm leading-6 text-[var(--color-muted)]">
            Este link de redefinição é inválido ou já expirou. Peça um novo para continuar.
          </p>
          <Link
            href={authHref("/forgot-password", next)}
            className="mt-7 inline-block font-bold text-[var(--color-primary)] hover:underline"
          >
            Solicitar novo link
          </Link>
        </>
      )}
    </MemberPage>
  );
}
