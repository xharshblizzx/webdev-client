import { useState } from "react";
import Editor from "react-simple-wysiwyg";
import { FaTrash } from "react-icons/fa";
import { QUESTION_TYPES, type Question, type QuestionType } from "./quiz";

const field = "rounded border border-neutral-300 px-2 py-1";

export default function QuestionEditor({
  question,
  onSave,
  onCancel,
}: {
  question: Question;
  onSave: (question: Question) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Question>(question);
  const updateChoice = (id: string, text: string) =>
    setDraft({
      ...draft,
      choices: draft.choices.map((c) => (c._id === id ? { ...c, text } : c)),
    });
  const updateBlank = (index: number, text: string) =>
    setDraft({
      ...draft,
      blanks: draft.blanks.map((b, i) => (i === index ? text : b)),
    });

  return (
    <div className="wd-question-editor mb-4 rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 bg-neutral-100 p-3">
        <input
          className={field}
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          placeholder="Question title"
        />
        <select
          className={`${field} bg-white`}
          value={draft.type}
          onChange={(e) =>
            setDraft({ ...draft, type: e.target.value as QuestionType })
          }
        >
          {Object.entries(QUESTION_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <label className="ms-auto text-sm">
          pts:{" "}
          <input
            type="number"
            min={0}
            className={`${field} w-20`}
            value={draft.points}
            onChange={(e) =>
              setDraft({ ...draft, points: Number(e.target.value) || 0 })
            }
          />
        </label>
      </div>
      <div className="p-3">
        <p className="mb-2 text-sm text-neutral-600">
          {draft.type === "MULTIPLE_CHOICE" &&
            "Enter your question and multiple answers, then select the one correct answer."}
          {draft.type === "TRUE_FALSE" &&
            "Enter your question text, then select if True or False is the correct answer."}
          {draft.type === "FILL_IN_BLANK" &&
            "Enter your question text, then define all possible correct answers for the blank. Answers are not case sensitive."}
        </p>
        <b>Question:</b>
        <div className="mb-3 mt-1">
          <Editor
            value={draft.question}
            onChange={(e) => setDraft({ ...draft, question: e.target.value })}
          />
        </div>
        <b>Answers:</b>
        {draft.type === "MULTIPLE_CHOICE" && (
          <div className="mt-1">
            {draft.choices.map((choice, index) => (
              <div key={choice._id} className="mb-2 flex items-start gap-2">
                <label className="flex items-center gap-1 pt-1 text-sm">
                  <input
                    type="radio"
                    name={`correct-${draft._id}`}
                    checked={draft.correctChoice === choice._id}
                    onChange={() =>
                      setDraft({ ...draft, correctChoice: choice._id })
                    }
                  />
                  {draft.correctChoice === choice._id
                    ? "Correct Answer"
                    : `Possible Answer ${index + 1}`}
                </label>
                <textarea
                  className={`${field} flex-1`}
                  rows={2}
                  value={choice.text}
                  onChange={(e) => updateChoice(choice._id, e.target.value)}
                />
                <FaTrash
                  className="mt-2 cursor-pointer text-red-600"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      choices: draft.choices.filter(
                        (c) => c._id !== choice._id,
                      ),
                    })
                  }
                />
              </div>
            ))}
            <button
              type="button"
              className="text-sm text-red-600"
              onClick={() =>
                setDraft({
                  ...draft,
                  choices: [
                    ...draft.choices,
                    { _id: crypto.randomUUID(), text: "" },
                  ],
                })
              }
            >
              + Add Another Answer
            </button>
          </div>
        )}
        {draft.type === "TRUE_FALSE" && (
          <div className="mt-1 flex gap-4">
            {[true, false].map((value) => (
              <label key={String(value)} className="flex items-center gap-1">
                <input
                  type="radio"
                  name={`tf-${draft._id}`}
                  checked={draft.correctBoolean === value}
                  onChange={() => setDraft({ ...draft, correctBoolean: value })}
                />
                {value ? "True" : "False"}
              </label>
            ))}
          </div>
        )}
        {draft.type === "FILL_IN_BLANK" && (
          <div className="mt-1">
            {draft.blanks.map((blank, index) => (
              <div key={index} className="mb-2 flex items-center gap-2">
                <span className="text-sm">Possible Answer</span>
                <input
                  className={field}
                  value={blank}
                  onChange={(e) => updateBlank(index, e.target.value)}
                />
                <FaTrash
                  className="cursor-pointer text-red-600"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      blanks: draft.blanks.filter((_, i) => i !== index),
                    })
                  }
                />
              </div>
            ))}
            <button
              type="button"
              className="text-sm text-red-600"
              onClick={() =>
                setDraft({ ...draft, blanks: [...draft.blanks, ""] })
              }
            >
              + Add Another Answer
            </button>
          </div>
        )}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="rounded bg-red-600 px-3 py-1.5 text-sm text-white"
          >
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}
