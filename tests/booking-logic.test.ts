import { describe, expect, it } from "vitest";
import { buildActiveSlotKey, isSlotOccupyingStatus } from "@/lib/slots";

interface InMemoryAppointment {
  id: string;
  doctorId: string;
  appointmentDate: string;
  startTime: string;
  status: string;
  activeSlotKey: string | null;
}

class InMemorySlotLockStore {
  private rows: InMemoryAppointment[] = [];
  private activeKeys = new Set<string>();

  book(input: Omit<InMemoryAppointment, "id" | "activeSlotKey">): InMemoryAppointment {
    const key = isSlotOccupyingStatus(input.status)
      ? buildActiveSlotKey(input.doctorId, input.appointmentDate, input.startTime)
      : null;

    if (key && this.activeKeys.has(key)) {
      throw new Error("CONFLICT_409: Slot already booked");
    }

    if (key) {
      this.activeKeys.add(key);
    }

    const row: InMemoryAppointment = {
      ...input,
      id: `appt_${this.rows.length + 1}`,
      activeSlotKey: key,
    };
    this.rows.push(row);
    return row;
  }

  transitionStatus(id: string, nextStatus: string) {
    const row = this.rows.find((r) => r.id === id);
    if (!row) throw new Error("NOT_FOUND");

    if (row.activeSlotKey) {
      this.activeKeys.delete(row.activeSlotKey);
    }

    const nextKey = isSlotOccupyingStatus(nextStatus)
      ? buildActiveSlotKey(row.doctorId, row.appointmentDate, row.startTime)
      : null;

    if (nextKey && this.activeKeys.has(nextKey)) {
      throw new Error("CONFLICT_409: Slot already occupied");
    }
    if (nextKey) {
      this.activeKeys.add(nextKey);
    }

    row.status = nextStatus;
    row.activeSlotKey = nextKey;
    return row;
  }
}

describe("Double-Booking Prevention & Slot Lock Lifecycle", () => {
  it("builds deterministic activeSlotKey and identifies occupying statuses", () => {
    expect(buildActiveSlotKey("doc1", "2026-12-10", "14:00")).toBe("doc1|2026-12-10|14:00");
    expect(isSlotOccupyingStatus("PENDING")).toBe(true);
    expect(isSlotOccupyingStatus("CONFIRMED")).toBe(true);
    expect(isSlotOccupyingStatus("CHECKED_IN")).toBe(true);
    expect(isSlotOccupyingStatus("COMPLETED")).toBe(true);
    expect(isSlotOccupyingStatus("CANCELLED")).toBe(false);
    expect(isSlotOccupyingStatus("NO_SHOW")).toBe(false);
  });

  it("rejects duplicate booking for the same doctor, date, and startTime", () => {
    const store = new InMemorySlotLockStore();
    store.book({
      doctorId: "doc-tariq",
      appointmentDate: "2026-12-10",
      startTime: "10:00",
      status: "PENDING",
    });

    expect(() =>
      store.book({
        doctorId: "doc-tariq",
        appointmentDate: "2026-12-10",
        startTime: "10:00",
        status: "PENDING",
      })
    ).toThrow(/CONFLICT_409/);
  });

  it("frees the slot when an appointment is cancelled so another patient can book it", () => {
    const store = new InMemorySlotLockStore();
    const first = store.book({
      doctorId: "doc-tariq",
      appointmentDate: "2026-12-10",
      startTime: "10:30",
      status: "CONFIRMED",
    });

    const cancelled = store.transitionStatus(first.id, "CANCELLED");
    expect(cancelled.activeSlotKey).toBeNull();

    const rebooked = store.book({
      doctorId: "doc-tariq",
      appointmentDate: "2026-12-10",
      startTime: "10:30",
      status: "PENDING",
    });
    expect(rebooked.activeSlotKey).toBe("doc-tariq|2026-12-10|10:30");
  });
});
