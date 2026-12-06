import QuestionView from "./QuestionView";
import { totalPoints, type Quiz, type QuestionResult } from "./quiz";

export default function QuizResults({
  quiz,
  score,
  results,
  answers,
  showCorrect,
  heading,
}: {
  quiz: Quiz;
  score: number;
  results: QuestionResult[];
  answers: Record<string, string>;
  showCorrect: boolean;
  heading: string;
}) {
  return (
    <div id="wd-quiz-results">
      <h3 className="mb-1 text-lg font-semibold">{heading}</h3>
      <p id="wd-quiz-score" className="mb-3 rounded bg-neutral-100 px-3 py-2">
        Score: <b>{score}</b> out of {totalPoints(quiz)}
      </p>
      {quiz.questions.map((question, index) => (
        <QuestionView
          key={question._id}
          question={question}
          number={index + 1}
          answer={answers[question._id] ?? ""}
          result={
            results.find((r) => r.question === question._id)?.correct ?? false
          }
          showCorrect={showCorrect}
          locked
        />
      ))}
    </div>
  );
}
