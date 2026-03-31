export interface WithImage {
  image?: string;
}
export interface WithThumbnail {
  thumbnailUrl?: string;
}
export interface WithUrl {
  videoUrl?: string;
}

export interface WithTitle {
  title?: string;
}

export interface WithAuthor {
  author?: string;
}

export interface WithDates {
  createdAt?: string;
  lastUse?: string;
  updatedAt?: string;
}

export interface WithSeoScore {
  seoScore?: number;
}
export interface BaseItem
  extends Partial<
    WithImage &
      WithThumbnail &
      WithUrl &
      WithTitle &
      WithAuthor &
      WithDates &
      WithSeoScore
  > {
  id?: string | number;
  _id?: string | number;
}

// Generic type for column definition remains the same
export interface Column<T> {
  name: string;
  id: keyof T | "actions";
  sortable?: boolean;
}
