# Next.js Framework Tuning Loop

1. Measure route behavior and Web Vitals, identify server/client boundary or cache bottleneck.
2. Form specific hypothesis (e.g. excessive client JS, stale revalidation, slow server action).
3. Change minimal route/component, add rendering/API/auth tests and preserve backward compatibility.
4. Run detected lint/typecheck/test/build scripts and measure again in representative deployment settings.
5. Confirm metadata, accessibility, auth boundaries and error/loading states; record evidence.

Available checks are selected from real `package.json` scripts. **Do not assume `next lint` exists in the installed version.**
