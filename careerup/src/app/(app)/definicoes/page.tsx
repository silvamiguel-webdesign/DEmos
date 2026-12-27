import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/ui/display";
import { ActionForm, Field } from "@/components/ui/form";
import { PLANS } from "@/config/plans";
import { changePassword, deleteAccount, updateProfile } from "@/modules/account/actions";
import { requireUser } from "@/modules/auth/session";

export const metadata = { title: "Definições" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="max-w-2xl">
      <PageHeader title="Definições" description={`Conta criada com ${user.email}`} />
      <div className="space-y-5">
        <Panel title="Perfil">
          <ActionForm action={updateProfile} submit="Guardar perfil">
            <Field name="name" label="Nome" defaultValue={user.name} autoComplete="name" />
            <Field name="targetRole" label="Profissão que procuras" defaultValue={user.targetRole ?? ""} hint="Usada para preencher novos CVs e simulações." />
          </ActionForm>
        </Panel>
        <Panel title="Subscrição" action={<ButtonLink href="/subscricao" variant="outline" size="sm">Gerir</ButtonLink>}>
          <p className="text-muted">Tens o plano {PLANS[user.plan].name}.</p>
        </Panel>
        <Panel title="Palavra-passe">
          <ActionForm action={changePassword} submit="Alterar palavra-passe">
            <Field name="currentPassword" label="Palavra-passe atual" type="password" autoComplete="current-password" />
            <Field name="newPassword" label="Nova palavra-passe" type="password" autoComplete="new-password" hint="Pelo menos 10 caracteres." />
          </ActionForm>
        </Panel>
        <Panel title="Os teus dados">
          <p className="mb-4 text-muted">Descarrega um ficheiro JSON com tudo o que guardamos sobre ti.</p>
          <ButtonAnchor href="/api/conta/exportar" variant="outline">Descarregar dados</ButtonAnchor>
        </Panel>
        <Panel title="Eliminar conta">
          <p className="mb-5 text-muted">Apaga a conta, os CVs e as entrevistas, e cancela a subscrição de imediato. Não é possível recuperar nada depois.</p>
          <ActionForm action={deleteAccount} submit="Eliminar conta definitivamente" pendingLabel="A eliminar…" variant="danger">
            <Field name="password" label="Confirma com a tua palavra-passe" type="password" autoComplete="current-password" />
          </ActionForm>
        </Panel>
      </div>
    </div>
  );
}
