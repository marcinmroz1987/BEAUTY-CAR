import { addDays, format } from "date-fns";

export type Mode = "beauty" | "auto";

export const STATUSES = ["zaplanowana", "w_trakcie", "zakonczona", "anulowana"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  zaplanowana: "Zaplanowana",
  w_trakcie: "W trakcie",
  zakonczona: "Zakończona",
  anulowana: "Anulowana",
};

export interface Client {
  id: string;
  mode: Mode;
  name: string;
  phone: string;
  email: string;
  notes: string;
}

export interface RecordCard {
  id: string;
  mode: Mode;
  clientId: string;
  /** Auto: marka i model. Beauty: nazwa karty. */
  title: string;
  /** Auto: nr rejestracyjny. Beauty: numer karty. */
  identifier: string;
  details: { label: string; value: string }[];
  notes: string;
}

export interface Service {
  id: string;
  mode: Mode;
  name: string;
  category: string;
  duration: number;
  price: number;
}

export interface Appointment {
  id: string;
  mode: Mode;
  clientId: string;
  recordId: string | null;
  serviceId: string;
  date: string;
  time: string;
  status: Status;
  notes: string;
}

export interface Terms {
  modeLabel: string;
  client: string;
  clientAccusative: string;
  newClient: string;
  clientNotes: string;
  clientNotesPlaceholder: string;
  service: string;
  record: string;
  recordsNav: string;
  recordsShort: string;
  recordsTitle: string;
  recordsSubtitle: string;
  addRecord: string;
  recordTitleLabel: string;
  recordTitlePlaceholder: string;
  recordIdentifierLabel: string;
  recordIdentifierPlaceholder: string;
  recordDetailALabel: string;
  recordDetailAPlaceholder: string;
  recordDetailBLabel: string;
  recordDetailBPlaceholder: string;
  noRecord: string;
}

export const TERMS: Record<Mode, Terms> = {
  beauty: {
    modeLabel: "Salon Beauty",
    client: "Klientka",
    clientAccusative: "klientkę",
    newClient: "Nowa klientka",
    clientNotes: "Alergie i uwagi",
    clientNotesPlaceholder: "np. alergia na amoniak, wrażliwa skóra głowy",
    service: "Zabieg / Usługa",
    record: "Karta klientki",
    recordsNav: "Karty Klienta",
    recordsShort: "Karty",
    recordsTitle: "Karty Klienta",
    recordsSubtitle: "Typ włosów i cery, receptury oraz przeciwwskazania przypisane do klientek.",
    addRecord: "Dodaj kartę",
    recordTitleLabel: "Nazwa karty",
    recordTitlePlaceholder: "np. Włosy i koloryzacja",
    recordIdentifierLabel: "Numer karty",
    recordIdentifierPlaceholder: "np. K-0107",
    recordDetailALabel: "Typ włosów",
    recordDetailAPlaceholder: "np. cienkie, farbowane",
    recordDetailBLabel: "Typ cery",
    recordDetailBPlaceholder: "np. mieszana, wrażliwa",
    noRecord: "Bez karty",
  },
  auto: {
    modeLabel: "Warsztat Samochodowy",
    client: "Klient",
    clientAccusative: "klienta",
    newClient: "Nowy klient",
    clientNotes: "Uwagi o pojeździe",
    clientNotesPlaceholder: "np. auto flotowe, faktura na firmę",
    service: "Naprawa / Usługa",
    record: "Pojazd (Nr rej. / VIN)",
    recordsNav: "Pojazdy",
    recordsShort: "Pojazdy",
    recordsTitle: "Pojazdy",
    recordsSubtitle:
      "Kartoteka pojazdów z numerem rejestracyjnym, VIN i historią przypisaną do klientów.",
    addRecord: "Dodaj pojazd",
    recordTitleLabel: "Marka i model",
    recordTitlePlaceholder: "np. Škoda Octavia III 2.0 TDI",
    recordIdentifierLabel: "Nr rejestracyjny",
    recordIdentifierPlaceholder: "np. WA 4821K",
    recordDetailALabel: "VIN",
    recordDetailAPlaceholder: "17 znaków",
    recordDetailBLabel: "Przebieg",
    recordDetailBPlaceholder: "np. 148 000 km",
    noRecord: "Bez pojazdu",
  },
};

