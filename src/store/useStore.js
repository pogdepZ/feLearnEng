import { create } from "zustand";

const useStore = create((set) => ({
  selectedWordIds: [],
  currentQuiz: [],
  quizAnswers: {},

  toggleSelectedWord: (id) =>
    set((state) => {
      const hasId = state.selectedWordIds.includes(id);
      return {
        selectedWordIds: hasId
          ? state.selectedWordIds.filter((wordId) => wordId !== id)
          : [...state.selectedWordIds, id],
      };
    }),

  clearSelectedWords: () => set({ selectedWordIds: [] }),

  setCurrentQuiz: (questions) => set({ currentQuiz: questions }),

  setQuizAnswer: (index, answer) =>
    set((state) => ({
      quizAnswers: {
        ...state.quizAnswers,
        [index]: answer,
      },
    })),

  resetQuizAnswers: () => set({ quizAnswers: {} }),
}));

export default useStore;
