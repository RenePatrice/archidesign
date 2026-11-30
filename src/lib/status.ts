export const quoteStatuses = [
  { value: "nouveau", label: "Nouvelle demande", tone: "terracotta" },
  { value: "en_cours", label: "En cours d’étude", tone: "olive" },
  { value: "devis_envoye", label: "Devis envoyé", tone: "olive" },
  { value: "accepte", label: "Devis accepté", tone: "dark" },
  { value: "refuse", label: "Non retenu", tone: "sable" },
  { value: "archive", label: "Archivée", tone: "sable" },
] as const;

export type QuoteStatus = (typeof quoteStatuses)[number]["value"];

export function quoteStatusLabel(value: string) {
  return quoteStatuses.find((s) => s.value === value)?.label ?? value;
}

export function quoteStatusTone(value: string) {
  return quoteStatuses.find((s) => s.value === value)?.tone ?? "sable";
}

export const messageStatuses = [
  { value: "nouveau", label: "Nouveau" },
  { value: "lu", label: "Lu" },
  { value: "traite", label: "Traité" },
  { value: "archive", label: "Archivé" },
] as const;

export type MessageStatus = (typeof messageStatuses)[number]["value"];

export function messageStatusLabel(value: string) {
  return messageStatuses.find((s) => s.value === value)?.label ?? value;
}
