export const CITIES = [
  { id: "jakarta", name: "Jakarta" },
  { id: "bandung", name: "Bandung" },
  { id: "surabaya", name: "Surabaya" },
  { id: "yogyakarta", name: "Yogyakarta" },
] as const;

export type CityId = (typeof CITIES)[number]["id"];

export const DEFAULT_CITY: CityId = "jakarta";

export type Cinema = {
  id: string;
  cityId: CityId;
  name: string;
  area: string;
  address: string;
};

/*
 * Bioskop di bawah ini fiktif dan hanya dipakai untuk simulasi prototipe.
 * Tidak ada keterkaitan dengan jaringan bioskop mana pun.
 */
export const CINEMAS: Cinema[] = [
  {
    id: "jkt-kemang",
    cityId: "jakarta",
    name: "MyVie Kemang",
    area: "Jakarta Selatan",
    address: "Jl. Kemang Raya No. 18, Bangka, Jakarta Selatan",
  },
  {
    id: "jkt-menteng",
    cityId: "jakarta",
    name: "MyVie Menteng",
    area: "Jakarta Pusat",
    address: "Jl. HOS Cokroaminoto No. 47, Menteng, Jakarta Pusat",
  },
  {
    id: "bdg-braga",
    cityId: "bandung",
    name: "MyVie Braga",
    area: "Bandung Wetan",
    address: "Jl. Braga No. 62, Sumur Bandung, Bandung",
  },
  {
    id: "bdg-dago",
    cityId: "bandung",
    name: "MyVie Dago",
    area: "Coblong",
    address: "Jl. Ir. H. Juanda No. 104, Coblong, Bandung",
  },
  {
    id: "sby-darmo",
    cityId: "surabaya",
    name: "MyVie Darmo",
    area: "Wonokromo",
    address: "Jl. Raya Darmo No. 73, Wonokromo, Surabaya",
  },
  {
    id: "sby-embong",
    cityId: "surabaya",
    name: "MyVie Embong",
    area: "Genteng",
    address: "Jl. Embong Malang No. 25, Genteng, Surabaya",
  },
  {
    id: "yog-prawirotaman",
    cityId: "yogyakarta",
    name: "MyVie Prawirotaman",
    area: "Mergangsan",
    address: "Jl. Prawirotaman No. 31, Mergangsan, Yogyakarta",
  },
  {
    id: "yog-kaliurang",
    cityId: "yogyakarta",
    name: "MyVie Kaliurang",
    area: "Depok",
    address: "Jl. Kaliurang Km. 6,5 No. 12, Sleman, Yogyakarta",
  },
];

export function isCityId(value: string | undefined | null): value is CityId {
  return CITIES.some((city) => city.id === value);
}

export function resolveCity(value: string | undefined | null): CityId {
  return isCityId(value) ? value : DEFAULT_CITY;
}

export function getCityName(cityId: CityId): string {
  return CITIES.find((city) => city.id === cityId)?.name ?? cityId;
}

export function getCinemasByCity(cityId: CityId): Cinema[] {
  return CINEMAS.filter((cinema) => cinema.cityId === cityId);
}

export function getCinemaById(cinemaId: string | undefined | null): Cinema | null {
  return CINEMAS.find((cinema) => cinema.id === cinemaId) ?? null;
}
