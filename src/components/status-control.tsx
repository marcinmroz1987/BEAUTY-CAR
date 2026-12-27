import { Check, ChevronDown, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { STATUSES, STATUS_LABEL, type Appointment, type Status } from "@/lib/bookflow-data";
import { useBookflow } from "@/lib/bookflow-store";
import { cn } from "@/lib/utils";

export const STATUS_STYLE: Record<Status, string> = {
  zaplanowana: "bg-info-soft text-info border-info/25",
  w_trakcie: "bg-warning-soft text-warning border-warning/30",
  zakonczona: "bg-success-soft text-success border-success/25",
  anulowana: "bg-destructive-soft text-destructive border-destructive/25",
};

export const STATUS_DOT: Record<Status, string> = {
  zaplanowana: "bg-info",
  w_trakcie: "bg-warning",
  zakonczona: "bg-success",
  anulowana: "bg-destructive",
};

/** Plakietka statusu — kliknięcie otwiera listę statusów do zmiany. */
export function StatusBadge({ appointment }: { appointment: Appointment }) {
  const { setStatus } = useBookflow();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Status: ${STATUS_LABEL[appointment.status]}. Zmień status`}
          className={cn(
            "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold outline-hidden transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
            STATUS_STYLE[appointment.status],
          )}
        >
          <span className={cn("size-1.5 rounded-full", STATUS_DOT[appointment.status])} />
          {STATUS_LABEL[appointment.status]}
          <ChevronDown className="size-3 opacity-70" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Zmień status</DropdownMenuLabel>
        {STATUSES.map((s) => (
          <DropdownMenuItem key={s} onSelect={() => setStatus(appointment.id, s)} className="gap-2">
            <span className={cn("size-2 rounded-full", STATUS_DOT[s])} />
            {STATUS_LABEL[s]}
            {s === appointment.status && <Check className="ml-auto size-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Przycisk następnego kroku: jedno kliknięcie przesuwa wizytę dalej. */
export function NextStepButton({ appointment }: { appointment: Appointment }) {
  const { setStatus } = useBookflow();
  if (appointment.status === "zaplanowana") {
    return (
      <Button
        size="sm"
        variant="outline"
        className="h-9"
        onClick={() => setStatus(appointment.id, "w_trakcie")}
      >
        <Play className="size-3.5" /> Rozpocznij
      </Button>
    );
  }
  if (appointment.status === "w_trakcie") {
    return (
      <Button size="sm" className="h-9" onClick={() => setStatus(appointment.id, "zakonczona")}>
        <Check className="size-3.5" /> Zakończ
      </Button>
    );
  }
  return null;
}
