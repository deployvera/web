import { useState } from "react";
import { api, databaseReauthIntent, type ApiDeployment } from "../../../api/client";
import { DatabaseReauthDialog } from "../../databases/database-reauth";
import { CreateTokenDialog } from "./create-token-dialog";
import { toTokenError, type TokenError } from "./error-text";
import { RevealTokenDialog } from "./reveal-token-dialog";
import { DEFAULT_EXPIRY_DAYS, toCreateRequest, type CreateForm } from "./model";

type Step = "form" | "reauth" | "reveal";

const EMPTY_FORM: CreateForm = { name: "", deploymentIds: [], expiresInDays: DEFAULT_EXPIRY_DAYS, allowLogs: false };

/**
 * Oluşturma akışı: form → hesap yeniden doğrulaması → jetonu bir kez gösterme.
 * Üst bileşen akışı söktüğünde (kapat) düz metin jeton durumla birlikte yok olur.
 * Form penceresi (yerel <dialog>) üst katmanı kapladığı için yeniden doğrulama
 * penceresi açılırken sökülür; form durumu burada korunur.
 */
export function CreateTokenFlow({ projects, onCreated, onClose }: {
  projects: { loading: boolean; items: readonly Pick<ApiDeployment, "id" | "name">[] };
  onCreated: () => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<CreateForm>(EMPTY_FORM);
  const [error, setError] = useState<TokenError | null>(null);
  const [secret, setSecret] = useState<string | null>(null);

  if (step === "reveal" && secret !== null) return <RevealTokenDialog token={secret} onClose={onClose} />;

  if (step === "reauth") {
    return (
      <DatabaseReauthDialog
        purpose="security"
        intent={databaseReauthIntent.assistantTokenCreate()}
        onClose={() => setStep((current) => (current === "reauth" ? "form" : current))}
        onAuthorized={async (grant) => {
          try {
            const created = await api.createAssistantToken(toCreateRequest(form), grant);
            setSecret(created.token);
            setStep("reveal");
            onCreated();
          } catch (caught) {
            setError(toTokenError(caught));
            setStep("form");
          }
        }}
      />
    );
  }

  return (
    <CreateTokenDialog
      form={form}
      onChange={setForm}
      projects={projects}
      error={error}
      onClose={onClose}
      onSubmit={() => { setError(null); setStep("reauth"); }}
    />
  );
}
