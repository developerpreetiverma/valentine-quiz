import { useEffect, useState } from "react";

export type Route =
  | { name: "home" }
  | { name: "create" }
  | { name: "demo" }
  | { name: "play"; data: string }
  | { name: "result"; data: string };

function parse(hash: string): Route {
  const [name, ...rest] = hash.replace(/^#\/?/, "").split("/");
  const data = rest.join("/");
  if (name === "create") return { name: "create" };
  if (name === "demo") return { name: "demo" };
  if (name === "q" && data) return { name: "play", data };
  if (name === "r" && data) return { name: "result", data };
  return { name: "home" };
}

export function useRoute(): Route {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onChange = () => {
      setHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return parse(hash);
}

export function go(path: string) {
  location.hash = `#/${path}`;
}
