# Security Best Practices

This project includes a few production hardening defaults (CSP, security headers) via `src/middleware.ts` and `next.config.js`.

Recommendations before launch:

- Rotate and store secrets in a secure vault (GitHub Actions secrets, or environment variables hidden in your hosting provider).
- Enable HTTPS and HSTS at the CDN level (Cloudflare, Netlify, Vercel). The middleware sets HSTS but ensure TLS is enforced by the host.
- Review the `Content-Security-Policy` in `src/middleware.ts` and relax `'unsafe-inline'` only if necessary. Ideally, move inline scripts/styles into files and remove `unsafe-inline`.
- Run `npm audit` and address high/critical vulnerabilities before release.
- Use SRI and signed assets when fetching third-party scripts.
- Limit OpenAI key scope and use server-side proxies for AI calls. Do NOT expose server keys to the browser.
- Consider a security review and pen-test prior to launch.
