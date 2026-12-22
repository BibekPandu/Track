---
version: 1
slug: "src-app-home-tsx"
primary_target: "src/app/home.tsx"
related_targets: ["src/features/auth/components/RegisterScreen.tsx","src/features/auth/components/ForgotPasswordScreen.tsx"]
---

# Mobile home and OTP

Scope: Replace the authenticated placeholder at `/home` with the selected Explore-first mobile home. Refresh signup and password-recovery OTP entry with one shared six-digit control.

Mode: Operate.

Audience: Track mobile users exploring and recording walking or hiking trails.

Job: Open the app after sign-in, orient to trail exploration, and reach recordings, saved trails, profile, or the primary recording action from the bottom navigation.

Proof: Customer registration and sign-in already use Nepali phone OTP. The dashboard supplies the Track path mark and green identity. Trail discovery and GPS recording are not yet integrated in the mobile client, so use truthful empty states and do not fabricate trail data.

Constraints: Preserve authentication, session, password-change, and sign-out behavior. Keep the requested navigation order: Explore, Recordings, Start recording (+), Saved trails, Profile. OTP entry must accept typed and pasted six-digit codes, including pasted text with separators. Keep platform safe areas, accessible labels, and native keyboard behavior.

Open decisions: Trail catalogue, location, and recording API integration are outside this UI change.

## Direction contract

THESIS: Put the trail map first so the user's home immediately reads as a place to explore, while keeping recording one tap away.

OWN-WORLD: Reuse the dashboard's pale mint, deep pine, sage, and route-and-endpoint mark; use familiar native controls and clear hierarchy.

STORY: The signed-in user opens Explore, can search for trails, sees an honest empty map state until trail data exists, and can reach recordings, saved trails, profile, or the central recording action.

FIRST VIEWPORT: Show an Explore title and short subtitle, a search field, a large map-shaped canvas with a clear catalogue-not-connected state, and the five-position bottom navigation with a raised center plus. Respect safe areas and allow the content to scroll above the bar.

FORM: Map-first, fourth of seven grounded structures and second card on the decision page; seed:b022bcc2ad41c7f7.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
