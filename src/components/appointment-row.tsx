import { format, parseISO } from "date-fns";
import { pl } from "date-fns/locale";
import { Clock } from "lucide-react";
import { NextStepButton, StatusBadge } from "@/components/status-control";
import { endTime, formatDuration, formatPLN, type Appointment } from "@/lib/bookflow-data";
import { useBookflow } from "@/lib/bookflow-store";
import { cn } from "@/lib/utils";

export function AppointmentRow({
  appointment,
  showDate = false,
  showClient = true,
}: {
  appointment: Appointment;
  showDate?: boolean;
  showClient?: boolean;
}) {
  const { getClient, getRecord, getService } = useBookflow();
  const client = getClient(appointment.clientId);
  const service = getService(appointment.serviceId);
  const record = getRecord(appointment.recordId);
  const cancelled = appointment.status === "anulowana";

  return (
    <li
      data-testid="appointment-row"
      className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="w-16 shrink-0 text-sm">
          {showDate && (
            <div className="text-xs font-medium text-muted-foreground">
              {format(parseISO(appointment.date), "d MMM", { locale: pl })}
            </div>
          )}
          <div className="font-semibold tabular-nums">{appointment.time}</div>
          <div className="text-xs tabular-nums text-muted-foreground">
            {service ? endTime(appointment.time, service.duration) : ""}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div
            className={cn(
              "truncate font-semibold",
              cancelled && "text-muted-foreground line-through",
            )}
          >
            {showClient ? (client?.name ?? "—") : (service?.name ?? "—")}
          </div>
          <div className="truncate text-sm text-muted-foreground">
            {showClient ? (service?.name ?? "—") : null}
            {record && (
              <span>
                {showClient ? " · " : ""}
                {record.title} ({record.identifier})
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            {service && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" /> {formatDuration(service.duration)}
              </span>
            )}
            {service && (
              <span className="font-medium text-foreground">{formatPLN(service.price)}</span>
            )}
            {appointment.notes && <span className="truncate italic">{appointment.notes}</span>}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pl-19 sm:pl-0">
        <NextStepButton appointment={appointment} />
        <StatusBadge appointment={appointment} />
      </div>
    </li>
  );
}
