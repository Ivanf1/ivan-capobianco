# Portfolio content and pages

- `/`: introduction, all project previews, compact résumé link, contact.
- `/resume`: full background from [about.ts](./about.ts), with work experience first.
- `/projects/:slug`: individual project from [projects.ts](./projects.ts).

Add a project to `projects` with a unique URL-safe slug, title, summary, category, context, technologies, and sections. The homepage card and detail page are created from the same entry. Sections accept paragraphs and/or bullet points. Do not invent results or use unverified project imagery; add verified content as it becomes available.

Navigation uses ordinary same-origin links with client-side History API navigation (`pushState` and `popstate`), preserving browser back/forward behavior without a routing dependency. In-app links do not load a new document; direct visits and reloads still require the server to serve the app shell. Vite serves deep links in development and preview. Production hosting must rewrite non-file requests (including `/resume` and `/projects/*`) to `/index.html`, with assets served normally. Unknown paths show a not-found page; a true HTTP 404 requires server-side routing.
