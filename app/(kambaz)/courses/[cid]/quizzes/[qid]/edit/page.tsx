"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Editor from "react-simple-wysiwyg";
import { FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import * as client from "../../client";
import QuestionEditor from "../../QuestionEditor";
import {
  ASSIGNMENT_GROUPS,
  newQuestion,
  QUESTION_TYPES,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  safeHtml,
  totalPoints,
  type Question,
  type Quiz,
} from "../../quiz";
import useIsFaculty from "../../../../../account/useIsFaculty";

const field = "w-full rounded border border-neutral-300 px-3 py-1.5";
const label = "font-medium sm:w-48 sm:text-right";
const row = "mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4";

export default function QuizEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const isFaculty = useIsFaculty();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [tab, setTab] = useState<"details" | "questions">("details");
  const [editing, setEditing] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => setQuiz(await client.findQuizById(quizId));
    load();
    if (
      new URLSearchParams(window.location.search).get("tab") === "questions"
    ) {
      setTab("questions");
    }
  }, [quizId]);
  if (!isFaculty) return <p>Only faculty can edit quizzes.</p>;
  if (!quiz) return <p>Loading quiz...</p>;

  const set = (changes: Partial<Quiz>) => setQuiz({ ...quiz, ...changes });
  const base = `/courses/${courseId}/quizzes`;
  const save = async (changes: Partial<Quiz> = {}) =>
    client.updateQuiz({ ...quiz, ...changes });
  const onSave = async () => {
    await save();
    router.push(`${base}/${quizId}`);
  };
  const onSaveAndPublish = async () => {
    await save({ published: true });
    router.push(base);
  };
  const onAddQuestion = () => {
    const question = newQuestion();
    set({ questions: [...quiz.questions, question] });
    setEditing([...editing, question._id]);
  };
  const onUpdateQuestion = (question: Question) => {
    set({
      questions: quiz.questions.map((q) =>
        q._id === question._id ? question : q,
      ),
    });
    setEditing(editing.filter((id) => id !== question._id));
  };

  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      <div className="mb-2 text-right text-sm">
        Points {totalPoints(quiz)} |{" "}
        {quiz.published ? "✅ Published" : "🚫 Not Published"}
      </div>
      <div className="mb-4 flex border-b border-neutral-300">
        {(["details", "questions"] as const).map((name) => (
          <button
            key={name}
            type="button"
            id={`wd-quiz-tab-${name}`}
            onClick={() => setTab(name)}
            className={`px-4 py-2 capitalize ${
              tab === name
                ? "rounded-t border border-b-white border-neutral-300 bg-white text-neutral-900"
                : "text-red-600"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {tab === "details" && (
        <div id="wd-quiz-details-editor">
          <input
            id="wd-quiz-title"
            className={`${field} mb-3`}
            value={quiz.title}
            onChange={(e) => set({ title: e.target.value })}
          />
          <p className="mb-1 text-sm">Quiz Instructions:</p>
          <div className="mb-4">
            <Editor
              value={quiz.description}
              onChange={(e) => set({ description: e.target.value })}
            />
          </div>
          <div className={row}>
            <label className={label} htmlFor="wd-quiz-type">
              Quiz Type
            </label>
            <select
              id="wd-quiz-type"
              className={`${field} bg-white`}
              value={quiz.quizType}
              onChange={(e) => set({ quizType: e.target.value })}
            >
              {Object.entries(QUIZ_TYPES).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
          <div className={row}>
            <span className={label}>Points</span>
            <span id="wd-quiz-points">
              {totalPoints(quiz)} (sum of the question points)
            </span>
          </div>
          <div className={row}>
            <label className={label} htmlFor="wd-quiz-group">
              Assignment Group
            </label>
            <select
              id="wd-quiz-group"
              className={`${field} bg-white`}
              value={quiz.assignmentGroup}
              onChange={(e) => set({ assignmentGroup: e.target.value })}
            >
              {Object.entries(ASSIGNMENT_GROUPS).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3 sm:ms-52">
            <b>Options</b>
            <label className="mt-1 flex items-center gap-2">
              <input
                type="checkbox"
                checked={quiz.shuffleAnswers}
                onChange={(e) => set({ shuffleAnswers: e.target.checked })}
              />
              Shuffle Answers
            </label>
            <label className="mt-1 flex items-center gap-2">
              Time Limit
              <input
                type="number"
                min={1}
                className="w-20 rounded border border-neutral-300 px-2 py-1"
                value={quiz.timeLimit}
                onChange={(e) =>
                  set({ timeLimit: Number(e.target.value) || 1 })
                }
              />
              Minutes
            </label>
            <label className="mt-1 flex items-center gap-2">
              <input
                type="checkbox"
                checked={quiz.multipleAttempts}
                onChange={(e) => set({ multipleAttempts: e.target.checked })}
              />
              Allow Multiple Attempts
            </label>
            {quiz.multipleAttempts && (
              <label className="mt-1 flex items-center gap-2">
                How Many Attempts
                <input
                  type="number"
                  min={1}
                  className="w-20 rounded border border-neutral-300 px-2 py-1"
                  value={quiz.howManyAttempts}
                  onChange={(e) =>
                    set({ howManyAttempts: Number(e.target.value) || 1 })
                  }
                />
              </label>
            )}
            <label className="mt-1 flex items-center gap-2">
              Show Correct Answers
              <select
                className="rounded border border-neutral-300 bg-white px-2 py-1"
                value={quiz.showCorrectAnswers}
                onChange={(e) => set({ showCorrectAnswers: e.target.value })}
              >
                {Object.entries(SHOW_CORRECT_ANSWERS).map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-1 flex items-center gap-2">
              Access Code
              <input
                className="rounded border border-neutral-300 px-2 py-1"
                value={quiz.accessCode}
                onChange={(e) => set({ accessCode: e.target.value })}
              />
            </label>
            <label className="mt-1 flex items-center gap-2">
              <input
                type="checkbox"
                checked={quiz.oneQuestionAtATime}
                onChange={(e) => set({ oneQuestionAtATime: e.target.checked })}
              />
              One Question at a Time
            </label>
            <label className="mt-1 flex items-center gap-2">
              <input
                type="checkbox"
                checked={quiz.webcamRequired}
                onChange={(e) => set({ webcamRequired: e.target.checked })}
              />
              Webcam Required
            </label>
            <label className="mt-1 flex items-center gap-2">
              <input
                type="checkbox"
                checked={quiz.lockQuestionsAfterAnswering}
                onChange={(e) =>
                  set({ lockQuestionsAfterAnswering: e.target.checked })
                }
              />
              Lock Questions After Answering
            </label>
          </div>
          <div className="mb-3 rounded border border-neutral-300 p-3 sm:ms-52">
            <b>Assign</b>
            <label
              className="mt-2 block text-sm font-medium"
              htmlFor="wd-quiz-due"
            >
              Due
            </label>
            <input
              id="wd-quiz-due"
              type="datetime-local"
              className={field}
              value={quiz.dueDate}
              onChange={(e) => set({ dueDate: e.target.value })}
            />
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <label
                  className="block text-sm font-medium"
                  htmlFor="wd-quiz-available"
                >
                  Available from
                </label>
                <input
                  id="wd-quiz-available"
                  type="datetime-local"
                  className={field}
                  value={quiz.availableDate}
                  onChange={(e) => set({ availableDate: e.target.value })}
                />
              </div>
              <div className="flex-1">
                <label
                  className="block text-sm font-medium"
                  htmlFor="wd-quiz-until"
                >
                  Until
                </label>
                <input
                  id="wd-quiz-until"
                  type="datetime-local"
                  className={field}
                  value={quiz.untilDate}
                  onChange={(e) => set({ untilDate: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "questions" && (
        <div id="wd-quiz-questions-editor">
          {quiz.questions.length === 0 && (
            <p className="mb-3 rounded border border-dashed border-neutral-300 p-4 text-neutral-600">
              No questions yet. Click + New Question to add one.
            </p>
          )}
          {quiz.questions.map((question, index) =>
            editing.includes(question._id) ? (
              <QuestionEditor
                key={question._id}
                question={question}
                onSave={onUpdateQuestion}
                onCancel={() =>
                  setEditing(editing.filter((id) => id !== question._id))
                }
              />
            ) : (
              <div
                key={question._id}
                className="wd-question-preview mb-3 rounded border border-neutral-300 bg-white"
              >
                <div className="flex items-center justify-between bg-neutral-100 px-3 py-2">
                  <b>
                    Question {index + 1}: {question.title}
                  </b>
                  <span className="flex items-center gap-3 text-sm">
                    {QUESTION_TYPES[question.type]} | {question.points} pts
                    <FaPencilAlt
                      className="cursor-pointer text-blue-600"
                      title="Edit question"
                      onClick={() => setEditing([...editing, question._id])}
                    />
                    <FaTrash
                      className="cursor-pointer text-red-600"
                      title="Delete question"
                      onClick={() =>
                        set({
                          questions: quiz.questions.filter(
                            (q) => q._id !== question._id,
                          ),
                        })
                      }
                    />
                  </span>
                </div>
                <div
                  className="p-3"
                  dangerouslySetInnerHTML={{
                    __html: safeHtml(question.question),
                  }}
                />
              </div>
            ),
          )}
          <div className="text-center">
            <button
              id="wd-new-question"
              type="button"
              onClick={onAddQuestion}
              className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
            >
              <FaPlus /> New Question
            </button>
          </div>
        </div>
      )}

      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <button
          id="wd-quiz-cancel"
          type="button"
          onClick={() => router.push(base)}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
        >
          Cancel
        </button>
        <button
          id="wd-quiz-save-publish"
          type="button"
          onClick={onSaveAndPublish}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
        >
          Save &amp; Publish
        </button>
        <button
          id="wd-quiz-save"
          type="button"
          onClick={onSave}
          className="rounded bg-red-600 px-4 py-2 text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}
