# Adrija Paul — Developer Portfolio

Multi-page software & cloud portfolio for **Adrija Paul** (`https://adrija-paul.vercel.app/`), Computer Science & Technology Diploma student at **JIS School of Polytechnic, Kalyani** (`7.9/10 CGPA`) and Google Skills **Silver League (`89,876 pts`)** learner.

## Highlights

- **Brand Palette**: Preserves Microsoft's 4-color mark (`#F25022`, `#7FBA00`, `#00A4EF`, `#FFB900`) and Google's 4-color palette (`#4285F4`, `#EA4335`, `#FBBC05`, `#34A853`) over a midnight dark canvas with silk-rose accents.
- **Curated Multi-Page Structure**:
  - `index.html` — Profile summary, Google Skills Silver League & Level 3 metrics, portfolio directory
  - `pages/about.html` — CST Diploma academic background, principles, and SWE focus
  - `pages/skills.html` — Cloud Infra & Terraform, AI & ML APIs, BigQuery Data, App Delivery & Frontend UI
  - `pages/badges.html` — Silver League banner (`89,876 pts`), 6 highlighted GCP badges with interactive domain filters, and 3 Level 3 tracks
  - `pages/projects.html` — Original web engineering builds separated honestly from guided cloud labs
  - `pages/journey.html` — CST Diploma & cloud milestones paired with engineering targets
  - `pages/contact.html` — Verified links to LinkedIn, Google Skills, and GitHub
  - `pages/404.html` — Custom 404 fallback page

## Local Development

```powershell
npm install
npm run dev
```

## Verified Profiles

- **LinkedIn**: [linkedin.com/in/adrija-paul-714851339](https://www.linkedin.com/in/adrija-paul-714851339)
- **Google Skills Profile**: [skills.google/public_profiles/a8cc2329-cd2c-4673-8fc8-70bd6c557032](https://www.skills.google/public_profiles/a8cc2329-cd2c-4673-8fc8-70bd6c557032)
- **GitHub**: [github.com/Adrija05D](https://github.com/Adrija05D)

## Contact delivery

The contact form posts to the public Formspree endpoint in pages/contact.html. Manage the verified notification recipient in Formspree. The displayed email link is independent of this setting.

## Portfolio tools

Use `npm run editor` to edit the profile, case study summaries, skills, and verified career entries locally. It listens only on 127.0.0.1. Review the JSON changes and publish them through Git. The downloadable PDF remains a separate document.

The workspace includes job matching, printing, a multilingual topic guide and motion controls. Speech input depends on the browser and may use its speech service. Job text stays in memory. Offline access starts after service worker installation. Live GitHub data, first-time WebAssembly tools and form submissions require a connection.

Run `npm run refresh` to refresh public snapshots, then `npm run build`. The weekly GitHub workflow requires permission to update the two snapshots on main. Run `npx playwright install chromium`, `npm test` and `npm run audit:performance` for local checks. Audit output goes to reports/. Runtime logs include anonymous LCP and INP in milliseconds, CLS in thousandths and counts of script errors. The site never sends exception details or user text in these events.

Use Ctrl or Command + K to search. The recruiter overview lives at /pages/recruiter.html and the interactive demos at /pages/lab.html.

- Update availability in content/profile.json using the editor. Add only confirmed dates.
- js/credentials.json holds a snapshot of public Google Skills titles, dates and IDs. Update the displayed total when refreshing it. js/repositories.json is a dated fallback for the public GitHub API.
- The guide ranks curated examples locally. Questions stay in the browser.
- The production domains send page names to /api/visit. Filter Vercel runtime logs for pageview to see counts within log retention. No visitor identifier, query string or message is included in the event. DNT and GPC opt out. Setting VITE_WEB_ANALYTICS to enabled switches to Vercel Web Analytics if enabled for the project.
