import Link from "next/link";

export default function Landing() {
  return (
    <div id="wd-landing" className="max-w-2xl">
      <h1 className="mb-2 text-3xl font-semibold">Kambaz Quizzes</h1>
      <p className="mb-4 text-neutral-700">
        Final project for CS 4550 Web Development: a Quizzes section for Kambaz. Faculty can create,
        edit, preview, publish and delete quizzes, and students can take them and see their scores.
      </p>
      <ul className="mb-4 list-disc ps-6">
        <li>
          <Link href="/team" id="wd-team-link">
            Team, sections and GitHub repositories
          </Link>
        </li>
        <li>
          <Link href="/account/signin" id="wd-signin-link">
            Sign in to Kambaz
          </Link>
        </li>
        <li>
          <Link href="/account/signup" id="wd-signup-link">
            Sign up as a Student or Faculty
          </Link>
        </li>
        <li>
          <Link href="/labs" id="wd-labs-link">
            Labs
          </Link>
        </li>
      </ul>
      <p className="text-sm text-neutral-600">
        Try it: sign in as faculty with <code>nick_fury</code> / <code>fury123</code> or as a student with{" "}
        <code>iron_man</code> / <code>stark123</code>, then open a course and click Quizzes.
      </p>
    </div>
  );
}
