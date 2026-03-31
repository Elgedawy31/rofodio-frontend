export interface NavigationLink {
    icon: JSX.Element;
    to?: string;
    label: string;
    isProductivity?: boolean;
    subLinks?: NavigationLink[];
}

export interface ProductivityLink extends NavigationLink {
    isProductivity: boolean;
}
