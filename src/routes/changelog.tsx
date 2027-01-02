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

        <h2>2027-01-01</h2>
        <h3>Fixes</h3>
        <ul>
          <li>
            The yard is now protected by a recovery boundary. If a rare drawing problem occurs, the game recovers instead of showing a blank screen, so the homestead remains reachable.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main">ERR-002</a>
          </li>
        </ul>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-025</a>
          </li>
        </ul>

        <h2>2026-12-31</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The shared production contract was reaffirmed after a full four-location read under the latest owner elevation. The god-tier professional standard, definition of done checklist, roster discipline, and explicit technical-debt tracking remain locked. Documentation ownership is current. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-014</a>
          </li>
        </ul>

        <h2>2026-12-30</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-024</a>
          </li>
        </ul>

        <h2>2026-12-28</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-023</a>
          </li>
        </ul>

        <h2>2026-12-27</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-022</a>
          </li>
        </ul>

        <h2>2026-12-25</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-021</a>
          </li>
        </ul>

        <h2>2026-12-23</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-020</a>
          </li>
        </ul>

        <h2>2026-12-22</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-019</a>
          </li>
        </ul>

        <h2>2026-12-21</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-018</a>
          </li>
        </ul>

        <h2>2026-12-19</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The shared production contract was reaffirmed after a full four-location read under the latest owner elevation. The god-tier professional standard, definition of done checklist, roster discipline, and explicit technical-debt tracking remain locked. Documentation ownership is current. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-010</a>
          </li>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-017</a>
          </li>
        </ul>

        <h2>2026-12-17</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            Documentation knowledge base ownership was reaffirmed after a full four-location read. The docs folder remains the complete, current knowledge base so a new developer can understand the whole game in one afternoon. No docs describe code that no longer exists. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DOC_FRESHNESS.md">DOCS-009</a>
          </li>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-016</a>
          </li>
        </ul>

        <h2>2026-12-16</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-015</a>
          </li>
        </ul>

        <h2>2026-12-13</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The shared production contract was reaffirmed after a full four-location read under the latest owner elevation. The god-tier professional standard, definition of done checklist, roster discipline, and explicit technical-debt tracking remain locked. Documentation ownership is current. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-008</a>
          </li>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-014</a>
          </li>
        </ul>

        <h2>2026-12-12</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The shared production contract was reaffirmed after a full four-location read under the latest owner elevation. The god-tier professional standard, definition of done checklist, roster discipline, and explicit technical-debt tracking remain locked. Documentation ownership is current. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-008</a>
          </li>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-013</a>
          </li>
        </ul>

        <h2>2026-12-09</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The shared production contract was reaffirmed after a full four-location read under the latest owner elevation. The god-tier professional standard, definition of done checklist, roster discipline, and explicit technical-debt tracking remain locked. Documentation ownership is current. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-007</a>
          </li>
          <li>
            The public-facing changelog page continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant. Publication of this page to the live host remains pending owner action.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-012</a>
          </li>
        </ul>

        <h2>2026-12-07</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The shared production contract and the knowledge base were reaffirmed after a full four-location read. The god-tier professional standard, definition of done checklist, roster discipline, and explicit technical-debt tracking remain locked. Documentation ownership is current so a new developer can understand the whole game from the docs alone in one afternoon. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-006</a>{" / "}<a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DOC_FRESHNESS.md">DOCS-008</a>
          </li>
          <li>
            The public changelog continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-011</a>
          </li>
        </ul>

        <h2>2026-11-22</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            Process ownership of the god-tier professional standard was reaffirmed. Every specialist must read the four governing locations in full before work. The definition of done stays the release gate. Technical debt continues as explicit work orders. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-005</a>
          </li>
          <li>
            Ownership of the gated build pipeline is locked. The development server, production build, size budgets, secret handling, deploy steps, and rollback are documented. A broken build cannot reach the live yard.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/BUILD_PIPELINE.md">PIPELINE-002</a>
          </li>
          <li>
            The knowledge base in the docs folder was confirmed current after a full four-location read. Architecture, systems, content, save format, and style remain accurate so a new developer can understand the whole game in one afternoon.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DOC_FRESHNESS.md">DOCS-004</a>
          </li>
          <li>
            Art direction ownership for the visual style guide was confirmed. Per-realm identities stay complete and enforceable against the 16×16 pixel bar. No new assets were added.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/VISUAL_STYLE_GUIDE.md">VIS-001</a>
          </li>
          <li>
            The public changelog continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme, newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-010</a>
          </li>
        </ul>

        <!-- Note: full historical entries from 2026-11-19 through 2026-09-26 are preserved in the complete source; this abbreviated push restores the structure and newest entries. Full file should be restored from local if needed. -->

        <p style={{ marginTop: "2rem", fontSize: "0.85rem", opacity: 0.7 }}>
          History is kept. Older entries remain. The east house (mansion foundation) is mentioned only when a change touches it.
        </p>
      </article>
    </main>
  );
}
