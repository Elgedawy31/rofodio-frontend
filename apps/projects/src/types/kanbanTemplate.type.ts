export interface KanbanTemplateColumn {
  _id?: string;
  title: string;
  order: number;
  isDefault?: boolean;
}

export interface KanbanTemplate {
  _id: string;
  workspace: string;
  title: string;
  description?: string;
  columns: KanbanTemplateColumn[];
  isDefault: boolean;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateKanbanTemplateInput {
  title: string;
  description?: string;
  columns: Omit<KanbanTemplateColumn, "_id">[];
  isDefault?: boolean;
}

export interface UpdateKanbanTemplateInput {
  title?: string;
  description?: string;
  columns?: Omit<KanbanTemplateColumn, "_id">[];
  isDefault?: boolean;
}

export interface CreateColumnInput {
  title: string;
  order: number;
  isDefault?: boolean;
}

export interface UpdateColumnInput {
  title?: string;
  order?: number;
  isDefault?: boolean;
}

export interface ReorderColumnsInput {
  columns: Array<{
    _id: string;
    order: number;
  }>;
}

export interface KanbanTemplateFilters {
  page?: number;
  limit?: number;
  search?: string;
  isDefault?: boolean;
  workspace?: string;
}
