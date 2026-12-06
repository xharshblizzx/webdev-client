"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaRocket } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import * as client from "./client";
import {
  availability,
  emptyQuiz,
  formatDate,
  totalPoints,
  type Quiz,
} from "./quiz";
import useIsFaculty from "../../../account/useIsFaculty";

type Scores = Record<string, number | undefined>;

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const isFaculty = useIsFaculty();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [scores, setScores] = useState<Scores>({});
  const [sortBy, setSortBy] = useState("name");
  const [search, setSearch] = useState("");
  const [menuFor, setMenuFor] = useState<string | null>(null);

  const loadQuizzes = async () => {
    const data: Quiz[] = await client.findQuizzesForCourse(courseId);
    setQuizzes(data);
    if (!isFaculty) {
      const entries = await Promise.all(
        data.map(async (quiz) => {
          try {
            const { last } = await client.findMyAttempts(quiz._id);
            return [quiz._id, last?.score] as const;
          } catch {
            return [quiz._id, undefined] as const;
          }
        }),
      );
      setScores(Object.fromEntries(entries));
    }
  };
  useEffect(() => {
    loadQuizzes();
  }, [courseId, isFaculty]);

  const onAddQuiz = async () => {
    const quiz = await client.createQuizForCourse(courseId, emptyQuiz);
    router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
  };
  const onDelete = async (quizId: string) => {
    await client.deleteQuiz(quizId);
    setQuizzes(quizzes.filter((q) => q._id !== quizId));
    setMenuFor(null);
  };
  const onTogglePublish = async (quiz: Quiz) => {
    const saved = await client.updateQuiz({
      ...quiz,
      published: !quiz.published,
    });
    setQuizzes(quizzes.map((q) => (q._id === quiz._id ? saved : q)));
    setMenuFor(null);
  };

  const sorted = quizzes
    .filter((q) => q.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "due")
        return (a.dueDate || "").localeCompare(b.dueDate || "");
      if (sortBy === "available")
        return (a.availableDate || "").localeCompare(b.availableDate || "");
      return a.title.localeCompare(b.title);
    });

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <input
          placeholder="Search for Quiz"
          id="wd-search-quiz"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
        />
        <div className="flex items-center gap-2">
          <label className="text-sm">
            Sort by{" "}
            <select
              id="wd-sort-quizzes"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm"
            >
              <option value="name">Name</option>
              <option value="due">Due date</option>
              <option value="available">Available date</option>
            </select>
          </label>
          {isFaculty && (
            <button
              id="wd-add-quiz"
              type="button"
              onClick={onAddQuiz}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Quiz
            </button>
          )}
        </div>
      </div>
      <h3 className="mb-3 rounded bg-neutral-200 p-3 text-lg">
        Assignment Quizzes
      </h3>
      {sorted.length === 0 && (
        <p
          id="wd-quizzes-empty"
          className="rounded border border-dashed border-neutral-300 p-4 text-neutral-600"
        >
          {isFaculty
            ? "No quizzes yet. Click the + Quiz button to add one."
            : "No quizzes are published for this course yet."}
        </p>
      )}
      <ul id="wd-quiz-list" className="m-0 list-none p-0">
        {sorted.map((quiz) => (
          <li
            key={quiz._id}
            className="wd-quiz-list-item relative mb-3 flex items-start gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3"
          >
            <FaRocket
              className={`mt-1 shrink-0 text-xl ${quiz.published ? "text-green-700" : "text-neutral-400"}`}
            />
            <div className="flex-1">
              <Link
                href={`/courses/${courseId}/quizzes/${quiz._id}`}
                className="wd-quiz-link font-semibold text-neutral-900 no-underline"
              >
                {quiz.title}
              </Link>
              <div className="mt-1 text-sm text-neutral-600">
                <b>{availability(quiz)}</b> | Due {formatDate(quiz.dueDate)} |{" "}
                {totalPoints(quiz)} pts | {quiz.questions?.length ?? 0}{" "}
                Questions
                {!isFaculty && scores[quiz._id] !== undefined && (
                  <span className="wd-quiz-score">
                    {" "}
                    | Score {scores[quiz._id]}/{totalPoints(quiz)}
                  </span>
                )}
              </div>
            </div>
            {isFaculty && (
              <>
                <button
                  type="button"
                  title={
                    quiz.published
                      ? "Published, click to unpublish"
                      : "Unpublished, click to publish"
                  }
                  onClick={() => onTogglePublish(quiz)}
                  className="wd-quiz-publish text-lg"
                >
                  {quiz.published ? "✅" : "🚫"}
                </button>
                <button
                  type="button"
                  aria-label="Quiz menu"
                  onClick={() =>
                    setMenuFor(menuFor === quiz._id ? null : quiz._id)
                  }
                  className="wd-quiz-menu text-xl"
                >
                  <IoEllipsisVertical />
                </button>
                {menuFor === quiz._id && (
                  <div className="absolute right-3 top-10 z-10 flex w-36 flex-col rounded border border-neutral-300 bg-white text-sm shadow">
                    <Link
                      href={`/courses/${courseId}/quizzes/${quiz._id}`}
                      className="px-3 py-2 text-neutral-900 no-underline hover:bg-neutral-100"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(quiz._id)}
                      className="px-3 py-2 text-left hover:bg-neutral-100"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePublish(quiz)}
                      className="px-3 py-2 text-left hover:bg-neutral-100"
                    >
                      {quiz.published ? "Unpublish" : "Publish"}
                    </button>
                  </div>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
