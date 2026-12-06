import { useMemo } from "react";
import { useRoute } from "./lib/router";
import { demoQuiz } from "./lib/quiz";
import { decodeQuiz, decodeResult } from "./lib/share";
import { Hearts } from "./components/Hearts";
import { Landing } from "./components/Landing";
import { Player } from "./components/Player";
import { Creator } from "./components/Creator";
import { Results } from "./components/Results";
import { BrokenLink } from "./components/BrokenLink";

export function App() {
  const route = useRoute();

  const page = useMemo(() => {
    switch (route.name) {
      case "create":
        return <Creator />;
      case "demo":
        return <Player key="demo" quiz={demoQuiz()} demo />;
      case "play": {
        const quiz = decodeQuiz(route.data);
        return quiz ? <Player key={route.data} quiz={quiz} /> : <BrokenLink />;
      }
      case "result": {
        const result = decodeResult(route.data);
        return result ? <Results result={result} /> : <BrokenLink />;
      }
      default:
        return <Landing />;
    }
  }, [route]);

  return (
    <>
      <Hearts />
      <div className="app">{page}</div>
    </>
  );
}
