import { UserPlus, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDuration, formatPLN } from "@/lib/bookflow-data";
import { useBookflow } from "@/lib/bookflow-store";

const NO_RECORD = "none";

export function NewAppointmentDialog() {
  const {
    terms,
    today,
    clients,
    records,
    services,
    dialogOpen,
    dialogPrefill,
    closeNewAppointment,
    addClient,
    addRecord,
    addAppointment,
  } = useBookflow();

  const [isNew, setIsNew] = useState(false);
  const [clientId, setClientId] = useState("");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRecordTitle, setNewRecordTitle] = useState("");
  const [newRecordIdentifier, setNewRecordIdentifier] = useState("");
  const [recordId, setRecordId] = useState(NO_RECORD);
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const firstRecordOf = (id: string) => records.find((r) => r.clientId === id)?.id ?? NO_RECORD;

  useEffect(() => {
    if (!dialogOpen) return;
    const prefillClient = dialogPrefill.clientId ?? "";
    setIsNew(false);
    setClientId(prefillClient);
    setRecordId(prefillClient ? firstRecordOf(prefillClient) : NO_RECORD);
    setNewName("");
    setNewPhone("");
    setNewRecordTitle("");
    setNewRecordIdentifier("");
    setServiceId("");
    setDate(dialogPrefill.date ?? today);
    setTime("10:00");
    setNotes("");
    setError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogOpen]);

  const clientRecords = records.filter((r) => r.clientId === clientId);
  const service = services.find((s) => s.id === serviceId);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (isNew ? !newName.trim() || !newPhone.trim() : !clientId) {
      setError(
        isNew
          ? "Podaj imię i nazwisko oraz numer telefonu."
          : `Wybierz ${terms.clientAccusative} z listy.`,
      );
      return;
    }
    if (!serviceId) {
      setError("Wybierz usługę.");
      return;
    }
    if (!date || !time) {
      setError("Podaj datę i godzinę wizyty.");
      return;
    }

    let finalClientId = clientId;
    let finalRecordId: string | null = recordId === NO_RECORD ? null : recordId;
    let clientName = clients.find((c) => c.id === clientId)?.name ?? "";

    if (isNew) {
      const client = addClient({
        name: newName.trim(),
        phone: newPhone.trim(),
        email: "",
        notes: "",
      });
      finalClientId = client.id;
      clientName = client.name;
      finalRecordId = null;
      if (newRecordTitle.trim()) {
        const record = addRecord({
          clientId: client.id,
          title: newRecordTitle.trim(),
          identifier: newRecordIdentifier.trim() || "—",
          details: [],
          notes: "",
        });
        finalRecordId = record.id;
      }
    }

    addAppointment({
      clientId: finalClientId,
      recordId: finalRecordId,
      serviceId,
      date,
      time,
      notes: notes.trim(),
    });
    toast.success("Wizyta zapisana w kalendarzu", {
      description: `${clientName} · ${date} o ${time}`,
    });
    closeNewAppointment();
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={(open) => !open && closeNewAppointment()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nowa wizyta</DialogTitle>
          <DialogDescription>
            Tryb: {terms.modeLabel}. Wizyta trafi do kalendarza jako „Zaplanowana”.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={isNew ? "na-name" : "na-client"}>{terms.client}</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-primary"
                onClick={() => {
                  setIsNew((v) => !v);
                  setError("");
                }}
              >
                {isNew ? (
                  <>
                    <Users className="size-4" /> Wybierz z listy
                  </>
                ) : (
                  <>
                    <UserPlus className="size-4" /> {terms.newClient}
                  </>
                )}
              </Button>
            </div>
            {isNew ? (
              <div className="grid gap-3 rounded-lg border bg-muted/50 p-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="na-name" className="text-xs">
                    Imię i nazwisko
                  </Label>
                  <Input
                    id="na-name"
                    className="h-11 bg-card"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="np. Ewa Nowicka"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="na-phone" className="text-xs">
                    Telefon
                  </Label>
                  <Input
                    id="na-phone"
                    type="tel"
                    className="h-11 bg-card"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+48 600 000 000"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="na-rec-title" className="text-xs">
                    {terms.recordTitleLabel} (opcjonalnie)
                  </Label>
                  <Input
                    id="na-rec-title"
                    className="h-11 bg-card"
                    value={newRecordTitle}
                    onChange={(e) => setNewRecordTitle(e.target.value)}
                    placeholder={terms.recordTitlePlaceholder}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="na-rec-id" className="text-xs">
                    {terms.recordIdentifierLabel}
                  </Label>
                  <Input
                    id="na-rec-id"
                    className="h-11 bg-card"
                    value={newRecordIdentifier}
                    onChange={(e) => setNewRecordIdentifier(e.target.value)}
                    placeholder={terms.recordIdentifierPlaceholder}
                  />
                </div>
              </div>
            ) : (
              <Select
                value={clientId}
                onValueChange={(v) => {
                  setClientId(v);
                  setRecordId(firstRecordOf(v));
                }}
              >
                <SelectTrigger id="na-client" className="h-11">
                  <SelectValue placeholder={`Wybierz ${terms.clientAccusative}`} />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} · {c.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {!isNew && (
            <div className="grid gap-2">
              <Label htmlFor="na-record">{terms.record}</Label>
              <Select value={recordId} onValueChange={setRecordId} disabled={!clientId}>
                <SelectTrigger id="na-record" className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_RECORD}>{terms.noRecord}</SelectItem>
                  {clientRecords.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.title} ({r.identifier})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="na-service">{terms.service}</Label>
            <Select value={serviceId} onValueChange={setServiceId}>
              <SelectTrigger id="na-service" className="h-11">
                <SelectValue placeholder="Wybierz usługę" />
              </SelectTrigger>
              <SelectContent>
                {services.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} · {s.duration} min · {formatPLN(s.price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {service && (
              <p className="text-xs text-muted-foreground">
                Czas trwania: {formatDuration(service.duration)} · Cena: {formatPLN(service.price)}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="na-date">Data</Label>
              <Input
                id="na-date"
                type="date"
                className="h-11"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="na-time">Godzina</Label>
              <Input
                id="na-time"
                type="time"
                step={300}
                className="h-11"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="na-notes">Notatki</Label>
            <Textarea
              id="na-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Dodatkowe informacje do wizyty"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive-soft px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <DialogFooter className="gap-2 sm:space-x-0">
            <Button type="button" variant="outline" className="h-11" onClick={closeNewAppointment}>
              Anuluj
            </Button>
            <Button type="submit" className="h-11">
              Zapisz wizytę
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
