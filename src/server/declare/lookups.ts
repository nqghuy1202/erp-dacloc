import { asc, eq } from "drizzle-orm";
import type { DB } from "@/lib/db/types";
import { careParams, departments, employees, farms, materials, positions, shifts, sites, species, stages, tanks, units, zones } from "@/lib/db/schema";
import type { Field, Lookups, Option, Source } from "./fields";

type Row = { id: number; code: string; name: string; active?: boolean };
const opts = (rows: Row[]): Option[] => rows.map((r) => ({ value: String(r.id), label: `${r.code} · ${r.name}`, code: r.code, active: r.active ?? true }));

const LOAD: Record<Source, (db: DB) => Promise<Option[]>> = {
  farms: async (db) => opts(await db.select().from(farms).orderBy(asc(farms.code))),
  sites: async (db) => opts((await db.select().from(sites).orderBy(asc(sites.code))).map((s) => ({ ...s, name: s.orgName }))),
  zones: async (db) => opts((await db.select().from(zones).orderBy(asc(zones.code))).map((z) => ({ ...z, name: `${z.name} (mức ${z.level})` }))),
  tanks: async (db) => (await db.select().from(tanks).orderBy(asc(tanks.code))).map((t) => ({ value: String(t.id), label: t.code, code: t.code, active: t.active })),
  departments: async (db) => opts(await db.select().from(departments).orderBy(asc(departments.code))),
  positions: async (db) => opts(await db.select().from(positions).orderBy(asc(positions.code))),
  employees: async (db) => opts(await db.select().from(employees).orderBy(asc(employees.code))),
  shifts: async (db) => opts(await db.select().from(shifts).orderBy(asc(shifts.code))),
  species: async (db) => opts((await db.select().from(species).orderBy(asc(species.id))).map((s) => ({ ...s, name: s.nameVi }))),
  stages: async (db) => (await db.select({ st: stages, sp: species }).from(stages).innerJoin(species, eq(species.id, stages.speciesId)).orderBy(asc(species.id), asc(stages.seq)))
    .map(({ st, sp }) => ({ value: String(st.id), label: `${sp.nameVi} · ${st.name}`, code: `${sp.code}/${st.code}`, active: sp.active })),
  params: async (db) => opts(await db.select().from(careParams).orderBy(asc(careParams.seq), asc(careParams.id))),
  materials: async (db) => opts(await db.select().from(materials).orderBy(asc(materials.name))),
  units: async (db) => opts(await db.select().from(units).orderBy(asc(units.code))),
  unitCodes: async (db) => (await db.select().from(units).orderBy(asc(units.code))).map((u) => ({ value: u.code, label: u.code === u.name ? u.code : `${u.code} · ${u.name}`, code: u.code, active: u.active })),
};

export async function loadLookups(db: DB, fields: Field[]): Promise<Lookups> {
  const need = new Set<Source>();
  const walk = (list: Field[]) => { for (const f of list) { if (f.type === "ref" || f.type === "refs") need.add(f.from); if (f.type === "rows") walk(f.cols); } };
  walk(fields);
  return Object.fromEntries(await Promise.all([...need].map(async (k) => [k, await LOAD[k](db)] as const)));
}
