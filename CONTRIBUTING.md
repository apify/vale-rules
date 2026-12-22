# Contributing

## Rule ownership

Every rule has one canonical YAML file in one style:

- `styles/Apify/`: applicable across Docs, UI, and Content.
- `styles/ApifyDocs/`: specific to documentation tooling or document structure.
- `styles/ApifyUI/`: specific to interface strings and product interactions.
- `styles/ApifyContent/`: specific to editorial, marketing, Store, or Actor content.
- `styles/ApifyActorReadme/`: specific to Actor README requirements.

If a rule applies to more than one audience, put it in `Apify` instead of
copying it. Consumers compose styles through `BasedOnStyles`.

When adding or changing a rule, use YAML comments to explain where it applies
and why. A pattern found in a changelog may apply to docs, Actor READMEs, blog
posts, or Store copy too. Choose the style based on where the rule applies,
not where you found the pattern.

`ApifyContent` isn't limited to READMEs or changelogs. The consumer's config
selects styles for each file pattern. Comments and file suffixes don't select
styles.

Keep format-specific advice in publishing guides unless the config enforces
its assumptions. For example, a changelog may already show a “New” label.
That doesn't justify banning “New” from headings in other content.

## Rule files

A rule's filename is its public name. Vale addresses it as the style directory
plus the filename without the extension, so `styles/ApifyUI/VagueErrors.yml` is
`ApifyUI.VagueErrors` in a consumer's `.vale.ini`. Renaming the file renames the
rule and breaks every override that names it.

- Name files in `PascalCase`, matching the Google, Microsoft, Red Hat, and
  Elastic packages commonly used with these styles. Keep acronyms uppercase:
  `HTMLEntities`, `UIContextTerms`, `VagueCTAs`.
- Use the `.yml` extension, and pick a filename that no other style already uses.
  A duplicate filename shadows one of the rules because all five styles share a
  `StylesPath`.
- Every rule needs `extends`, `level`, and `message`.

Vale does not report unknown override names. A misspelled or outdated name fails
silently in the consumer.

## Severity

Severity describes confidence and impact, not audience:

- `suggestion`: judgment-based guidance that usually needs editorial review.
- `warning`: high-confidence style-guide violation.
- `error`: objective defect, accessibility failure, or prohibited terminology.

Changing a rule's audience requires moving its YAML file. Do not simulate an
audience profile by changing its severity.

## Versioning

- Patch: message, metadata, or regex corrections that do not expand matches.
- Minor: new rules at `suggestion` or `warning`, promotions below `error`,
  removed rules, or backward-compatible package improvements.
- Major: new `error` rules, promotions to `error`, renamed rules, and rules moved
  between styles.

Vale silently ignores overrides for rules that do not exist. Removing a rule only
drops its alerts, but renaming or moving one changes its fully qualified name
(for example, `ApifyUI.VagueErrors`). Existing overrides then stop applying, and
a rule a consumer turned off runs again at its default severity.

## Commits and pull request titles

