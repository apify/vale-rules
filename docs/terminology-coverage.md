# Terminology coverage

The 38 cases prefixed `Issue 3:` in [tests/rules.test.yml](../tests/rules.test.yml)
track the requirements reported in [issue #3](https://github.com/apify/vale-rules/issues/3).
Automated cases must produce the named rule and intended correction, not merely
an unrelated alert. The acronym case records a manual-review requirement.

Run both commands from the repository root with Vale 3.24.0 or later and Node.js
18 or later:

```bash
vale --no-global --config=tests/.vale.ini test tests/rules.test.yml
node --test tests/actions.test.mjs
```

The first checks diagnostics and valid-text regressions; the second verifies
replacement actions. See [Validation](../CONTRIBUTING.md#validation) for fixture
maintenance and consumer testing.

## Coverage and review boundaries

- Generic casing is checked in prose contexts. Plain interface references after navigation and control verbs are preserved, as are labels followed by words such as "tab", "page", or "list". Sentence starts, headings, interface labels, code, and official product names need different treatment; the regression suite preserves those exceptions.
- Product-article checks detect missing articles directly after selected verbs and prepositions. They preserve valid modifier phrases, but missing articles after other words or with intervening modifiers still need review.
- Actor-name article checks recognize selected name patterns and RAG Web Browser. They do not provide a complete directory of every Actor name.
- Acronym first use requires editorial review. The shared style doesn't enforce expansions because common abbreviations and isolated UI strings make first-use checks unreliable.
- Feature lifecycle is an evidence-based review requirement. `FeatureStatus` corrects documented Actor-scoped resurrect-run endpoint terminology; `FeatureStatusConsistency` flags conflicting removal language. Neither assigns a lifecycle status to an unknown feature. Consult official product, API, or SDK documentation before making that decision.

The lifecycle probe below demonstrates the documented case only. The requirement inventory includes manual checks. Passing its automated probes doesn't establish automatic classification of every feature or complete recognition of every product name.

## Official lifecycle evidence

The [Actor-scoped resurrect-run reference](https://docs.apify.com/api/v2/actor-run-resurrect-post) labels that endpoint deprecated and points to the `actor-runs` namespace. Reviewed on 2026-10-08. Legacy or alternative implementations are not automatically deprecated; unsupported cases remain unchanged.

## Requirement map

| Requirement | Check | Coverage |
|---|---|---|
| retired Actor rental language | `Apify.ActorRentalLanguage` | Automated probes |
| current Server Actor naming | `Apify.ServerActorTerminology` | Automated probes |
| product casing proxy | `Apify.ApifyProductNames` | Automated probe |
| product casing console | `Apify.ApifyProductNames` | Automated probe |
| product casing store | `Apify.ApifyProductNames` | Automated probe |
| product casing sdk | `Apify.ApifyProductNames` | Automated probe |
| product casing cli | `Apify.ApifyProductNames` | Automated probe |
| product casing api | `Apify.ApifyProductNames` | Automated probe |
| Actor casing | `Apify.ActorCapitalization` | Automated probe |
| drop article Console | `Apify.ApifyProductNames` | Automated probe |
| drop article Store | `Apify.ApifyProductNames` | Automated probe |
| drop article Proxy | `Apify.ApifyProductNames` | Automated probe |
| add article SDK | `Apify.ProductArticles` | Automated probe |
| add article CLI | `Apify.ProductArticles` | Automated probe |
| add article API | `Apify.ProductArticles` | Automated probe |
| add article platform | `Apify.ProductArticles` | Automated probe |
| descriptor casing Platform | `Apify.ApifyProductNames` | Automated probe |
| descriptor casing Team | `Apify.ApifyProductNames` | Automated probe |
| descriptor casing Ecosystem | `Apify.ApifyProductNames` | Automated probe |
| feature casing `Task` | `Apify.GenericTechnicalTerms` | Automated probe |
| feature casing `Schedule` | `Apify.GenericTechnicalTerms` | Automated probe |
| feature casing Run | `Apify.GenericTechnicalTerms` | Automated probe |
| feature casing Build | `Apify.GenericTechnicalTerms` | Automated probe |
| feature casing Dataset | `Apify.GenericTechnicalTerms` | Automated probe |
| feature casing Key-Value Store | `Apify.GenericTechnicalTerms` | Automated probe |
| feature casing Request Queue | `Apify.GenericTechnicalTerms` | Automated probe |
| feature casing Web Scraping | `Apify.GenericTechnicalTerms` | Automated probe |
| generic casing AI Agent | `Apify.GenericTechnicalTerms` | Automated probe |
| generic casing MCP Server | `Apify.GenericTechnicalTerms` | Automated probe |
| generic casing API Endpoint | `Apify.GenericTechnicalTerms` | Automated probe |
| generic casing Web Scraper | `Apify.GenericTechnicalTerms` | Automated probe |
| generic casing Proxy Server | `Apify.GenericTechnicalTerms` | Automated probe |
| MCP connectors | `Apify.GenericTechnicalTerms` | Automated probe |
| Actor name article | `Apify.ActorNameArticle` | Automated probe |
| version version 22 | `Apify.VersionAbbreviation` | Automated probe |
| version version 3.0 | `Apify.VersionAbbreviation` | Automated probe |
| generic casing Crawler | `Apify.GenericTechnicalTerms` | Automated probe |
| generic casing Scraper | `Apify.GenericTechnicalTerms` | Automated probe |
| legacy vs alternative vs deprecated | `Apify.FeatureStatus` | Documented cases; other statuses require review |
| acronym first use | Editorial review | Manual; no automatic first-use check |
