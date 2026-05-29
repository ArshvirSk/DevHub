import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
    // Sidebar
    sidebarOpen: boolean;
    sidebarCollapsed: boolean;

    // Theme
    theme: "light" | "dark" | "system";

    // View preferences
    projectsView: "grid" | "list";
    tasksView: "kanban" | "list";

    // Actions
    setSidebarOpen: (open: boolean) => void;
    toggleSidebar: () => void;
    setSidebarCollapsed: (collapsed: boolean) => void;
    setTheme: (theme: "light" | "dark" | "system") => void;
    setProjectsView: (view: "grid" | "list") => void;
    setTasksView: (view: "kanban" | "list") => void;
}

export const useUIStore = create<UIState>()(
    persist(
        (set) => ({
            // Default state
            sidebarOpen: true,
            sidebarCollapsed: false,
            theme: "system",
            projectsView: "grid",
            tasksView: "kanban",

            // Actions
            setSidebarOpen: (open) => set({ sidebarOpen: open }),
            toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
            setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
            setTheme: (theme) => set({ theme }),
            setProjectsView: (view) => set({ projectsView: view }),
            setTasksView: (view) => set({ tasksView: view }),
        }),
        {
            name: "devhub-ui",
        }
    )
);
