# Deployment

Use the README local workflow only. The API serves the exported web client and /admin on port 3000 by default. The scheduler lives in the API process. Stop it with Ctrl+C and restart to exercise catch-up. Keep .dev, databases, keys and generated artifacts outside Git. Production needs TLS, protected hosting, managed secrets, backups, release signing and review. No external environment has been deployed.
