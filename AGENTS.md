# Working on LIMITBREAK

Read docs/PROJECT_STATUS.md and docs/KNOWN_ISSUES.md, then inspect git status and the latest commits. Keep existing user edits intact. Use Node 24 and npm workspaces. Run npm ci and npm run models on a new checkout, then npm run check and npm test after changes. Repeat the affected exports and browser checks from docs/TESTING.md for UI work.

The server controls entitlement, exercise verification, assessments, campaign results and simulated rewards. Keep demo fixtures in the isolated database. Never commit the development mailbox, credentials, model downloads or SQLite files. Preserve the 13th UTC assessment date and the fixed 300000-paise maximum. Document changes and verification in docs/PROJECT_STATUS.md. Real financial activation, paid infrastructure, store publication and licensed content require founder approval.
