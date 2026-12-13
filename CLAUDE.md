# Luang

Android app that shows people where their time goes and how much of it they have left. See `documents/PRD.md`, `documents/TECH-STACK.md` and `documents/database.schema.md`. The backend follows `documents/backend-architecture.md` and the frontend follows `documents/frontend-architecture.md`.

# Rules

1. **Always check Context7 for the latest documentation first.** Before installing, configuring or writing code with any library, framework, SDK, CLI or service (Expo, NativeWind, NestJS, Prisma, Vercel AI SDK and others), fetch its current docs with the Context7 MCP (`resolve-library-id`, then `query-docs`). Pass the version from `package.json` when there is one. Don't rely on memory, because APIs change.
2. **No noise comments.** Don't add `//` comments that restate the code, label sections or explain conventions. Only comment when the code can't say why on its own.
3. **Use JSDoc above declarations.** A comment that describes a class, function, decorator or exported constant is JSDoc (`/** ... */`) placed above it, never a `//` line comment. `//` is only for short notes inside function bodies.
4. **Store results in a named variable before returning.** Don't return a call directly (`return await this.prisma.user.create(...)`, `return this.auth.signUp(body)`). Assign it first (`const user = await this.prisma.user.create(...)`), then `return user`. Returning a literal or a variable you already have is fine.
