# Launch Checklist

- [ ] Ensure `OPENAI_API_KEY` stored securely (if using AI features).
- [ ] Run `npm audit` and fix vulnerabilities.
- [ ] Run `npm run build` and address TypeScript errors.
- [ ] Review Content Security Policy in `src/middleware.ts` and remove `unsafe-inline` where possible.
- [ ] Add production domain to `public/sitemap.xml` and verify `robots.txt`.
- [ ] Configure CDN caching and TLS; ensure HSTS is enabled.
- [ ] Run Lighthouse and verify performance metrics.
- [ ] Configure monitoring (Sentry, Datadog) and error reporting.
