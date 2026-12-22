import { cookies } from "next/headers";
import { resolveCity, type CityId } from "@/lib/cinemas";

export const CITY_COOKIE = "myvie_city";

/** Kota pilihan pengguna (disimpan di cookie agar bisa dirender di server). */
export async function getCityFromCookies(): Promise<CityId> {
  const store = await cookies();
  return resolveCity(store.get(CITY_COOKIE)?.value);
}
