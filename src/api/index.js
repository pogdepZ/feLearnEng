import axios from "axios";

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const normalizedBaseUrl = String(rawApiBaseUrl).replace(/\/+$/, "");
const resolvedApiBaseUrl = /\/api$/i.test(normalizedBaseUrl)
  ? normalizedBaseUrl
  : `${normalizedBaseUrl}/api`;

const api = axios.create({
  baseURL: resolvedApiBaseUrl,
});

export const getWords = async (params = {}) => {
  const response = await api.get("/words", { params });
  return response.data;
};

export const getWordTopics = async () => {
  const response = await api.get("/words/topics");
  return response.data;
};

export const createWord = async (payload) => {
  const response = await api.post("/words", payload);
  return response.data;
};

export const importWordsFromJson = async (words) => {
  const response = await api.post("/words/import-json", { words });
  return response.data;
};

export const updateWord = async (id, payload) => {
  const response = await api.put(`/words/${id}`, payload);
  return response.data;
};

export const deleteWord = async (id) => {
  const response = await api.delete(`/words/${id}`);
  return response.data;
};

export const generateQuiz = async (wordIds, count = 10, mode = "mixed") => {
  const response = await api.post("/quiz/generate", { wordIds, count, mode });
  return response.data;
};

export const generateRandomQuiz = async ({
  topic = "all",
  count = 10,
  mode = "mixed",
  quizType = "ai",
  useAllWords = false,
}) => {
  const response = await api.post("/quiz/generate-random", { topic, count, mode, quizType, useAllWords });
  return response.data;
};

export const getSavedGeneratedQuizzes = async () => {
  const response = await api.get("/quiz/generated");
  return response.data;
};

export const openSavedGeneratedQuiz = async (id) => {
  const response = await api.get(`/quiz/generated/${id}`);
  return response.data;
};

export const submitQuiz = async (questions) => {
  const response = await api.post("/quiz/submit", { questions });
  return response.data;
};

export const getHistory = async () => {
  const response = await api.get("/history");
  return response.data;
};

export const getGrammar = async () => {
  const response = await api.get("/grammar");
  return response.data;
};

export const createGrammar = async (payload) => {
  const response = await api.post("/grammar", payload);
  return response.data;
};

export const generateAndSaveGrammar = async (rawText) => {
  const response = await api.post("/grammar/generate-save", { rawText });
  return response.data;
};

export default api;
