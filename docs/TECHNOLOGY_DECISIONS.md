# Technology decisions

Expo 55 and React Native share actual mobile views, secure storage, notifications and a TypeScript engine with browser QA. A development build is necessary for VisionCamera. Flutter would need a second runtime for these shared rules. The client uses native pose estimation instead of server-uploaded video. Node 24 provides SQLite without a separate server, useful for reproducible zero-cost development. At larger scale, isolate workers, migrate to PostgreSQL and normalize player events.
