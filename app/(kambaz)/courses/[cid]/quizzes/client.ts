import axios from "axios";
import type { Quiz } from "./quiz";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(
    `${COURSES_API}/${courseId}/quizzes`,
  );
  return data;
};
export const createQuizForCourse = async (
  courseId: string,
  quiz: Partial<Quiz>,
) => {
  const { data } = await axiosWithCredentials.post(
    `${COURSES_API}/${courseId}/quizzes`,
    quiz,
  );
  return data;
};
export const findQuizById = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data;
};
export const updateQuiz = async (quiz: Quiz) => {
  const { data } = await axiosWithCredentials.put(
    `${QUIZZES_API}/${quiz._id}`,
    quiz,
  );
  return data;
};
export const deleteQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.delete(
    `${QUIZZES_API}/${quizId}`,
  );
  return data;
};
export const findMyAttempts = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(
    `${QUIZZES_API}/${quizId}/attempts/current`,
  );
  return data;
};
export const submitAttempt = async (
  quizId: string,
  answers: Record<string, string>,
) => {
  const { data } = await axiosWithCredentials.post(
    `${QUIZZES_API}/${quizId}/attempts`,
    { answers },
  );
  return data;
};
export const previewAttempt = async (
  quizId: string,
  answers: Record<string, string>,
) => {
  const { data } = await axiosWithCredentials.post(
    `${QUIZZES_API}/${quizId}/preview`,
    { answers },
  );
  return data;
};
