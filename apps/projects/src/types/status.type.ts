interface Status {
    id: string;
    name: string;
    description: string;
    category: 'active' | 'pending' | 'completed' | 'cancelled';
    bgColor: string;
    color: string;
    icon: string;
    createdAt: string;
    updatedAt: string;
}

export type { Status }
