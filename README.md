# Apify Vale styles

This repository contains the canonical Vale rules for the Apify writing style
guide. All rules ship in one package. Each team selects the styles it needs in
`.vale.ini`.

## Styles

| Style | Rules | Intended scope |
|---|---:|---|
| `Apify` | 103 | Shared brand, terminology, US English, accessibility, grammar, punctuation, and voice |
| `ApifyDocs` | 13 | Documentation conventions: generated H1s, titled admonitions, heading form, and factual language |
| `ApifyUI` | 86 | Console and product microcopy: controls, errors, dialogs, empty states, notifications, and recovery paths |
| `ApifyContent` | 57 | Blog, marketing, Store, and Actor editorial copy: positioning, claims, feature language, and content structure |
| `ApifyActorReadme` | 1 | Actor README conventions, including the no-em-dash rule |

Each rule exists in exactly one style. Team configurations compose the shared
`Apify` style with one or more audience styles, so common rules remain single-sourced.

## Requirements

Use Vale 3.22.0 or later, as declared in each style's `meta.json`. Earlier
versions are not supported.

## Install

1. Add the package and the styles you want to `.vale.ini`:

   ```ini
   StylesPath = .github/styles
   Packages = https://github.com/apify/vale-rules/releases/latest/download/ApifyStyleGuide.zip
   MinAlertLevel = suggestion

   [formats]
   mdx = md

   [*.{md,mdx}]
   BasedOnStyles = Apify, ApifyDocs
   Apify.EmDashAvoidance = NO
   ```

2. Download the package:

   ```bash
   vale sync
   ```

3. Add your `StylesPath` directory, `.github/styles` in this example, to
   `.gitignore`.

`vale sync` installs all five styles in `StylesPath`. `BasedOnStyles` selects
which styles run. Run `vale sync` again after changing the package URL or version,
or to adopt a newer release through `releases/latest`.

`StylesPath` is relative to the `.vale.ini` file, regardless of where you run
Vale. Vale does not fetch packages while linting. If the styles are missing, Vale
exits with `E201`. In CI, run `vale sync` before Vale.

Do not commit downloaded styles. They can drift from the configured release.
Cache `StylesPath` in CI if repeated downloads are a concern.

### Pin a version

The `releases/latest` URL follows every release. Pin a version in CI so a new rule
cannot change the result without a configuration update:

```ini
Packages = https://github.com/apify/vale-rules/releases/download/v1.0.0/ApifyStyleGuide.zip
```

To update, change the version and run `vale sync` again.

### Editors

