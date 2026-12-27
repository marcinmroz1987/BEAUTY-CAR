import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  buildSeed,
  TERMS,
  toDateKey,
  type Appointment,
  type Client,
  type Mode,
  type RecordCard,
  type Service,
  type Status,
  type Terms,
} from "./bookflow-data";

export interface NewAppointmentPrefill {
  clientId?: string;
  date?: string;
}

interface BookflowContextValue {
  ready: boolean;
  mode: Mode;
  setMode: (mode: Mode) => void;
  terms: Terms;
  today: string;
  clients: Client[];
  records: RecordCard[];
  services: Service[];
  appointments: Appointment[];
  getClient: (id: string) => Client | undefined;
  getRecord: (id: string | null) => RecordCard | undefined;
  getService: (id: string) => Service | undefined;
  addClient: (input: Omit<Client, "id" | "mode">) => Client;
  addRecord: (input: Omit<RecordCard, "id" | "mode">) => RecordCard;
  addService: (input: Omit<Service, "id" | "mode">) => Service;
  updateService: (id: string, input: Omit<Service, "id" | "mode">) => void;
  addAppointment: (input: Omit<Appointment, "id" | "mode" | "status">) => Appointment;
  setStatus: (id: string, status: Status) => void;
  dialogOpen: boolean;
  dialogPrefill: NewAppointmentPrefill;
  openNewAppointment: (prefill?: NewAppointmentPrefill) => void;
  closeNewAppointment: () => void;
}

const BookflowContext = createContext<BookflowContextValue | null>(null);

const MODE_KEY = "bookflow-mode";

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function BookflowProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [mode, setModeState] = useState<Mode>("beauty");
  const [today, setToday] = useState("");
  const [allClients, setClients] = useState<Client[]>([]);
  const [allRecords, setRecords] = useState<RecordCard[]>([]);
  const [allServices, setServices] = useState<Service[]>([]);
  const [allAppointments, setAppointments] = useState<Appointment[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogPrefill, setDialogPrefill] = useState<NewAppointmentPrefill>({});

  // Dane przykładowe zależą od dzisiejszej daty, więc powstają dopiero w przeglądarce.
  useEffect(() => {
    const now = new Date();
    const seed = buildSeed(now);
    setClients(seed.clients);
    setRecords(seed.records);
    setServices(seed.services);
    setAppointments(seed.appointments);
    setToday(toDateKey(now));
    const saved = window.localStorage.getItem(MODE_KEY);
    if (saved === "auto" || saved === "beauty") setModeState(saved);
    setReady(true);
  }, []);

  const setMode = useCallback((next: Mode) => {
    setModeState(next);
    window.localStorage.setItem(MODE_KEY, next);
  }, []);

  const clients = useMemo(() => allClients.filter((c) => c.mode === mode), [allClients, mode]);
  const records = useMemo(() => allRecords.filter((r) => r.mode === mode), [allRecords, mode]);
  const services = useMemo(() => allServices.filter((s) => s.mode === mode), [allServices, mode]);
  const appointments = useMemo(
    () => allAppointments.filter((a) => a.mode === mode),
    [allAppointments, mode],
  );

  const value = useMemo<BookflowContextValue>(() => {
    return {
      ready,
      mode,
      setMode,
      terms: TERMS[mode],
      today,
      clients,
      records,
      services,
      appointments,
      getClient: (id) => allClients.find((c) => c.id === id),
      getRecord: (id) => (id ? allRecords.find((r) => r.id === id) : undefined),
      getService: (id) => allServices.find((s) => s.id === id),
      addClient: (input) => {
        const client: Client = { ...input, id: newId("c"), mode };
        setClients((prev) => [...prev, client]);
        return client;
      },
      addRecord: (input) => {
        const record: RecordCard = { ...input, id: newId("r"), mode };
        setRecords((prev) => [...prev, record]);
        return record;
      },
      addService: (input) => {
        const service: Service = { ...input, id: newId("s"), mode };
        setServices((prev) => [...prev, service]);
        return service;
      },
      updateService: (id, input) => {
        setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...input } : s)));
      },
      addAppointment: (input) => {
        const appointment: Appointment = {
          ...input,
          id: newId("a"),
          mode,
          status: "zaplanowana",
        };
        setAppointments((prev) => [...prev, appointment]);
        return appointment;
      },
      setStatus: (id, status) => {
        setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      },
      dialogOpen,
      dialogPrefill,
      openNewAppointment: (prefill) => {
        setDialogPrefill(prefill ?? {});
        setDialogOpen(true);
      },
      closeNewAppointment: () => setDialogOpen(false),
    };
  }, [
    ready,
    mode,
    setMode,
    today,
    clients,
    records,
    services,
    appointments,
    allClients,
    allRecords,
    allServices,
    dialogOpen,
    dialogPrefill,
  ]);

  return <BookflowContext.Provider value={value}>{children}</BookflowContext.Provider>;
}

export function useBookflow(): BookflowContextValue {
  const ctx = useContext(BookflowContext);
  if (!ctx) throw new Error("useBookflow musi być użyty wewnątrz BookflowProvider");
  return ctx;
}
