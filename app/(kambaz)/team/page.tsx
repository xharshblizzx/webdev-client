export default function Team() {
  const server = process.env.NEXT_PUBLIC_HTTP_SERVER;
  return (
    <div id="wd-team" className="max-w-2xl">
      <h1 className="mb-3 text-2xl font-semibold">Team</h1>
      <table className="mb-4 border-collapse text-left">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="py-1 pe-6">Name</th>
            <th className="py-1">Section</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="py-1 pe-6" id="wd-team-member">
              Harsh Dalal
            </td>
            <td className="py-1">CS 4550-01</td>
          </tr>
        </tbody>
      </table>
      <h2 className="mb-2 text-lg font-semibold">Source code</h2>
      <ul className="list-disc ps-6">
        <li>
          Front end (Next.js):{" "}
          <a href="https://github.com/xharshblizzx/webdev-client" id="wd-client-repo">
            github.com/xharshblizzx/webdev-client
          </a>
        </li>
        <li>
          Server (Node.js / Express):{" "}
          <a href="https://github.com/xharshblizzx/webdev-server" id="wd-server-repo">
            github.com/xharshblizzx/webdev-server
          </a>
        </li>
        <li>
          Live server:{" "}
          <a href={server} id="wd-server-live">
            {server}
          </a>
        </li>
      </ul>
    </div>
  );
}
