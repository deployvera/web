import { redirect } from "react-router";

export function loader() {
  return redirect("/clientarea");
}

export default function ClientPanelRedirect() {
  return null;
}



