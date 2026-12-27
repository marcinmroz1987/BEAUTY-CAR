import { describe, expect, it } from "vitest";
import { estimateRevenue, type Appointment, type Service } from "@/lib/bookflow-data";

const services: Service[] = [
  {
    id: "s1",
    mode: "beauty",
    name: "Strzyżenie",
    category: "Fryzjerstwo",
    duration: 45,
    price: 120,
  },
  {
    id: "s2",
    mode: "beauty",
    name: "Balayage",
    category: "Fryzjerstwo",
    duration: 180,
    price: 450,
  },
];

const base = {
  mode: "beauty",
  clientId: "c1",
  recordId: null,
  date: "2026-12-27",
  notes: "",
} as const;

describe("szacowany przychód dzienny", () => {
  it("sumuje ceny usług i pomija wizyty anulowane", () => {
    const appointments: Appointment[] = [
      { ...base, id: "a1", serviceId: "s1", time: "09:00", status: "zakonczona" },
      { ...base, id: "a2", serviceId: "s2", time: "10:00", status: "zaplanowana" },
      { ...base, id: "a3", serviceId: "s2", time: "14:00", status: "anulowana" },
    ];
    expect(estimateRevenue(appointments, services)).toBe(570);
  });
});
