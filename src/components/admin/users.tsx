"use client";

import { useActionState, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Spinner from "react-bootstrap/Spinner";
import { Copy, KeyRound, UserPlus } from "lucide-react";
import { createUser, resetUserPassword, setUserActive, updateUserRole, type UserFormState } from "@/lib/actions/admin";
import { appRoles, roleLabels, type AppRole } from "@/lib/auth/permissions";
import { DataGrid } from "./data-table";
import { FormAlert, SelectInput, TextInput, submitNoReset } from "./fields";

type UserRow = { id: string; email: string; full_name: string | null; role: string; active: boolean; last_login_at: string | null; created_at: string };

const roleOptions = appRoles.map((r) => ({ value: r, label: roleLabels[r] }));

function TempPassword({ state }: { state: UserFormState }) {
  const [copied, setCopied] = useState(false);
  if (!state?.ok || !state.password) return null;
  return (
    <div className="alert alert-success">
      <div className="fw-semibold mb-2">{state.message}</div>
      <div className="small mb-2">
        Transmettez ce mot de passe temporaire à <strong>{state.email}</strong> par un canal sûr. Il ne sera plus affiché.
      </div>
      <div className="input-group">
        <input className="form-control font-monospace" readOnly value={state.password} aria-label="Mot de passe temporaire" />
        <Button
          variant="outline-success"
          onClick={() => {
            void navigator.clipboard?.writeText(state.password!);
            setCopied(true);
          }}
        >
          <Copy size={16} className="me-1" /> {copied ? "Copié" : "Copier"}
        </Button>
      </div>
    </div>
  );
}

export function CreateUserButton() {
  const [show, setShow] = useState(false);
  const [key, setKey] = useState(0);
  return (
    <>
      <Button
        variant="primary"
        className="d-inline-flex align-items-center gap-2"
        onClick={() => {
          setKey((k) => k + 1);
          setShow(true);
        }}
      >
        <UserPlus size={18} /> Nouveau compte
      </Button>
      <Modal show={show} onHide={() => setShow(false)} centered>
        <CreateUserModalBody key={key} onClose={() => setShow(false)} />
      </Modal>
    </>
  );
}

function CreateUserModalBody({ onClose }: { onClose: () => void }) {
  const [state, action, pending] = useActionState<UserFormState, FormData>(createUser, null);
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  return (
    <Form onSubmit={submitNoReset(action)} noValidate>
      <Modal.Header closeButton>
        <Modal.Title as="h2" className="h5">
          Nouveau compte
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {state?.ok ? (
          <TempPassword state={state} />
        ) : (
          <>
            <TextInput name="fullName" label="Nom complet" required error={e("fullName")} />
            <TextInput name="email" label="E-mail" type="email" required error={e("email")} />
            <SelectInput name="role" label="Rôle" defaultValue="commercial" options={roleOptions.filter((r) => r.value !== "client")} />
            <FormAlert state={state} />
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        {state?.ok ? (
          <Button onClick={onClose}>Terminé</Button>
        ) : (
          <>
            <Button variant="outline-secondary" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Spinner size="sm" className="me-2" /> : null}Créer le compte
            </Button>
          </>
        )}
      </Modal.Footer>
    </Form>
  );
}

function ResetPassword({ user }: { user: UserRow }) {
  const [show, setShow] = useState(false);
  const [state, action, pending] = useActionState<UserFormState, FormData>(resetUserPassword, null);
  return (
    <>
      <Button size="sm" variant="outline-secondary" onClick={() => setShow(true)} title="Réinitialiser le mot de passe">
        <KeyRound size={15} />
        <span className="visually-hidden">Réinitialiser le mot de passe de {user.email}</span>
      </Button>
      <Modal show={show} onHide={() => setShow(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5">
            Réinitialiser le mot de passe
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {state?.ok ? (
            <TempPassword state={state} />
          ) : (
            <p className="mb-0">
              Un nouveau mot de passe temporaire sera généré pour <strong>{user.email}</strong>. Toutes ses sessions seront fermées.
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          {state?.ok ? (
            <Button onClick={() => setShow(false)}>Terminé</Button>
          ) : (
            <Form onSubmit={submitNoReset(action)} className="d-flex gap-2">
              <input type="hidden" name="id" value={user.id} />
              <input type="hidden" name="email" value={user.email} />
              <Button variant="outline-secondary" onClick={() => setShow(false)}>
                Annuler
              </Button>
              <Button type="submit" variant="warning" disabled={pending}>
                {pending ? <Spinner size="sm" className="me-2" /> : null}Réinitialiser
              </Button>
            </Form>
          )}
        </Modal.Footer>
      </Modal>
    </>
  );
}

export function UsersTable({ users, selfId }: { users: UserRow[]; selfId: string }) {
  return (
    <DataGrid
      rows={users}
      order={[[0, "asc"]]}
      columns={[
        { key: "full_name", title: "Utilisateur", kind: "strong", sub: "email", priority: 1 },
        { key: "role", title: "Rôle", priority: 2 },
        { key: "active", title: "Statut", priority: 3 },
        { key: "last_login_at", title: "Dernière connexion", kind: "datetime", priority: 5 },
        { key: "id", title: "Actions", sortable: false, priority: 4, className: "text-end" },
      ]}
      extraSlots={{
        role: (row) => {
          const u = row as UserRow;
          if (u.id === selfId) return <span>{roleLabels[u.role as AppRole]} (vous)</span>;
          return (
            <form action={updateUserRole} className="d-flex gap-2">
              <input type="hidden" name="id" value={u.id} />
              <select name="role" defaultValue={u.role} className="form-select form-select-sm" style={{ minWidth: 190 }} aria-label={`Rôle de ${u.email}`}>
                {roleOptions.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <button className="btn btn-sm btn-outline-primary">OK</button>
            </form>
          );
        },
        active: (row) => {
          const u = row as UserRow;
          return u.active ? <span className="badge rounded-pill text-bg-success">Actif</span> : <span className="badge rounded-pill text-bg-secondary">Désactivé</span>;
        },
        id: (row) => {
          const u = row as UserRow;
          if (u.id === selfId) return <span className="small text-body-secondary">—</span>;
          return (
            <div className="d-inline-flex gap-2">
              <ResetPassword user={u} />
              <form action={setUserActive}>
                <input type="hidden" name="id" value={u.id} />
                <input type="hidden" name="active" value={u.active ? "false" : "true"} />
                <button className={`btn btn-sm ${u.active ? "btn-outline-danger" : "btn-outline-success"}`}>{u.active ? "Désactiver" : "Réactiver"}</button>
              </form>
            </div>
          );
        },
      }}
    />
  );
}
