import { FaCheck, FaTimes } from "react-icons/fa";
import { safeHtml, type Choice, type Question } from "./quiz";

export default function QuestionView({
  question,
  number,
  answer,
  onAnswer,
  choices,
  locked = false,
  result,
  showCorrect = false,
}: {
  question: Question;
  number: number;
  answer: string;
  onAnswer?: (value: string) => void;
  choices?: Choice[];
  locked?: boolean;
  result?: boolean;
  showCorrect?: boolean;
}) {
  const disabled = locked || !onAnswer;
  const border =
    result === undefined
      ? "border-neutral-300"
      : result
        ? "border-green-600"
        : "border-red-600";
  return (
    <div className={`wd-question mb-4 rounded border-2 ${border} bg-white`}>
      <div className="flex items-center justify-between bg-neutral-100 px-3 py-2">
        <b>
          Question {number}: {question.title}
        </b>
        <span className="flex items-center gap-2 text-sm">
          {result !== undefined &&
            (result ? (
              <FaCheck className="text-green-600" title="Correct" />
            ) : (
              <FaTimes className="text-red-600" title="Incorrect" />
            ))}
          {question.points} pts
        </span>
      </div>
      <div className="p-3">
        <div
          className="mb-3"
          dangerouslySetInnerHTML={{ __html: safeHtml(question.question) }}
        />
        {question.type === "MULTIPLE_CHOICE" &&
          (choices ?? question.choices).map((choice) => (
            <label
              key={choice._id}
              className="mb-1 flex items-center gap-2 border-t border-neutral-200 pt-1"
            >
              <input
                type="radio"
                name={`q-${question._id}`}
                checked={answer === choice._id}
                disabled={disabled}
                onChange={() => onAnswer?.(choice._id)}
              />
              <span>{choice.text}</span>
              {showCorrect && question.correctChoice === choice._id && (
                <span className="text-sm text-green-700">(correct answer)</span>
              )}
            </label>
          ))}
        {question.type === "TRUE_FALSE" &&
          ["true", "false"].map((value) => (
            <label
              key={value}
              className="mb-1 flex items-center gap-2 border-t border-neutral-200 pt-1"
            >
              <input
                type="radio"
                name={`q-${question._id}`}
                checked={answer === value}
                disabled={disabled}
                onChange={() => onAnswer?.(value)}
              />
              <span>{value === "true" ? "True" : "False"}</span>
              {showCorrect && String(question.correctBoolean) === value && (
                <span className="text-sm text-green-700">(correct answer)</span>
              )}
            </label>
          ))}
        {question.type === "FILL_IN_BLANK" && (
          <>
            <input
              className="rounded border border-neutral-300 px-2 py-1"
              value={answer}
              disabled={disabled}
              onChange={(e) => onAnswer?.(e.target.value)}
            />
            {showCorrect && (
              <p className="mt-1 text-sm text-green-700">
                Accepted answers: {question.blanks.filter(Boolean).join(", ")}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
