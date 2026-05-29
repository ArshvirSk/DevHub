import { create } from "zustand";
import { persist } from "zustand/middleware";

interface TimerState {
    // Current running timer
    activeTimerId: string | null;
    activeProjectId: string | null;
    activeTaskId: string | null;
    startTime: Date | null;
    isPaused: boolean;
    pausedDuration: number; // minutes

    // Actions
    startTimer: (timerId: string, projectId: string, taskId?: string) => void;
    stopTimer: () => void;
    pauseTimer: () => void;
    resumeTimer: () => void;

    // UI state
    isTimerMinimized: boolean;
    setTimerMinimized: (minimized: boolean) => void;
}

export const useTimerStore = create<TimerState>()(
    persist(
        (set, get) => ({
            // State
            activeTimerId: null,
            activeProjectId: null,
            activeTaskId: null,
            startTime: null,
            isPaused: false,
            pausedDuration: 0,
            isTimerMinimized: false,

            // Actions
            startTimer: (timerId, projectId, taskId) => {
                set({
                    activeTimerId: timerId,
                    activeProjectId: projectId,
                    activeTaskId: taskId ?? null,
                    startTime: new Date(),
                    isPaused: false,
                    pausedDuration: 0,
                });
            },

            stopTimer: () => {
                set({
                    activeTimerId: null,
                    activeProjectId: null,
                    activeTaskId: null,
                    startTime: null,
                    isPaused: false,
                    pausedDuration: 0,
                });
            },

            pauseTimer: () => {
                set({ isPaused: true });
            },

            resumeTimer: () => {
                set({ isPaused: false });
            },

            setTimerMinimized: (minimized) => {
                set({ isTimerMinimized: minimized });
            },
        }),
        {
            name: "devhub-timer",
            partialize: (state) => ({
                activeTimerId: state.activeTimerId,
                activeProjectId: state.activeProjectId,
                activeTaskId: state.activeTaskId,
                startTime: state.startTime,
                isPaused: state.isPaused,
                pausedDuration: state.pausedDuration,
            }),
        }
    )
);
