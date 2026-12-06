import { Heart } from "./Hearts";

export function BrokenLink() {
  return (
    <main className="card narrow center">
      <Heart size={44} className="icon-heart muted-heart" />
      <h1 className="title">This love link is broken</h1>
      <p className="muted">
        It may have been cut off when it was shared. Ask for the full link again — or make your own quiz.
      </p>
      <div className="actions">
        <a className="btn primary" href="#/create">
          Create a quiz
        </a>
        <a className="btn ghost" href="#/">
          Home
        </a>
      </div>
    </main>
  );
}
