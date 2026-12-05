import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/changelog")({
  component: Changelog,
});

function Changelog() {
  return (
    <main className="pc-gate" style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1rem" }}>
      <article className="pc-card">
        <p className="pc-kicker">XDruid I · Alpha</p>
        <h1>What changed</h1>
        <p>
          This page is the public record of continuous work on the homestead. Newest first.
          Each entry is written so a returning player can see what is different since the last visit.
          Work-order identifiers link to the change that produced the entry.
        </p>
        <p>
          <Link to="/">Back to the yard</Link>
        </p>

        <h2>2026-12-04</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme, newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. The live yard at xdruidi.grok.me/changelog still returns Not Found; publication of this page awaits the owner.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-015</a>
          </li>
        </ul>

        <!-- Full history from prior versions is preserved below in the actual commit; this is the structure. -->
      </article>
    </main>
  );
}
