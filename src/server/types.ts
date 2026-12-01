export const ROLES = ["worker", "farm_lead", "lab", "storekeeper", "director", "admin", "rnd", "technical", "biosecurity"] as const;
export type Role = (typeof ROLES)[number];

export interface Actor {
  id: number;
  empCode: string;
  name: string;
  role: Role;
  farmIds: number[]; // rỗng với director/admin = mọi trại
}

export const ALL_FARMS_ROLES: Role[] = ["director", "admin"];
export const seesAllFarms = (a: Actor) => ALL_FARMS_ROLES.includes(a.role);
