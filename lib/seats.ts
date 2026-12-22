export const SEAT_ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;
export const SEAT_BLOCKS = [3, 4, 3] as const;
export const SEATS_PER_ROW = SEAT_BLOCKS.reduce((total, size) => total + size, 0);
export const MAX_SEATS_PER_BOOKING = 6;

export type SeatRow = (typeof SEAT_ROWS)[number];

export type Seat = {
  id: string;
  row: SeatRow;
  number: number;
};

export function seatId(row: string, number: number): string {
  return `${row}${number}`;
}

/** Hash FNV-1a 32-bit — stabil antara server dan browser. */
function hash32(input: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function seatSortKey(id: string): number {
  const match = /^([A-H])(\d{1,2})$/.exec(id);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const rowIndex = SEAT_ROWS.indexOf(match[1] as SeatRow);
  return rowIndex * 100 + Number(match[2]);
}

export function isValidSeatId(id: string): boolean {
  const match = /^([A-H])(\d{1,2})$/.exec(id);
  if (!match) return false;
  const number = Number(match[2]);
  return number >= 1 && number <= SEATS_PER_ROW;
}

/** Kursi yang sudah terisi untuk sebuah jadwal — deterministik dari kunci jadwal. */
export function getOccupiedSeats(scheduleKey: string): Set<string> {
  const occupied = new Set<string>();
  for (const row of SEAT_ROWS) {
    for (let number = 1; number <= SEATS_PER_ROW; number += 1) {
      const id = seatId(row, number);
      const bucket = hash32(`${scheduleKey}|${id}`) % 100;
      if (bucket < 22) occupied.add(id);
    }
  }
  return occupied;
}
