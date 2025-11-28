export interface NavbarProps {
    toggleSidebar: () => void;
    isSidebarExpanded?: boolean;
    isMobile?: boolean
}

export interface User {
    name: string;
    role: string;
}

export interface AuthContextType {
    user: User;
    logout: () => void;
}

export interface LinkProps {
    to: string;
    children: React.ReactNode;
    className: string;
    onClick?: () => void;
}

export interface MenuItem {
    name: string;
    path: string;
    icon: React.ElementType;
}

export interface SidebarProps {
    isExpanded?: boolean;
    isMobile?: boolean;
    activePath?: string;
    closeSidebar?: any;
}

export interface MainLayoutProps {
    isExpanded: boolean;
    toggleExpand: () => void;
}