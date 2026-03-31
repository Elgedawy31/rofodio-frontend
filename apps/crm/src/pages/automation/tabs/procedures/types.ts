export interface CommandProps<T> {
  header: string;
  action: {
    command: string;
    component: {
      name: string;
      props: Record<string, unknown>;
    };
    metadata: T;
  };
  index: number;
  onDelete: () => void;
  onSave?: (values: T) => void;
}

export interface Action {
  command: string;
  component: {
    name: string;
    props: Record<string, unknown>;
  };
  metadata: Record<string, unknown>;
}