Install the Vale CLI and the [Vale Linter extension for VS
Code](https://marketplace.visualstudio.com/items?itemName=ChrisChinchilla.vale-vscode)
(`ChrisChinchilla.vale-vscode`). After `vale sync`, the extension reads the workspace's
`.vale.ini` without additional configuration.

The extension requires Vale 3.10.0 or later. Running this repository's tests
requires Vale 3.24.0 or later.

Use these settings when you want all suggestions while writing or Vale is not on
the extension's `PATH`:

```json
{
  "vale.valeCLI.path": "/opt/homebrew/bin/vale",
  "vale.valeCLI.minAlertLevel": "suggestion"
}
```

Replace `vale.valeCLI.path` with the path to your Vale installation. Remove the
setting if the extension can already find Vale.
`minAlertLevel` defaults to `inherited` and follows `.vale.ini`. Set it to
`suggestion` to show every rule in the editor without changing the level
configured for CI.

### Continuous integration

[`vale-action`](https://github.com/vale-cli/vale-action) installs Vale, runs
`vale sync`, and reports findings as pull request annotations:

```yaml
name: Vale
on: [pull_request]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: vale-cli/vale-action@v3
        with:
          fail_on_error: true
          min_alert_level: error
```

The action runs `vale sync` and downloads the package by default. To use cached
styles, restore `StylesPath` from the cache and set `sync: false`.

Choose how much of the repository to report with `filter_mode`:

| Value | Reports | Adoption tradeoff |
|---|---|---|
| `added` (default) | Changed lines | Does not expose the existing backlog. |
| `file` | Every finding in a changed file | Reduces the backlog as files change, but can fail on findings the author did not introduce. |
| `nofilter` | The whole repository | Exposes the entire backlog on first adoption. |

Pin the action to `@v3`. The `reviewdog` branch follows ongoing development and
may include unreleased changes.

## Team configurations

Docs, UI copy, and Actor READMEs ban em dashes. Their configurations turn off
`Apify.EmDashAvoidance`, so each em dash gets one message.

### Documentation

```ini
[*.{md,mdx}]
BasedOnStyles = Apify, ApifyDocs
Apify.EmDashAvoidance = NO
```

### Console and product copy

```ini
[copy/**/*.{md,txt}]
BasedOnStyles = Apify, ApifyUI
Apify.EmDashAvoidance = NO
```

For JSON, TypeScript, or TSX, use a Vale View or an extraction step to isolate
user-facing strings. Do not map the entire source-code format to Markdown. Vale
would also lint keys and implementation code.

### Blog, marketing, Store, and Actor content

```ini
[*.{md,mdx}]
BasedOnStyles = Apify, ApifyContent
```

### Actor READMEs

Combine the content style with the Actor README style to keep editorial rules
while applying the no-em-dash rule. Turn off `ApifyContent.EmDashSpacing`,
since the README style already flags every em dash:

```ini
[actors/**/README.md]
BasedOnStyles = Apify, ApifyContent, ApifyActorReadme
ApifyContent.EmDashSpacing = NO
Apify.EmDashAvoidance = NO
```

### Repositories with several content types

Use path-specific sections when a repository contains several kinds of content:

```ini
[docs/**/*.{md,mdx}]
BasedOnStyles = Apify, ApifyDocs
Apify.EmDashAvoidance = NO

[copy/**/*.md]
BasedOnStyles = Apify, ApifyUI
Apify.EmDashAvoidance = NO

[blog/**/*.{md,mdx}]
BasedOnStyles = Apify, ApifyContent

[actors/**/README.md]
BasedOnStyles = Apify, ApifyContent, ApifyActorReadme
ApifyContent.EmDashSpacing = NO
Apify.EmDashAvoidance = NO
```

## Strictness and overrides

`BasedOnStyles` enables every rule in the selected styles.
`MinAlertLevel` controls the lowest severity Vale reports; it does not select an
audience.

Use `suggestion` in editors to expose all enabled guidance.

| Context | Recommended level |
|---|---|
| Editor | `suggestion` |
| Local command line | `warning` |
| CI | `error` |

```ini
MinAlertLevel = warning

[*.{md,mdx}]
BasedOnStyles = Apify, ApifyDocs

# Repository-specific changes
ApifyDocs.H1 = NO
ApifyDocs.GerundHeading = NO
Apify.ClickHere = error
```

Override individual rules when a repository needs different behavior. Use the
fully qualified rule name: the style directory plus the filename without `.yml`.
For example, `ApifyDocs.GerundHeading` disables the rule, but
`Apify.GerundHeading` does nothing. Vale does not report unknown override names.

### Deliberate long bold text in Academy lessons

Academy lesson introductions use long bold passages as part of their design.
Keep the shared bolding check available elsewhere and add this override to the
consumer repository's `.vale.ini` when using that convention:

```ini
[sources/academy/**/*.{md,mdx}]
Apify.OverBolding = NO
```

This disables the length check throughout that section, including bold text
outside the introductions. Review emphasis manually there. The package can't
infer which bold passages are intentional from their wording. This example isn't
an automatic exemption; the consumer must add the override.

## Releases

Merging a pull request does not publish the package. Maintainers publish versioned
releases separately.

Consumers using `releases/latest` receive a release the next time they run
`vale sync`. Consumers pinned to a version must update the package URL.

Maintainers should follow the [versioning policy](./CONTRIBUTING.md#versioning)
and [release process](./CONTRIBUTING.md#release-process).

## Contributing

Before adding or changing a rule, read [CONTRIBUTING.md](./CONTRIBUTING.md). It
covers rule ownership, severity, versioning, validation, and releases.

Run the test suites from the repository root with Vale 3.24.0 or later and
Node.js 18 or later:

```bash
vale --no-global --config=tests/.vale.ini test tests/rules.test.yml
for audience in docs ui content actor-readme; do
  vale --no-global --config="tests/audiences/$audience/.vale.ini" test "tests/audiences/$audience/scope.test.yml"
done
node --test tests/compatibility.test.mjs tests/actions.test.mjs tests/package.test.mjs
```

The native Vale suites check diagnostics, false positives, and audience scopes.
The Node suites check compatibility, replacement actions, and package installation
using the same rule sources. Package tests also require `bash`, `zip`, and `unzip`.
See [Validation](./CONTRIBUTING.md#validation) for how to add tests and validate
changes in consumer repositories.

## License

Licensed under the [Apache License 2.0](./LICENSE). The released archive
includes a copy of the license.