Commit subjects follow [Conventional Commits](https://www.conventionalcommits.org):
`type: lowercase summary`, optionally scoped to a style, as in
`fix(ApifyUI): stop matching inside code spans`. The types in use are `feat`,
`fix`, `docs`, `chore`, `ci`, and `refactor`.

| Prefix | Release effect |
|---|---|
| `fix:` | Patch if the change does not expand matches; minor if it does; major if it now reports an error. |
| `feat:` | Minor. |
| `feat!:`, `fix!:`, or a `BREAKING CHANGE:` footer | Major. |
| `docs:`, `chore:`, `ci:`, `refactor:` | No release until the next `fix` or `feat`. |

These prefixes let maintainers derive the next version from the commit log. Mark
every major change from the versioning policy as breaking. This includes
promotions to `error` and renamed or moved rules.

Use the same format for pull request titles. When a branch has several commits,
the squash merge uses the title as the commit subject on `main`. Release notes
also use pull request titles. No automated check validates commit subjects or
pull request titles.

## Pull requests

1. Create a branch from `main` and open a pull request.
2. Link an issue or epic, or add the `adhoc` label. The pull request or linked
   issue must also have an estimate.
3. Format the pull request title as a conventional commit.
4. If the branch falls behind, use **Update branch** to merge `main` into the
   pull request branch. Rebase locally if you prefer a linear branch history.
5. Get one approval. Pushing another commit, including an update from `main`,
   dismisses the approval.
6. Squash merge the pull request.

Repository rules prevent direct pushes, force pushes, and deletion of `main`.
They also require a linear history and allow only squash merges. Administrators
cannot bypass these repository rules.

## Validation

Run these checks from the repository root with **Vale 3.24.0 or later** and
Node.js 18 or later. The package integration test also needs `bash`, `zip`, and
`unzip`. No npm dependencies are required:

```bash
node tools/build-generic-terms.mjs --check
vale --no-global --config=tests/.vale.ini test tests/rules.test.yml
for audience in docs ui content actor-readme; do
  vale --no-global --config="tests/audiences/$audience/.vale.ini" test "tests/audiences/$audience/scope.test.yml"
done
node --test tests/compatibility.test.mjs tests/actions.test.mjs tests/package.test.mjs tests/consumer-overrides.test.mjs
node tools/report-test-coverage.mjs
```

The native Vale suite checks exact diagnostic output, including false positives,
alert counts, messages, and locations. Rule cases run in isolation; project cases
run through `tests/.vale.ini` with all five styles enabled. Audience fixtures
separately check the documented Docs, UI, and Content combinations, including
Markdown, MDX mapping, HTML, and plain-text UI labels. This keeps unrelated rule
findings out of individual rule expectations while retaining configuration checks.
The smaller Node suite checks replacement actions and the absence of unsafe fixes,
which native output assertions do not expose. Selected safe replacements are applied and linted again to verify the
resulting text and confirm the original warning is gone.

Use Vale 3.24.0+ to pass the complete native suite. Vale 3.22.0 runs `vale test`
but misses two HTML bold-fragment cases (see below). The package supports Vale
3.22.0+; 3.0.0 rejects the existing `vocab` rule key. The compatibility suite batches the
same fixture inputs through normal linting on both 3.22.0 and 3.24.0. To test
another installed binary, set `VALE_BIN` to its absolute path when running the
Node suites. This verifies our chosen baseline, not the earliest Vale version
that could support every rule.

Vale 3.22.0 misses bare inline HTML fragments at EOF. The two version-specific
outcomes in `tests/compatibility-exceptions.json` record that upstream limitation;
they do not claim the missed diagnostics are correct. Full HTML paragraph checks
must pass on both versions, and native 3.24.0 tests require fragment detection.
Use Vale 3.24.0 for HTML fragment linting. Exceptions must name an exact version,
include a reason, and retain the normal expected output in the native fixture.

`tests/rules.test.yml` uses JSON syntax, which is valid YAML and can also be read
by Node.js without an additional dependency. Add behavior regressions there and
add case-name references to `tests/actions.json` when replacement metadata needs
verification. Both runners use the input from the native fixture file.

For an isolated case, set `rule` to the rule file's path relative to the test
file. Omit `rule` for a project case that should use `tests/.vale.ini`. Use
`want: ""` to require no diagnostics; otherwise, `want` records the exact
`line:column:Check:message` output. An action case's `name` must match its native
case's unique name.

The 38 cases prefixed `Issue 3:` retain the terminology requirements inventory,
including the manual acronym-expansion requirement.
Review expected diagnostics before changing them; do not regenerate expectations
merely to make a failing test pass.

The suite covers selected rules and regressions, not every rule in the package.
`vale test --coverage` additionally requires every discovered rule to fire in a
case; the current suite does not claim that coverage.

The rule-test workflow runs on pull requests and pushes to `main`. It tests both
pinned Vale versions; native tests run on 3.24.0, and compatibility, action, and
package tests run on both. The release workflow requires this reusable workflow
to pass before publishing.

The package test builds the same archive as the release workflow, serves it on a
temporary localhost port, runs `vale sync`, compares all installed YAML and
metadata files with their sources, and lints with the installed package. It does
not contact GitHub or publish anything. A sandbox that prohibits local listening
sockets needs permission to run this test.

Dedicated positive and valid-text cases cover only some rules. Run
`node tools/report-test-coverage.mjs` for the current totals. The coverage
report requires both kinds for every tested rule and counts the rules that lack
them. It is not a complete rule-coverage claim. Consumer Views, JSON or
TypeScript extraction, and real consumer repository corpora still need their
own integration tests.

Validate changes in each affected consumer repository, starting with
`apify-docs`:

1. Build and install the candidate package.
2. Run the consumer's existing local and CI Vale scopes.
3. Review new findings for false positives.
4. Confirm that Vale loads each affected style. Unknown `extends` values and
   invalid regular expressions cause `E201` and a non-zero exit. Vale refuses to
   load the styles instead of skipping the invalid rule.
5. Confirm that rule filenames are unique across all five styles. Duplicate names
   silently shadow a rule in the shared `StylesPath`.

A rule matching its own example is not sufficient validation.

## Release process

Merging a pull request updates `main` but does not publish a package. A release
can contain several pull requests.

To publish a release:

1. Merge the intended pull requests into `main`.
2. Complete the validation checklist above.
3. Choose the next version using the versioning policy above.
4. Tag the accepted commit on `main`, either from the Actions tab or locally.
5. Confirm that the release workflow created the GitHub Release, generated its
   notes, and attached `ApifyStyleGuide.zip`.

Both release routes run `.github/workflows/release.yaml`, and nothing else
publishes. Neither route repeats consumer validation, so validate the candidate
before creating the tag.

### Release from the Actions tab (recommended)

1. Open [Run
   workflow](https://github.com/apify/vale-rules/actions/workflows/release.yaml).
2. Enter a version such as `v1.0.0` and run the workflow from `main`.
3. Confirm that the workflow created the release and attached
   `ApifyStyleGuide.zip`.

The workflow requires a version in `vX.Y.Z` format, rejects an existing tag,
builds the archive, and creates the tag last. It releases the current tip of
`main`. If `main` changed after validation, use a local clone to release the
accepted commit instead.

### Release from a local clone

```bash
git switch main
git pull --ff-only
git tag -a v1.0.0 -m "v1.0.0"
git push origin v1.0.0
```

Pass a commit to `git tag` to release something other than the tip. The tag must
start with `v` or the workflow does not run or report an error. This route does
not validate the rest of the version, so check it carefully. For example,
`v1.0.O` would publish.

### Tag immutability

Do not move or delete a release tag. Publish a new version to correct a bad
release. Changing a tag changes the rules returned by an existing pinned URL.
The tag-protection ruleset is still in evaluation mode and does not yet prevent
this.

## Release layout

The release workflow creates one `ApifyStyleGuide.zip` archive:

```text
ApifyStyleGuide/
├── LICENSE
└── styles/
    ├── Apify/
    ├── ApifyDocs/
    ├── ApifyUI/
    ├── ApifyContent/
    └── ApifyActorReadme/
```

Consumers download the archive once with `vale sync`, then select styles in
their local `.vale.ini`.

## Rule changes in this update

`ApifyUI.PronounSubjectDrop` is removed because its quick fix dropped the
subject of complete sentences. "The cost depends on memory. It also depends on
retries." became a fragment. No replacement rule ships under a new name. This
removal requires a minor release under the versioning policy.

`Apify.LatinAbbreviations` is removed because its automatic edits inferred
meaning from comma-separated lists. No replacement rule ships under a new name.
Removing the rule only drops its alerts; an existing override can't silently
enable a renamed check. Rule removal is a minor change under the policy above.

Acronym expansion is an editorial review task. No first-use rule ships in
the shared style. These rule additions and removals require a minor release
under the versioning policy.

`Apify.TechnologyNames` is removed. Its swaps now live in `Apify.Brands`, so a
brand-casing error gets one warning instead of two. Removing the rule is a
minor change under the policy above.

Task and schedule casing now share `Apify.GenericTechnicalTerms`. The separate
`Apify.TaskCapitalization` rule introduced during development isn't shipped.

`DashAsAside` preserves short term-description forms regardless of description
casing, including in plain prose. This favors avoiding false positives over
detecting every possible aside. Ordinary sentence-like asides and comma-delimited
legend pairs still produce warnings.

Long bold passages stay review suggestions. Academy lessons that deliberately
use long bold introductions should use the path override shown in the README;
it disables that check throughout the chosen section. The rule itself doesn't
guess whether a passage is an introduction from its opening words.

### Maintaining shared terminology guards

`GenericTechnicalTerms.yml` is generated by `tools/build-generic-terms.mjs`.
Edit the contexts, guards, or term table in that script, then run
`node tools/build-generic-terms.mjs` and review the YAML diff. Both files are
checked in; consumers use the YAML directly and need no build step.
CI runs the script with `--check` to prevent source/output drift. Behavioral
fixtures and replacement-action tests are the authority for rule behavior.
