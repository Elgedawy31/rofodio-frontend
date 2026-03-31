export const PERMISSIONS = {
  plans: { create: false, read: false, update: false, delete: false },
  uploads: { create: false, read: false, update: false, delete: false },
  users: { create: false, read: false, update: false, delete: false },
  billings: { create: false, read: false, update: false, delete: false },
  workspace: { create: false, read: false, update: false, delete: false },
  support: { create: false, read: false, update: false, delete: false },
};

export const PERMISSIONLABELS = {
  plans: 'Plans',
  uploads: 'Uploads',
  workspace: 'Workspace',
  billings: 'Billings',
  support: 'Support',
  users: 'Users',
};

export const CRUDLABELS = {
  create: 'Create',
  read: 'Read',
  update: 'Update',
  delete: 'Delete',
};

export const inputStyles = {
  base: '',
  label: 'text-sm font-medium text-[#474747] dark:text-white',
  inputWrapper: 'h-12 rounded-[6px] bg-transparent border border-[#E4E5E7] px-2',
  input: 'font-medium text-black',
};

export const checkboxStyles = {
  label: 'text-[#808081] dark:text-gray-200',
  icon: 'group-data-[selected=true]:text-[#FF7615] dark:group-data-[selected=true]:text-blue-400',
  wrapper: 'data-[selected=true]:!bg-transparent data-[selected=true]:!bg-none before:!bg-transparent after:!bg-transparent',
  base: 'data-[selected=true]:!bg-transparent',
};

export const selectStyles = {
  trigger: 'h-12 rounded-[6px] bg-transparent border border-[#E4E5E7] px-2',
  label: 'text-sm font-medium text-[#474747] dark:text-white',
};

export const textareaStyles = {
  input: 'text-gray-900 dark:text-white',
  inputWrapper: 'rounded-md border border-[#E4E5E7] dark:border-gray-600 bg-white dark:bg-gray-800',
  label: 'font-medium text-[#474747] dark:text-gray-200',
};
