import DOMPurify from "dompurify";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

export type Choice = { _id: string; text: string };

export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctChoice: string;
  correctBoolean: boolean;
  blanks: string[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string;
  availableDate: string;
  untilDate: string;
  published: boolean;
  questions: Question[];
};

export type QuestionResult = {
  question: string;
  answer: string;
  correct: boolean;
};

export type Attempt = {
  _id: string;
  score: number;
  number: number;
  submittedAt: string;
  answers: Record<string, string>;
  results: QuestionResult[];
};

export const QUIZ_TYPES: Record<string, string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};

export const ASSIGNMENT_GROUPS: Record<string, string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};

export const SHOW_CORRECT_ANSWERS: Record<string, string> = {
  IMMEDIATELY: "Immediately after submitting",
  AFTER_LAST_ATTEMPT: "After the last attempt",
  NEVER: "Never",
};

export const QUESTION_TYPES: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

export const emptyQuiz: Omit<Quiz, "_id" | "course"> = {
  title: "Unnamed Quiz",
  description: "",
  quizType: "GRADED_QUIZ",
  assignmentGroup: "QUIZZES",
  shuffleAnswers: true,
  timeLimit: 20,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "AFTER_LAST_ATTEMPT",
  accessCode: "",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: "",
  availableDate: "",
  untilDate: "",
  published: false,
  questions: [],
};

export const newQuestion = (): Question => ({
  _id: crypto.randomUUID(),
  type: "MULTIPLE_CHOICE",
  title: "New Question",
  points: 1,
  question: "",
  choices: [
    { _id: crypto.randomUUID(), text: "" },
    { _id: crypto.randomUUID(), text: "" },
  ],
  correctChoice: "",
  correctBoolean: true,
  blanks: [""],
});

export const totalPoints = (quiz: Pick<Quiz, "questions">) =>
  (quiz.questions ?? []).reduce((sum, q) => sum + (Number(q.points) || 0), 0);

export const allowedAttempts = (quiz: Quiz) =>
  quiz.multipleAttempts ? Number(quiz.howManyAttempts) || 1 : 1;

export const formatDate = (value: string) =>
  value
    ? new Date(value).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "-";

export function availability(quiz: Quiz, now = new Date()) {
  if (quiz.availableDate && now < new Date(quiz.availableDate)) {
    return `Not available until ${formatDate(quiz.availableDate)}`;
  }
  if (quiz.untilDate && now > new Date(quiz.untilDate)) {
    return "Closed";
  }
  return "Available";
}

export const safeHtml = (html: string) =>
  typeof window === "undefined" ? "" : DOMPurify.sanitize(html ?? "");
