export function formatTicketNumber(ticket: {
  number: number | string;
  department?: string | null;
  created_at?: string | null;
}): string {
  const num = Number(ticket.number || 0);
  const dt = ticket.created_at ? new Date(ticket.created_at) : new Date();
  const valid = !Number.isNaN(dt.getTime()) ? dt : new Date();
  const yy = String(valid.getUTCFullYear()).slice(-2);
  const mm = String(valid.getUTCMonth() + 1).padStart(2, "0");
  const dept =
    { TECHNICAL: "10", BILLING: "20", SALES: "30" }[
      String(ticket.department || "").toUpperCase()
    ] || "50";
  const seq = String(100 + Math.max(1, num)).padStart(4, "0");
  return `#${yy}${mm}-${dept}-${seq}`;
}
