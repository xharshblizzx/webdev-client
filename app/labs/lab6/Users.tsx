"use client";
import { useEffect, useState } from "react";
import * as client from "./client";

type User = {
  _id: string;
  firstName?: string;
  lastName?: string;
  username: string;
  email?: string;
  role?: string;
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const fetchUsers = async () => setUsers(await client.findAllUsers());
  useEffect(() => {
    fetchUsers();
  }, []);
  const filterByRole = async (next: string) => {
    setRole(next);
    if (next) setUsers(await client.findUsersByRole(next));
    else await fetchUsers();
  };
  const filterByName = async (next: string) => {
    setName(next);
    if (next) setUsers(await client.findUsersByPartialName(next));
    else await fetchUsers();
  };
  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      email: `email${users.length + 1}@neu.edu`,
      section: "S101",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };
  const saveName = async () => {
    if (!editing) return;
    const [firstName, ...rest] = editName.split(" ");
    await client.updateUser({
      ...editing,
      firstName,
      lastName: rest.join(" ") || editing.lastName,
    });
    setEditing(null);
    await fetchUsers();
  };
  return (
    <div id="wd-lab6-users">
      <h3>Users</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button
          type="button"
          id="wd-add-people"
          className="rounded bg-red-600 px-3 py-1.5 text-sm text-white"
          onClick={createUser}
        >
          + Users
        </button>
        <input
          className="wd-filter-by-name rounded border border-neutral-300 px-2 py-1"
          placeholder="Search people"
          value={name}
          onChange={(e) => filterByName(e.target.value)}
        />
        <select
          className="wd-select-role rounded border border-neutral-300 px-2 py-1"
          value={role}
          onChange={(e) => filterByRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Email</th>
            <th className="p-2"></th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="p-2">
                {editing?._id === user._id ? (
                  <input
                    className="rounded border border-neutral-300 px-2 py-0.5"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveName()}
                  />
                ) : (
                  <span
                    className="cursor-pointer"
                    onClick={() => {
                      setEditing(user);
                      setEditName(
                        `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
                      );
                    }}
                  >
                    {user.firstName} {user.lastName}
                  </span>
                )}
              </td>
              <td className="p-2">{user.role}</td>
              <td className="p-2">{user.email}</td>
              <td className="p-2">
                <button
                  type="button"
                  className="rounded bg-red-600 px-2 py-0.5 text-xs text-white"
                  onClick={async () => {
                    await client.deleteUser(user._id);
                    await fetchUsers();
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 text-xs text-neutral-500">
        Click a name to edit it, then press Enter.
      </p>
      <hr />
    </div>
  );
}
