import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;
const USERS_API = `${HTTP_SERVER}/api/users`;

export const fetchLab6Status = async () => {
  const { data } = await axios.get(`${HTTP_SERVER}/lab6/status`);
  return data;
};
export const fetchTodos = async (completed?: boolean) => {
  const url =
    completed === undefined ? TODOS_API : `${TODOS_API}?completed=${completed}`;
  const { data } = await axios.get(url);
  return data;
};
export const fetchTodoById = async (id: string) => {
  const { data } = await axios.get(`${TODOS_API}/${id}`);
  return data;
};
export const createTodo = async (todo: {
  title: string;
  completed: boolean;
}) => {
  const { data } = await axios.post(TODOS_API, todo);
  return data;
};
export const updateTodo = async (
  id: string,
  updates: Record<string, unknown>,
) => {
  const { data } = await axios.put(`${TODOS_API}/${id}`, updates);
  return data;
};
export const deleteTodo = async (id: string) => {
  const { data } = await axios.delete(`${TODOS_API}/${id}`);
  return data;
};
export const findAllUsers = async () => {
  const { data } = await axios.get(USERS_API);
  return data;
};
export const findUsersByRole = async (role: string) => {
  const { data } = await axios.get(`${USERS_API}?role=${role}`);
  return data;
};
export const findUsersByPartialName = async (name: string) => {
  const { data } = await axios.get(
    `${USERS_API}?name=${encodeURIComponent(name)}`,
  );
  return data;
};
export const createUser = async (user: Record<string, unknown>) => {
  const { data } = await axios.post(USERS_API, user);
  return data;
};
export const updateUser = async (
  user: { _id: string } & Record<string, unknown>,
) => {
  const { data } = await axios.put(`${USERS_API}/${user._id}`, user);
  return data;
};
export const deleteUser = async (userId: string) => {
  const { data } = await axios.delete(`${USERS_API}/${userId}`);
  return data;
};
