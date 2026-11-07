import { createAdminClient } from "@/lib/supabase/admin";
import {
  FALLBACK_BUILDINGS,
  FALLBACK_ROOMS,
  FALLBACK_CATEGORIES,
  Building,
  Room,
  Category,
} from "@/lib/constants/seed-data";

export async function getMasterData(): Promise<{
  buildings: Building[];
  rooms: Room[];
  categories: Category[];
}> {
  const supabase = createAdminClient();

  if (!supabase) {
    return {
      buildings: FALLBACK_BUILDINGS,
      rooms: FALLBACK_ROOMS,
      categories: FALLBACK_CATEGORIES,
    };
  }

  try {
    const [bldRes, roomRes, catRes] = await Promise.all([
      supabase.from("buildings").select("id, kode, nama").order("kode"),
      supabase.from("rooms").select("id, building_id, kode, nama, lantai").order("kode"),
      supabase.from("categories").select("id, nama, deskripsi").order("nama"),
    ]);

    const buildings = bldRes.data && bldRes.data.length > 0 ? bldRes.data : FALLBACK_BUILDINGS;
    const rooms = roomRes.data && roomRes.data.length > 0 ? roomRes.data : FALLBACK_ROOMS;
    const categories = catRes.data && catRes.data.length > 0 ? catRes.data : FALLBACK_CATEGORIES;

    return { buildings, rooms, categories };
  } catch (err) {
    console.warn("Gagal memuat master data dari Supabase, menggunakan data fallback:", err);
    return {
      buildings: FALLBACK_BUILDINGS,
      rooms: FALLBACK_ROOMS,
      categories: FALLBACK_CATEGORIES,
    };
  }
}
