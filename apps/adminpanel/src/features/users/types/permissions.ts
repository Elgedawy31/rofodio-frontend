export type CRUDPermissions = {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
};

export interface UserPermissions {
  plans: CRUDPermissions;
  uploads: CRUDPermissions;
  users: CRUDPermissions;
  billings: CRUDPermissions;
  workspace: CRUDPermissions;
  support: CRUDPermissions;
}
