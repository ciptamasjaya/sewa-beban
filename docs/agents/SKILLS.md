# Skills and upstream references
| Reference | URL | Intended use |
|---|---|---|
| Astro | https://docs.astro.build/ | Framework and content collections |
| UI/UX Pro Max | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | UI/UX research and design decisions |
| 21st.dev | https://21st.dev/docs/connect | Taste, component references, canvas and design review |
| Bento grid | https://github.com/rampstackco/bento-grid-theme | Evaluate responsive grid patterns |
| Magic UI | https://github.com/magicuidesign/magicui | Evaluate components and visual effects |
| Vercel Agent Skills | https://github.com/vercel-labs/agent-skills | Evaluate applicable engineering guidance |
| Motion AI Kit | https://motion.dev/docs/ai-kit | Evaluate motion implementation |
For each task, inspect the relevant upstream README, skill instructions, version compatibility and license before reuse. Record which guidance was actually applied. Do not assume any integration is installed. 21st.dev's supplied setup reference uses npx -y @21st-dev/cli@latest setup; installation/authentication requires an appropriate environment and owner authorization. Do not run external setup scripts blindly. If a source is unavailable, disclose it and use only verified alternatives. Astro-specific rules take priority over React-specific examples.

## Mandatory workflow
1. Read current HEAD and applicable project rules; inventory existing components and tokens.
2. Consult UI/UX Pro Max for hierarchy, interaction and accessibility; record the actual source and decision.
3. Consult Bento layout references and 21st.dev when connected; sketch responsive rows with no empty cells. The supplied https://github.com/nyblnet/bento is an office suite, not a UI grid skill; do not use it as one. Keep the existing Bento grid reference subject to verification.
4. Apply local Glassmorphism guidance: selective glass, solid technical copy, no nested blur, palette-derived colors, reduced-transparency fallback.
5. Evaluate Magic UI effects and Motion AI Kit for purposeful interaction; prefer CSS and reduced-motion support, no framework migration.
6. Consult Vercel guidance applicable to Astro; use https://github.com/bergside/awesome-design-skills as a discovery index, not blanket authorization.
7. Run content checks, tests, build and browser QA at 320/375/768/1024/1440px. Record unavailable checks explicitly.

## Integration status
External landing pages reviewed; CLI/MCP installations and full skill execution not verified. 21st.dev requires setup and sign-in; Motion AI Kit tools require installation. No external runtime dependencies added. awesome-design-skills (f631a09) is installed at user level on the owner's machine, not in this repository; its palettes and fonts never override `theme.yml`.

## Catalog acceptance
Keep five full-width category banners, two Counterweight blocks, no category-nav, all SKU links, gap-free rows and logical DOM order. Use solid copy surfaces inside glass cards, visible focus, touch targets and restrained hover feedback. Verify actual composited contrast before release.

## Owner priority
Defer 21st.dev integration. Apply the supplied local glassmorphism guidance and existing native Bento patterns first; external skills are not considered executed unless their instructions are actually retrieved and followed. Catalog media uses layered surfaces, full-card link targets, contextual heading levels and reduced-motion feedback without new dependencies. Browser and build verification remain pending.