export interface Seed {
  clients: Client[];
  records: RecordCard[];
  services: Service[];
  appointments: Appointment[];
}

export function toDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function formatPLN(amount: number): string {
  return `${new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 2 }).format(amount)} zł`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} godz.` : `${h} godz. ${m} min`;
}

export function endTime(time: string, duration: number): string {
  const [h, m] = time.split(":");
  const total = Number(h ?? 0) * 60 + Number(m ?? 0) + duration;
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/** Szacowany przychód: suma cen usług dla wizyt, które nie zostały anulowane. */
export function estimateRevenue(appointments: Appointment[], services: Service[]): number {
  const prices = new Map(services.map((s) => [s.id, s.price]));
  return appointments
    .filter((a) => a.status !== "anulowana")
    .reduce((sum, a) => sum + (prices.get(a.serviceId) ?? 0), 0);
}

export function countByStatus(appointments: Appointment[]): Record<Status, number> {
  const counts: Record<Status, number> = {
    zaplanowana: 0,
    w_trakcie: 0,
    zakonczona: 0,
    anulowana: 0,
  };
  for (const a of appointments) counts[a.status] += 1;
  return counts;
}

export function sortByDateTime(appointments: Appointment[]): Appointment[] {
  return [...appointments].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
  );
}

export function buildSeed(today: Date): Seed {
  const d = (offset: number) => toDateKey(addDays(today, offset));

  const clients: Client[] = [
    {
      id: "bc1",
      mode: "beauty",
      name: "Anna Kowalska",
      phone: "+48 601 234 567",
      email: "anna.kowalska@example.com",
      notes: "Alergia na amoniak — tylko farby bez amoniaku.",
    },
    {
      id: "bc2",
      mode: "beauty",
      name: "Katarzyna Wiśniewska",
      phone: "+48 602 345 678",
      email: "k.wisniewska@example.com",
      notes: "Wrażliwa skóra głowy, prosi o delikatne szampony.",
    },
    {
      id: "bc3",
      mode: "beauty",
      name: "Magdalena Wójcik",
      phone: "+48 603 456 789",
      email: "magda.wojcik@example.com",
      notes: "Uczulenie na lateks — rękawiczki nitrylowe.",
    },
    {
      id: "bc4",
      mode: "beauty",
      name: "Joanna Kamińska",
      phone: "+48 604 567 890",
      email: "joanna.kaminska@example.com",
      notes: "Brak przeciwwskazań. Lubi kawę z mlekiem owsianym.",
    },
    {
      id: "bc5",
      mode: "beauty",
      name: "Aleksandra Lewandowska",
      phone: "+48 605 678 901",
      email: "ola.lewandowska@example.com",
      notes: "Cera naczynkowa, unikać mocnych peelingów.",
    },
    {
      id: "bc6",
      mode: "beauty",
      name: "Monika Zielińska",
      phone: "+48 606 789 012",
      email: "monika.zielinska@example.com",
      notes: "W ciąży — bez zabiegów z retinolem.",
    },
    {
      id: "ac1",
      mode: "auto",
      name: "Piotr Nowak",
      phone: "+48 501 111 222",
      email: "piotr.nowak@example.com",
      notes: "Auto po kolizji z 2022 r., lakierowany lewy błotnik.",
    },
    {
      id: "ac2",
      mode: "auto",
      name: "Tomasz Szymański",
      phone: "+48 502 222 333",
      email: "t.szymanski@example.com",
      notes: "Instalacja LPG, przegląd butli do końca roku.",
    },
    {
      id: "ac3",
      mode: "auto",
      name: "Marek Dąbrowski",
      phone: "+48 503 333 444",
      email: "marek.dabrowski@example.com",
      notes: "Prosi o telefon przed każdą dodatkową naprawą.",
    },
    {
      id: "ac4",
      mode: "auto",
      name: "Krzysztof Kozłowski",
      phone: "+48 504 444 555",
      email: "k.kozlowski@example.com",
      notes: "Auto służbowe — faktura VAT na firmę.",
    },
    {
      id: "ac5",
      mode: "auto",
      name: "Agnieszka Jankowska",
      phone: "+48 505 555 666",
      email: "a.jankowska@example.com",
      notes: "Zostawia auto rano, odbiór po 16:00.",
    },
    {
      id: "ac6",
      mode: "auto",
      name: "Paweł Mazur (Trans-Bud)",
      phone: "+48 506 666 777",
      email: "flota@trans-bud.example.com",
      notes: "Flota 3 aut dostawczych, rozliczenie zbiorcze na koniec miesiąca.",
    },
  ];

  const records: RecordCard[] = [
    {
      id: "br1",
      mode: "beauty",
      clientId: "bc1",
      title: "Włosy i koloryzacja",
      identifier: "K-0101",
      details: [
        { label: "Typ włosów", value: "Cienkie, farbowane, średnia porowatość" },
        { label: "Typ cery", value: "Mieszana" },
        { label: "Receptura", value: "7.1 + 8.0 (1:1), oksydant 6%" },
      ],
      notes: "Farby wyłącznie bez amoniaku. Test uczuleniowy wykonany.",
    },
    {
      id: "br2",
      mode: "beauty",
      clientId: "bc2",
      title: "Włosy i pielęgnacja",
      identifier: "K-0102",
      details: [
        { label: "Typ włosów", value: "Grube, kręcone, wysoka porowatość" },
        { label: "Typ cery", value: "Sucha, wrażliwa" },
        { label: "Pielęgnacja", value: "Metoda OMO, maski emolientowe" },
      ],
      notes: "Skóra głowy reaguje na SLS.",
    },
    {
      id: "br3",
      mode: "beauty",
      clientId: "bc3",
      title: "Dłonie i stopy",
      identifier: "K-0103",
      details: [
        { label: "Płytka paznokcia", value: "Cienka, łamliwa" },
        { label: "Typ cery", value: "Normalna" },
        { label: "Ulubione kolory", value: "Nude, czerwień klasyczna" },
      ],
      notes: "Uczulenie na lateks.",
    },
    {
      id: "br4",
      mode: "beauty",
      clientId: "bc4",
      title: "Włosy i koloryzacja",
      identifier: "K-0104",
      details: [
        { label: "Typ włosów", value: "Proste, naturalne, niska porowatość" },
        { label: "Typ cery", value: "Tłusta" },
        { label: "Receptura", value: "Balayage: rozjaśniacz 9 ton + toner 9.13" },
      ],
      notes: "Odświeżenie tonu co 8 tygodni.",
    },
    {
      id: "br5",
      mode: "beauty",
      clientId: "bc5",
      title: "Twarz i kosmetologia",
      identifier: "K-0105",
      details: [
        { label: "Typ cery", value: "Naczynkowa, odwodniona" },
        { label: "Typ włosów", value: "Średnie, falowane" },
        { label: "Plan zabiegów", value: "Oczyszczanie wodorowe co 4 tygodnie" },
      ],
      notes: "Bez kwasów powyżej 10%.",
    },
    {
      id: "br6",
      mode: "beauty",
      clientId: "bc6",
      title: "Brwi i rzęsy",
      identifier: "K-0106",
      details: [
        { label: "Typ cery", value: "Normalna" },
        { label: "Typ włosów", value: "Cienkie, blond" },
        { label: "Henna", value: "Brąz średni, 10 min" },
      ],
      notes: "Ciąża — bez retinolu i mocnych kwasów.",
    },
    {
      id: "ar1",
      mode: "auto",
      clientId: "ac1",
      title: "Škoda Octavia III 2.0 TDI",
      identifier: "WA 4821K",
      details: [
        { label: "VIN", value: "TMBJG7NE5G0123456" },
        { label: "Rok produkcji", value: "2016" },
        { label: "Przebieg", value: "187 400 km" },
      ],
      notes: "Olej 5W-30 Longlife, 4,6 l. Rozrząd wymieniony przy 150 tys. km.",
    },
    {
      id: "ar2",
      mode: "auto",
      clientId: "ac2",
      title: "Opel Astra J 1.4 Turbo LPG",
      identifier: "KR 7H392",
      details: [
        { label: "VIN", value: "W0LPE6EC2D1098765" },
        { label: "Rok produkcji", value: "2013" },
        { label: "Przebieg", value: "214 900 km" },
      ],
      notes: "Instalacja LPG BRC, filtr gazu co 15 tys. km.",
    },
    {
      id: "ar3",
      mode: "auto",
      clientId: "ac3",
      title: "Volkswagen Passat B8 2.0 TSI",
      identifier: "PO 5NV81",
      details: [
        { label: "VIN", value: "WVWZZZ3CZJE204518" },
        { label: "Rok produkcji", value: "2018" },
        { label: "Przebieg", value: "121 300 km" },
      ],
      notes: "Skrzynia DSG — wymiana oleju zalecana przy 130 tys. km.",
    },
    {
      id: "ar4",
      mode: "auto",
      clientId: "ac4",
      title: "Toyota Corolla 1.8 Hybrid",
      identifier: "GD 2261X",
      details: [
        { label: "VIN", value: "SB1Z93BE50E167342" },
        { label: "Rok produkcji", value: "2021" },
        { label: "Przebieg", value: "68 750 km" },
      ],
      notes: "Na gwarancji producenta — tylko części OEM.",
    },
    {
      id: "ar5",
      mode: "auto",
      clientId: "ac5",
      title: "Renault Clio IV 0.9 TCe",
      identifier: "WR 93127",
      details: [
        { label: "VIN", value: "VF15R0G0H52876410" },
        { label: "Rok produkcji", value: "2015" },
        { label: "Przebieg", value: "142 080 km" },
      ],
      notes: "Stuki z przedniego zawieszenia — do obserwacji.",
    },
    {
      id: "ar6",
      mode: "auto",
      clientId: "ac6",
      title: "Fiat Ducato 2.3 MultiJet",
      identifier: "WGM 4K55",
      details: [
        { label: "VIN", value: "ZFA25000002741906" },
        { label: "Rok produkcji", value: "2019" },
        { label: "Przebieg", value: "236 500 km" },
      ],
      notes: "Auto dostawcze, przeglądy co 30 tys. km.",
    },
    {
      id: "ar7",
      mode: "auto",
      clientId: "ac6",
      title: "Mercedes-Benz Sprinter 316 CDI",
      identifier: "WGM 8T12",
      details: [
        { label: "VIN", value: "WDB9066331S512784" },
        { label: "Rok produkcji", value: "2020" },
        { label: "Przebieg", value: "198 200 km" },
      ],
      notes: "Zabudowa kontenerowa, winda załadunkowa.",
    },
  ];

  const services: Service[] = [
    {
      id: "bs1",
      mode: "beauty",
      name: "Strzyżenie damskie z modelowaniem",
      category: "Fryzjerstwo",
      duration: 45,
      price: 120,
    },
    {
      id: "bs2",
      mode: "beauty",
      name: "Koloryzacja jednolita",
      category: "Fryzjerstwo",
      duration: 120,
      price: 280,
    },
    {
      id: "bs3",
      mode: "beauty",
      name: "Balayage",
      category: "Fryzjerstwo",
      duration: 180,
      price: 450,
    },
    {
      id: "bs4",
      mode: "beauty",
      name: "Manicure hybrydowy",
      category: "Paznokcie",
      duration: 60,
      price: 130,
    },
    {
      id: "bs5",
      mode: "beauty",
      name: "Pedicure klasyczny",
      category: "Paznokcie",
      duration: 60,
      price: 150,
    },
    {
      id: "bs6",
      mode: "beauty",
      name: "Oczyszczanie wodorowe twarzy",
      category: "Kosmetologia",
      duration: 60,
      price: 220,
    },
    {
      id: "bs7",
      mode: "beauty",
      name: "Henna brwi z regulacją",
      category: "Brwi i rzęsy",
      duration: 30,
      price: 60,
    },
    {
      id: "bs8",
      mode: "beauty",
      name: "Laminacja rzęs",
      category: "Brwi i rzęsy",
      duration: 60,
      price: 160,
    },
    {
      id: "as1",
      mode: "auto",
      name: "Wymiana oleju i filtrów",
      category: "Serwis",
      duration: 45,
      price: 350,
    },
    {
      id: "as2",
      mode: "auto",
      name: "Przegląd okresowy",
      category: "Serwis",
      duration: 90,
      price: 450,
    },
    {
      id: "as3",
      mode: "auto",
      name: "Wymiana klocków hamulcowych (przód)",
      category: "Hamulce",
      duration: 60,
      price: 380,
    },
    {
      id: "as4",
      mode: "auto",
      name: "Diagnostyka komputerowa",
      category: "Diagnostyka",
      duration: 30,
      price: 150,
    },
    {
      id: "as5",
      mode: "auto",
      name: "Wymiana rozrządu",
      category: "Silnik",
      duration: 240,
      price: 1800,
    },
    {
      id: "as6",
      mode: "auto",
      name: "Serwis klimatyzacji",
      category: "Klimatyzacja",
      duration: 60,
      price: 250,
    },
    {
      id: "as7",
      mode: "auto",
      name: "Wymiana opon z wyważeniem",
      category: "Opony",
      duration: 40,
      price: 160,
    },
    {
      id: "as8",
      mode: "auto",
      name: "Geometria kół",
      category: "Zawieszenie",
      duration: 45,
      price: 200,
    },
  ];

  let n = 0;
  const ap = (
    mode: Mode,
    day: number,
    time: string,
    clientId: string,
    recordId: string | null,
    serviceId: string,
    status: Status,
    notes = "",
  ): Appointment => ({
    id: `ap${++n}`,
    mode,
    date: d(day),
    time,
    clientId,
    recordId,
    serviceId,
    status,
    notes,
  });

  const appointments: Appointment[] = [
    // Beauty — dziś
    ap("beauty", 0, "09:00", "bc1", "br1", "bs2", "zakonczona", "Odrost + tonowanie."),
    ap("beauty", 0, "10:30", "bc3", "br3", "bs4", "zakonczona"),
    ap(
      "beauty",
      0,
      "11:30",
      "bc5",
      "br5",
      "bs6",
      "w_trakcie",
      "Delikatna końcówka, bez ultradźwięków.",
    ),
    ap("beauty", 0, "13:00", "bc4", "br4", "bs3", "zaplanowana", "Chłodny blond."),
    ap("beauty", 0, "15:00", "bc6", "br6", "bs7", "zaplanowana"),
    ap("beauty", 0, "16:00", "bc2", "br2", "bs1", "anulowana", "Odwołała telefonicznie."),
    ap("beauty", 0, "17:00", "bc3", "br3", "bs5", "zaplanowana"),
    // Beauty — kolejne dni
    ap("beauty", 1, "09:30", "bc2", "br2", "bs1", "zaplanowana"),
    ap("beauty", 1, "11:00", "bc6", "br6", "bs8", "zaplanowana"),
    ap("beauty", 1, "14:00", "bc1", "br1", "bs1", "zaplanowana"),
    ap("beauty", 2, "10:00", "bc5", "br5", "bs7", "zaplanowana"),
    ap("beauty", 2, "12:00", "bc4", "br4", "bs4", "zaplanowana"),
    ap("beauty", 3, "09:00", "bc3", "br3", "bs4", "zaplanowana"),
    ap("beauty", 4, "13:30", "bc2", "br2", "bs2", "zaplanowana"),
    // Beauty — historia
    ap("beauty", -1, "10:00", "bc4", "br4", "bs1", "zakonczona"),
    ap("beauty", -1, "12:00", "bc6", "br6", "bs7", "zakonczona"),
    ap("beauty", -1, "15:00", "bc5", "br5", "bs6", "anulowana"),
    ap("beauty", -14, "11:00", "bc1", "br1", "bs1", "zakonczona"),
    ap("beauty", -21, "09:00", "bc3", "br3", "bs5", "zakonczona"),
    ap(
      "beauty",
      -35,
      "13:00",
      "bc1",
      "br1",
      "bs2",
      "zakonczona",
      "Pierwsza koloryzacja bez amoniaku.",
    ),
    ap("beauty", -42, "16:00", "bc2", "br2", "bs1", "zakonczona"),
    ap("beauty", -56, "10:00", "bc4", "br4", "bs3", "zakonczona"),
    // Auto — dziś
    ap("auto", 0, "08:00", "ac1", "ar1", "as1", "zakonczona", "Olej 5W-30, filtr kabinowy."),
    ap("auto", 0, "09:00", "ac6", "ar6", "as2", "zakonczona"),
    ap("auto", 0, "10:30", "ac3", "ar3", "as3", "w_trakcie", "Sprawdzić też tarcze."),
    ap(
      "auto",
      0,
      "12:00",
      "ac2",
      "ar2",
      "as4",
      "w_trakcie",
      "Check engine, falujące obroty na LPG.",
    ),
    ap("auto", 0, "13:30", "ac4", "ar4", "as6", "zaplanowana"),
    ap("auto", 0, "15:00", "ac5", "ar5", "as8", "zaplanowana"),
    ap("auto", 0, "16:00", "ac6", "ar7", "as7", "anulowana", "Przełożone na przyszły tydzień."),
    // Auto — kolejne dni
    ap("auto", 1, "08:00", "ac2", "ar2", "as5", "zaplanowana", "Komplet z pompą wody."),
    ap("auto", 1, "12:30", "ac5", "ar5", "as1", "zaplanowana"),
    ap("auto", 1, "14:00", "ac1", "ar1", "as8", "zaplanowana"),
    ap("auto", 2, "09:00", "ac4", "ar4", "as2", "zaplanowana"),
    ap("auto", 2, "11:00", "ac6", "ar7", "as7", "zaplanowana"),
    ap("auto", 3, "08:30", "ac3", "ar3", "as1", "zaplanowana"),
    ap("auto", 4, "10:00", "ac6", "ar6", "as3", "zaplanowana"),
    // Auto — historia
    ap("auto", -1, "08:00", "ac4", "ar4", "as7", "zakonczona"),
    ap("auto", -1, "10:00", "ac5", "ar5", "as4", "zakonczona", "Luz na łączniku stabilizatora."),
    ap("auto", -1, "13:00", "ac3", "ar3", "as6", "anulowana"),
    ap("auto", -12, "09:00", "ac1", "ar1", "as4", "zakonczona"),
    ap("auto", -30, "08:00", "ac6", "ar6", "as1", "zakonczona"),
    ap("auto", -45, "11:00", "ac2", "ar2", "as6", "zakonczona"),
    ap("auto", -60, "08:30", "ac1", "ar1", "as3", "zakonczona"),
    ap("auto", -75, "09:00", "ac3", "ar3", "as2", "zakonczona"),
  ];

  return { clients, records, services, appointments };
}
