---
name: Clerk redirect prop names
description: Which props to use on Clerk components vs ClerkProvider for post-auth redirects
---

## Rule
Use `forceRedirectUrl` on `<SignIn>` and `<SignUp>` components to guarantee the post-auth landing page.
`afterSignInUrl` / `afterSignUpUrl` do NOT exist on these components in the installed version — TypeScript rejects them (only `forceRedirectUrl` and `fallbackRedirectUrl` are valid).

`ClerkProvider` does not accept `afterSignInUrl` / `afterSignUpUrl` either. Set redirects on the individual Sign-In/Sign-Up components instead.

`afterSignOutUrl` IS valid on `ClerkProvider` (used in `AuthNav.tsx` signOut call).

**Why:** Hit this during auth routing audit — TS errors at compile time confirmed the prop names.

**How to apply:** Whenever you need "user goes to /dashboard after login", add `forceRedirectUrl` to both `<SignIn>` and `<SignUp>` components.
