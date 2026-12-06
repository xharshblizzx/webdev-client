"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import * as client from "../../client";
import QuestionView from "../../QuestionView";
import QuizResults from "../../QuizResults";
import {
  allowedAttempts,
  availability,
  safeHtml,
  totalPoints,
  type Choice,
  type QuestionResult,
  type Quiz,
} from "../../quiz";
import useIsFaculty from "../../../../../account/useIsFaculty";

type Result = { score: number; results: QuestionResult[] };

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const isFaculty = useIsFaculty();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [choiceOrder, setChoiceOrder] = useState<Record<string, Choice[]>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [blocked, setBlocked] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const data: Quiz = await client.findQuizById(quizId);
      setQuiz(data);
      setChoiceOrder(
        Object.fromEntries(
          data.questions.map((q) => [
            q._id,
            data.shuffleAnswers ? shuffle(q.choices) : q.choices,
          ]),
        ),
      );
      setUnlocked(isFaculty || !data.accessCode);
      setSecondsLeft(data.timeLimit * 60);
      if (!isFaculty) {
        const { count } = await client.findMyAttempts(quizId);
        if (count >= allowedAttempts(data))
          setBlocked("You have used all your attempts for this quiz.");
        else if (availability(data) !== "Available")
          setBlocked(availability(data));
      }
    };
    load();
  }, [quizId, isFaculty]);

  const onSubmit = async () => {
    if (!quiz || result) return;
    try {
      const graded = isFaculty
        ? await client.previewAttempt(quizId, answers)
        : await client.submitAttempt(quizId, answers);
      setResult({ score: graded.score, results: graded.results });
    } catch {
      setError("Could not submit the quiz. Please try again.");
    }
  };

  useEffect(() => {
    if (secondsLeft === null || result || !unlocked || blocked) return;
    if (secondsLeft <= 0) {
      onSubmit();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, result, unlocked, blocked]);

  if (!quiz) return <p>Loading quiz...</p>;
  const base = `/courses/${courseId}/quizzes/${quizId}`;

  if (blocked) {
    return (
      <div id="wd-quiz-take">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-3 rounded bg-neutral-100 px-3 py-2">{blocked}</p>
        <Link href={base}>Back to quiz</Link>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div id="wd-quiz-access" className="max-w-sm">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-2">This quiz needs an access code.</p>
        <input
          id="wd-quiz-access-code"
          className="mb-2 w-full rounded border border-neutral-300 px-3 py-1.5"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        <button
          type="button"
          className="rounded bg-red-600 px-4 py-2 text-white"
          onClick={() =>
            code === quiz.accessCode
              ? setUnlocked(true)
              : setError("That access code is not correct.")
          }
        >
          Begin
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div id="wd-quiz-take" className="max-w-3xl">
        <QuizResults
          quiz={quiz}
          score={result.score}
          results={result.results}
          answers={answers}
          showCorrect={isFaculty || quiz.showCorrectAnswers === "IMMEDIATELY"}
          heading={isFaculty ? "Preview results (not saved)" : "Your results"}
        />
        <Link
          href={base}
          className="rounded bg-red-600 px-4 py-2 text-white no-underline"
        >
          Back to quiz
        </Link>
      </div>
    );
  }

  const questions = quiz.questions;
  const shown = quiz.oneQuestionAtATime
    ? [questions[current]].filter(Boolean)
    : questions;
  const goTo = (index: number) => setCurrent(index);
  const minutes = Math.floor((secondsLeft ?? 0) / 60);
  const seconds = String((secondsLeft ?? 0) % 60).padStart(2, "0");

  return (
    <div id="wd-quiz-take" className="max-w-3xl">
      {isFaculty && (
        <p className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">
          This is a preview of the published version of the quiz. Your answers
          are not saved.
        </p>
      )}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-2xl font-semibold">{quiz.title}</h2>
        <span
          id="wd-quiz-timer"
          className="rounded bg-neutral-100 px-3 py-1 text-sm"
        >
          Time left {minutes}:{seconds}
        </span>
      </div>
      <div
        className="mb-3"
        dangerouslySetInnerHTML={{ __html: safeHtml(quiz.description) }}
      />
      <p className="mb-3 text-sm text-neutral-600">
        {questions.length} questions | {totalPoints(quiz)} points
      </p>
      {shown.map((question) => {
        const index = questions.indexOf(question);
        return (
          <QuestionView
            key={question._id}
            question={question}
            number={index + 1}
            answer={answers[question._id] ?? ""}
            choices={choiceOrder[question._id]}
            onAnswer={(value) =>
              setAnswers({ ...answers, [question._id]: value })
            }
          />
        );
      })}
      {quiz.oneQuestionAtATime && questions.length > 1 && (
        <div className="mb-3 flex justify-between">
          <button
            type="button"
            disabled={current === 0 || quiz.lockQuestionsAfterAnswering}
            onClick={() => goTo(current - 1)}
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={current === questions.length - 1}
            onClick={() => goTo(current + 1)}
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
      {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
      <div className="flex items-center justify-between rounded border border-neutral-300 p-3">
        <span className="text-sm text-neutral-600">
          Answered {Object.values(answers).filter(Boolean).length} of{" "}
          {questions.length}
        </span>
        <button
          id="wd-quiz-submit"
          type="button"
          onClick={onSubmit}
          className="rounded bg-red-600 px-4 py-2 text-white"
        >
          Submit Quiz
        </button>
      </div>
      {quiz.oneQuestionAtATime && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {questions.map((question, index) => (
            <button
              key={question._id}
              type="button"
              disabled={quiz.lockQuestionsAfterAnswering && index < current}
              onClick={() => goTo(index)}
              className={`rounded px-2 py-1 disabled:opacity-40 ${index === current ? "bg-red-600 text-white" : "bg-neutral-100"}`}
            >
              Question {index + 1}
            </button>
          ))}
        </div>
      )}
      {isFaculty && (
        <Link
          id="wd-quiz-edit-from-preview"
          href={`${base}/edit?tab=questions`}
          className="mt-4 inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline"
        >
          <FaPencilAlt /> Edit Quiz
        </Link>
      )}
    </div>
  );
}
