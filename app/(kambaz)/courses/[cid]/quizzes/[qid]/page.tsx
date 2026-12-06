"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import * as client from "../client";
import QuizResults from "../QuizResults";
import {
  allowedAttempts,
  ASSIGNMENT_GROUPS,
  availability,
  formatDate,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  totalPoints,
  type Attempt,
  type Quiz,
} from "../quiz";
import useIsFaculty from "../../../../account/useIsFaculty";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const isFaculty = useIsFaculty();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<{
    count: number;
    last: Attempt | null;
  }>({
    count: 0,
    last: null,
  });
  useEffect(() => {
    const load = async () => {
      setQuiz(await client.findQuizById(quizId));
      if (!isFaculty) {
        try {
          setAttempts(await client.findMyAttempts(quizId));
        } catch {
          setAttempts({ count: 0, last: null });
        }
      }
    };
    load();
  }, [quizId, isFaculty]);

  if (!quiz) return <p>Loading quiz...</p>;
  const base = `/courses/${courseId}/quizzes/${quizId}`;
  const attemptsLeft = allowedAttempts(quiz) - attempts.count;
  const isOpen = availability(quiz) === "Available";
  const showCorrect =
    quiz.showCorrectAnswers === "IMMEDIATELY" ||
    (quiz.showCorrectAnswers === "AFTER_LAST_ATTEMPT" && attemptsLeft <= 0);

  const rows: [string, string][] = [
    ["Quiz Type", QUIZ_TYPES[quiz.quizType] ?? quiz.quizType],
    ["Points", String(totalPoints(quiz))],
    [
      "Assignment Group",
      ASSIGNMENT_GROUPS[quiz.assignmentGroup] ?? quiz.assignmentGroup,
    ],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", String(allowedAttempts(quiz))],
    [
      "Show Correct Answers",
      SHOW_CORRECT_ANSWERS[quiz.showCorrectAnswers] ?? quiz.showCorrectAnswers,
    ],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];

  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      {isFaculty && (
        <div className="mb-3 flex justify-center gap-2">
          <Link
            id="wd-quiz-preview-btn"
            href={`${base}/take?preview=true`}
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline"
          >
            Preview
          </Link>
          <Link
            id="wd-quiz-edit-btn"
            href={`${base}/edit`}
            className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline"
          >
            <FaPencilAlt /> Edit
          </Link>
        </div>
      )}
      <hr className="mb-3" />
      <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
      {isFaculty && (
        <table className="mb-4 text-sm">
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <td className="py-1 pe-4 text-right font-semibold">{label}</td>
                <td className="py-1">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <table className="mb-4 w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Due</th>
            <th className="p-2">For</th>
            <th className="p-2">Available from</th>
            <th className="p-2">Until</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="p-2">{formatDate(quiz.dueDate)}</td>
            <td className="p-2">Everyone</td>
            <td className="p-2">{formatDate(quiz.availableDate)}</td>
            <td className="p-2">{formatDate(quiz.untilDate)}</td>
          </tr>
        </tbody>
      </table>
      {!isFaculty && (
        <div id="wd-quiz-student">
          <p className="mb-2 text-sm text-neutral-700">
            {totalPoints(quiz)} points | {quiz.questions.length} questions |
            Time limit {quiz.timeLimit} minutes | Attempts used {attempts.count}{" "}
            of {allowedAttempts(quiz)}
          </p>
          {attemptsLeft > 0 && isOpen ? (
            <Link
              id="wd-quiz-start-btn"
              href={`${base}/take`}
              className="mb-4 inline-block rounded bg-red-600 px-4 py-2 text-white no-underline"
            >
              {attempts.count === 0 ? "Start the Quiz" : "Retake the Quiz"}
            </Link>
          ) : (
            <p className="mb-4 rounded bg-neutral-100 px-3 py-2 text-sm">
              {attemptsLeft <= 0
                ? "You have used all your attempts for this quiz."
                : availability(quiz)}
            </p>
          )}
          {attempts.last && (
            <QuizResults
              quiz={quiz}
              score={attempts.last.score}
              results={attempts.last.results}
              answers={attempts.last.answers}
              showCorrect={showCorrect}
              heading={`Last attempt (${attempts.last.number}) on ${formatDate(attempts.last.submittedAt)}`}
            />
          )}
        </div>
      )}
    </div>
  );
}
