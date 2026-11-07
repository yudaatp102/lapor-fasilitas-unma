import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  checkAdminAccess,
  SupabaseClientLike,
} from "../auth/check-admin-access";

// ---------------------------------------------------------------------------
// Helper: buat mock Supabase client
// ---------------------------------------------------------------------------

function makeSupabaseMock(opts: {
  user: { id: string; email?: string } | null;
  adminRow: { nama?: string | null } | null;
}): SupabaseClientLike {
  return {
    auth: {
      async getUser() {
        return { data: { user: opts.user }, error: null };
      },
    },
    from(/* table */) {
      return {
        select(/* columns */) {
          return {
            eq(/* col, val */) {
              return {
                async maybeSingle() {
                  return { data: opts.adminRow, error: null };
                },
              };
            },
          };
        },
      };
    },
  };
}

// ---------------------------------------------------------------------------
// Suite: checkAdminAccess
// ---------------------------------------------------------------------------

describe("checkAdminAccess", () => {
  test("Skenario 1: pengguna belum login → unauthorized", async () => {
    const supabase = makeSupabaseMock({ user: null, adminRow: null });
    const result = await checkAdminAccess(supabase);

    assert.equal(result.type, "unauthorized");
  });

  test("Skenario 2: login Supabase Auth tetapi tidak ada di tabel admins → not_admin", async () => {
    const supabase = makeSupabaseMock({
      user: { id: "user-bukan-admin", email: "bukan@admin.com" },
      adminRow: null, // tidak terdaftar di tabel admins
    });
    const result = await checkAdminAccess(supabase);

    assert.equal(result.type, "not_admin");
  });

  test("Skenario 3: login dan terdaftar di tabel admins → ok, kembalikan nama", async () => {
    const supabase = makeSupabaseMock({
      user: { id: "admin-valid", email: "sarpras@unma.ac.id" },
      adminRow: { nama: "Admin Sarpras UNMA" },
    });
    const result = await checkAdminAccess(supabase);

    assert.equal(result.type, "ok");
    if (result.type === "ok") {
      assert.equal(result.adminName, "Admin Sarpras UNMA");
    }
  });

  test("Skenario 3b: login dan terdaftar di admins tetapi tanpa nama → fallback ke email", async () => {
    const supabase = makeSupabaseMock({
      user: { id: "admin-tanpa-nama", email: "admin@unma.ac.id" },
      adminRow: { nama: null }, // baris ada di DB, tapi kolom nama kosong
    });
    const result = await checkAdminAccess(supabase);

    assert.equal(result.type, "ok");
    if (result.type === "ok") {
      assert.equal(result.adminName, "admin@unma.ac.id");
    }
  });
});
