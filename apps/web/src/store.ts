"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
      login: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken }),
      logout: () => set({ user: null, accessToken: null, refreshToken: null }),
      setUser: (user) => set({ user }),
      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),
    }),
    {
      name: "auth-storage",
    },
  ),
);

export interface Project {
  id: string;
  name: string;
  domains: string[];
  owner: string;
  activeGuide: string | null;
  createdAt: string;
}

export interface ProjectsState {
  projects: Project[];
  selectedProject: Project | null;
  isLoading: boolean;
  setProjects: (projects: Project[]) => void;
  setSelectedProject: (project: Project | null) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
}

export const useProjectsStore = create<ProjectsState>((set) => ({
  projects: [],
  selectedProject: null,
  isLoading: false,
  setProjects: (projects) => set({ projects }),
  setSelectedProject: (selectedProject) => set({ selectedProject }),
  addProject: (project) =>
    set((state) => ({
      projects: [...state.projects, project],
    })),
  updateProject: (id, updates) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...updates } : p,
      ),
    })),
  deleteProject: (id) =>
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    })),
}));

export interface Guide {
  id: string;
  name: string;
  project: string;
  character: string;
  voiceEnabled: boolean;
  steps: GuideStep[];
  triggers: Trigger[];
  createdAt: string;
}

export interface GuideStep {
  id: string;
  order: number;
  title: string;
  content: string;
  target: {
    selector: string;
    action: string;
    highlight: {
      padding: number;
      shape: string;
    };
  };
  animation: {
    in: string;
    out: string;
  };
}

export interface Trigger {
  type: string;
  value: string;
}

export interface GuidesState {
  guides: Guide[];
  selectedGuide: Guide | null;
  isLoading: boolean;
  setGuides: (guides: Guide[]) => void;
  setSelectedGuide: (guide: Guide | null) => void;
  addGuide: (guide: Guide) => void;
  updateGuide: (id: string, updates: Partial<Guide>) => void;
  deleteGuide: (id: string) => void;
}

export const useGuidesStore = create<GuidesState>((set) => ({
  guides: [],
  selectedGuide: null,
  isLoading: false,
  setGuides: (guides) => set({ guides }),
  setSelectedGuide: (selectedGuide) => set({ selectedGuide }),
  addGuide: (guide) =>
    set((state) => ({
      guides: [...state.guides, guide],
    })),
  updateGuide: (id, updates) =>
    set((state) => ({
      guides: state.guides.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    })),
  deleteGuide: (id) =>
    set((state) => ({
      guides: state.guides.filter((g) => g.id !== id),
    })),
}));
