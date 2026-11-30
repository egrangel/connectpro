import type { Metadata } from "next";
import { MemberPage } from "@/components/site/MemberPage";
import { AuthErrorBanner } from "@/components/auth/AuthErrorBanner";
import { inputClass, primaryButtonClass } from "@/components/ui/form-classes";
import { requireUser } from "@/lib/auth/session";
import { changePasswordAction } from "@/modules/auth/actions";
import { resolveAuthError } from "@/modules/auth/auth-errors";
import { PasswordInput } from "@/components/ui/PasswordInput";

export const metadata: Metadata = { title: "Minha conta" };

interface AccountPageProps {
  searchParams: Promise<{ error?: string; saved?: string }>;
}

const labelClass = "flex flex-col gap-1.5 text-sm font-bold";

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const [user, { error: rawError, saved }] = await Promise.all([requireUser(), searchParams]);
  const error = resolveAuthError("changePassword", rawError);

  return (
    <MemberPage title="Minha conta">
      <p className="text-sm leading-6 text-[var(--color-muted)]">
        <span className="font-bold text-[var(--color-text)]">{user.displayName}</span>
        <br />
        {user.email}
      </p>

      <h2 className="mt-8 text-lg font-bold">Alterar senha</h2>
      <p className="mt-1 text-sm leading-6 text-[var(--color-muted)]">
        Use no mínimo 8 caracteres. Ao salvar, a conta sai de todos os outros aparelhos;
        este continua conectado.
      </p>

      {saved === "1" && !error && (
        <p
          role="status"
          className="mt-5 rounded-[var(--radius)] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
        >
          Senha alterada.
        </p>
      )}
      {error && <AuthErrorBanner error={error} />}

      <form action={changePasswordAction} className="mt-6 flex flex-col gap-4">
        {/* Lets password managers attach the new password to the right account. */}
        <input type="hidden" name="username" autoComplete="username" value={user.email} />
        <label className={labelClass}>
          Senha atual
          <PasswordInput
            name="currentPassword"
            required
            autoComplete="current-password"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Nova senha
          <PasswordInput
            name="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Confirmar nova senha
          <PasswordInput
            name="passwordConfirm"
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            className={inputClass}
          />
        </label>
        <button type="submit" className={primaryButtonClass}>
          Salvar nova senha
        </button>
      </form>
    </MemberPage>
  );
}
