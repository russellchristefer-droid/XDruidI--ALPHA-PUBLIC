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

        <h2>2026-11-19</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-009</a>
          </li>
        </ul>

        <h2>2026-11-17</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-008</a>
          </li>
        </ul>

        <h2>2026-11-16</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog continues as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme (realism, systems, content, fixes), newest first, each linking to its work-order ID, remain in the public source. History is never removed. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-007</a>
          </li>
          <li>
            Process ownership of the professional development standard has been explicitly assigned to the roster. The living constitution, definition-of-done checklist as release gate, and explicit technical-debt tracking as work orders remain locked and elevated. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-004</a>
          </li>
        </ul>

        <h2>2026-11-14</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog is maintained as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme, newest first, each linking to its work-order ID, remain in the public source. History is preserved. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-006</a>
          </li>
          <li>
            The project knowledge base in the docs folder is kept complete and current. Architecture, system maps, content registry, save format, extension API, style guide, and the plain-English README are up to date. A new developer can understand the whole game from the docs alone in one afternoon.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">DOCS-001</a>
          </li>
          <li>
            Semantic versioning is established. Release notes are generated from work orders and changelog entries. A VERSION file the game reads at runtime is in place. Prior versions can be rebuilt from git tags. Version bumps occur only on successful gated deploys. The public roadmap distinguishes committed work from aspirations.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/RELEASE_MANAGEMENT.md">REL-001</a>
          </li>
        </ul>

        <h2>2026-11-13</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog is maintained as the visible proof of continuous development. Dated entries in plain language a non-developer can read, grouped by theme, newest first, each linking to its work-order ID, remain in the public source. History is preserved. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-005</a>
          </li>
          <li>
            The build pipeline is now documented as a living, gated process. Typecheck, lint, tests, production build, and bundle size budgets must all pass before any commit can reach the live yard. Manual copy-paste deploys are forbidden. Saves and the current live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/BUILD_PIPELINE.md">PIPELINE-001</a>
          </li>
        </ul>

        <h2>2026-11-12</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            Individual animals and the cat now retain typed persistent memory across sessions. Bond emerges from repeated interaction. Old saves are migrated safely. The difference is visible in behavior; there is no menu toggle.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">MEMORY-001</a>
          </li>
        </ul>

        <h2>2026-11-11</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog is kept as the visible proof of continuous development. Dated entries in plain language, grouped by theme, newest first, each linking to its work-order ID, remain in the public source. History is preserved. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-004</a>
          </li>
        </ul>

        <h2>2026-11-10</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog remains the visible proof of continuous development. A returning visitor sees dated entries in plain language, grouped by theme, newest first, each linking to the work-order that produced it. History is preserved. The east house is mentioned only when relevant.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-003</a>
          </li>
        </ul>

        <h2>2026-11-09</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The public changelog is maintained as the visible proof of continuous development. Entries stay in plain language a returning player can read at a glance, grouped by theme, newest first, with links to the work-order that produced each change. History is never removed. The east house is mentioned only when a change actually touches it.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commits/main/src/routes/changelog.tsx">CHANGELOG-002</a>
          </li>
        </ul>

        <h2>2026-11-05</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The shared production contract was reaffirmed and elevated once more. The god-tier professional standard for perfect pixel-grid integrity, nearest-neighbor sampling only, disciplined 16×16 density, material-accurate response, and cause-and-effect realism remains locked. The definition of done stays the release gate. Technical debt continues to be tracked as explicit work orders. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/blob/main/docs/DRUIDI_BOT_CONTRACT.md">PROCESS-003</a>
          </li>
        </ul>

        <h2>2026-11-03</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The shared production contract that every specialist bot must read and obey was restored and elevated after it was accidentally emptied. The god-tier professional standard for perfect pixel-grid integrity, nearest-neighbor sampling, disciplined 16×16 density, material-accurate response, and cause-and-effect realism is locked. The definition of done remains the release gate for every slice. Technical debt stays tracked as explicit work orders. Saves and the live yard are unaffected.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/ef8f7c1a8c9f81c6d8ee49c36e316f9af279f278">PROCESS-002</a>
          </li>
        </ul>

        <h2>2026-10-31</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            Every change to the code is now checked automatically before it is merged: the yard is built, its types and style are checked, and its tests are run. Nothing is deployed by this check. Saves are not affected.{" "}
            CI-001
          </li>
          <li>
            The optional local usage record no longer writes the realm name over the type of a portal visit, so portal visits are counted correctly. Records already kept are left as they are.{" "}
            CI-001
          </li>
          <li>
            If the yard hits an error, the crash notice from ERR-001 is now actually shown, instead of a blank page. When the owner turns it on, the error is also reported to the project's error tracker with no personal data, so it can be fixed. Saves are not affected.{" "}
            OBS-001
          </li>
        </ul>
        <h3>Saves</h3>
        <ul>
          <li>
            If your save cannot be read, the yard now tells you plainly: either that it restored from a backup, or that none could be read and a new homestead was started. The note stays until you press OK. Bad copies are always kept aside, never deleted, and an older kept copy is never overwritten by a newer one.{" "}
            SAVE-005
          </li>
          <li>
            A harvest, or any other timed action, is now saved when it finishes, and the yard also saves when you switch tabs or close the window. A reload no longer loses the last thing you did.{" "}
            SAVE-006
          </li>
        </ul>

        <h2>2026-10-29</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The way the project is developed is now locked to a higher standard of care. Ownership of the process is clear, every change must pass a strict definition of done, and technical debt is tracked as explicit work orders instead of being left silent.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/b0fe54635b2cc275e8974700263c2c538797e7a3">PROCESS-001</a>
          </li>
          <li>
            New content — crops, creatures, items, realms, rituals, and sounds — can now be added by dropping a simple definition file into a registry. The engine loads it safely, checks it, and keeps a broken file from harming the yard or the save. The interface is versioned so older additions keep working.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/945889c663db93801cd23b75b804980cdac11baa">MOD-001</a>
          </li>
        </ul>
        <h3>Content</h3>
        <ul>
          <li>
            The docs now show exactly how a non-engineer can add one new crop by following a single example. The pumpkin is the working sample.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/5e0bb2b4efb23410291a46ebef7ae182764129cb">MOD-001</a>
          </li>
        </ul>

        <h2>2026-10-27</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            A quiet local record of how the yard is used can now be kept if you choose it. It stays on your computer, covers the session, actions, portals, skills, saves, and how smoothly the yard runs, and shows a simple page of what happened. Nothing is sent away.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/c16d2a89691efb7d2ad9883940ab2fa4d14e2149">ANALYTICS-001</a>
          </li>
          <li>
            The words the yard uses can now be swapped for another language. English is the starting set, ready for others to be added later.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/b8644d150228df9de02d71e67ed433fe07e58196">I18N-001</a>
          </li>
        </ul>

        <h2>2026-10-26</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The project knowledge base is now public and complete enough that a new developer can understand the whole alpha from the docs folder alone in one afternoon. Architecture, systems, content registry, save format, style, and freshness checks are dated and cross-linked.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/acc724f48a850e6771d99317da0194826d4a6097">DOC-KB-001</a>
          </li>
          <li>
            This public changelog page was added so a returning visitor can see at once what has changed. Entries are plain language, newest first, grouped by theme, and each links to the work that produced it. Older history is kept.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/f0edbaf92b76e6e86bd8c1c9bf5b3a0057d4c5b1">CHANGELOG-001</a>
          </li>
        </ul>

        <h2>2026-09-28</h2>
        <h3>Content</h3>
        <ul>
          <li>
            The SNES cartridge and the Python desktop window now mark the goat pen and Xiang Su, and the Python window walks the same yard and zooms with the wheel.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/5126bd73209996135e2bcb3cbf017f8bc904752f">SIDECAR-001</a>
          </li>
        </ul>

        <h2>2026-09-27</h2>
        <h3>Systems</h3>
        <ul>
          <li>
            The yard is playable on phones and computers. Heavy plates are cached, fewer images load at once on a phone, touch buttons no longer cover the prompt, the pond is stocked from the fish sheet, and legal and security notes are published.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/f55f1faae29db552787e1d13250ff75f0942dbbd">PLAYABLE-001</a>
          </li>
          <li>
            An SNES LoROM cartridge sidecar was added. It walks the yard, west into Naraka, east into Svarga.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/92f48625fd6eadb932170f7da750f167f9b2f0ad">SNES-001</a>
          </li>
        </ul>
        <h3>Realism</h3>
        <ul>
          <li>
            Svarga and Naraka portals received matching lands, stone, vines, runes, rising light, gold toraṇa for the east gate, and a horned lintel for the west gate. Farm green was stripped from the Svarga flourish.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/395f1d891ca805e271e8cace8f8786c5c128a20b">PORTALS-001</a>
          </li>
        </ul>
        <h3>Fixes</h3>
        <ul>
          <li>
            Working undo, save, and stamp tools were added to the developer console. The console now explains the note and keeps a live view.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/91b5777f15100bc723a794d4b36527b960cae522">DEV-001</a>
          </li>
        </ul>

        <h2>2026-09-26</h2>
        <h3>Fixes</h3>
        <ul>
          <li>
            Farmer walk frames were corrected. The meadow remains grass and the path stays the path.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/cd2a90b16794b053d06249c016e77a94630bed91">FRAMES-001</a>
          </li>
        </ul>
        <h3>Systems</h3>
        <ul>
          <li>
            The farmer can now tend the beds. An autonomy switch was added. Day and night light, rain, and thunder that water the land were introduced. Wind audio with a volume slider and mute was added.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/0d7a70935aba43194e8528c7e9ea117f199d5bc8">AUTONOMY-001</a>
          </li>
        </ul>
        <h3>Content</h3>
        <ul>
          <li>
            Front and back walk frames for the goddess were added.{" "}
            <a href="https://github.com/russellchristefer-droid/XDruidI--ALPHA-PUBLIC/commit/60d5a9bdbe5051dc0a366cc1ae520733265d759b">GODDESS-001</a>
          </li>
        </ul>

        <p style={{ marginTop: "2rem", fontSize: "0.85rem", opacity: 0.7 }}>
          History is kept. Older entries remain. The east house (mansion foundation) is mentioned only when a change touches it.
        </p>
      </article>
    </main>
  );
}
