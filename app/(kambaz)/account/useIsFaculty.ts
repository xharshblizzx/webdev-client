import { useAccountContext } from "./AccountContext";

export default function useIsFaculty() {
  const { currentUser } = useAccountContext();
  return currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
}
