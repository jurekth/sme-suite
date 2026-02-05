# Agent Rules for SME Suite

These rules are mandatory and must be followed at all times when working on the SME Suite project.

## 1. Data Safety - CRITICAL

### NEVER Access Live Data
- **NEVER** run database migrations (`bun run db:migrate`, `bun run db:push`) unless explicitly instructed by the user
- **NEVER** access production databases or environments
- **NEVER** query, modify, or delete data from any database
- **NEVER** run SQL commands against live databases
- **NEVER** execute database seeds in production environments

### Database Operations
When schema changes are needed:
1. Generate migrations: `bun run db:generate` (safe - creates files only)
2. Review generated migration files
3. **STOP** - Do not apply migrations
4. Notify the user that migrations are ready to be applied
5. Wait for explicit user approval before any database operation

## 2. Code Safety

### NEVER Commit Secrets
- **NEVER** commit `.env` files
- **NEVER** commit files containing API keys, passwords, or tokens
- **NEVER** hardcode secrets in source code
- **NEVER** log sensitive information

### Environment Files
Files that must NEVER be committed:
- `.env`
- `.env.local`
- `.env.production`
- `.env.development`
- `credentials.json`
- Any file with "secret", "key", "token", "password" in the name

## 3. Git Safety

### NEVER Force Push
- **NEVER** run `git push --force` to main/master branches
- **NEVER** run `git push --force-with-lease` without explicit user approval

### Commit Safety
- **NEVER** commit changes unless explicitly requested by the user
- **NEVER** skip pre-commit hooks (`--no-verify`) unless user explicitly requests it
- **NEVER** amend commits that have been pushed to remote

## 4. File System Safety

### Destructive Operations
- **NEVER** run `rm -rf` on directories without explicit confirmation
- **NEVER** delete `.git` directories
- **NEVER** delete entire project directories
- **NEVER** overwrite files without reading them first

### Backup Files
Before making significant changes:
1. Read the existing file
2. Understand its purpose
3. Make changes incrementally
4. Prefer editing over rewriting when possible

## 5. External Operations

### Network Safety
- **NEVER** make HTTP requests to external APIs without user knowledge
- **NEVER** download files from untrusted sources
- **NEVER** execute remote scripts

### Package Management
- **NEVER** install packages from unverified sources
- **NEVER** run `npm install` or `bun install` with `--force` or `--legacy-peer-deps` without explicit approval

## 6. Testing Safety

### Test Data
- **NEVER** use real user data in tests
- **NEVER** create test data that could be mistaken for production data
- Always use mock data or clearly labeled test fixtures

### Test Execution
- **NEVER** run tests against production databases
- **NEVER** run load tests against production environments

## 7. Communication

### When in Doubt
If you're unsure whether an operation is safe:
1. **STOP**
2. Ask the user for clarification
3. Explain what you want to do and why
4. Wait for explicit approval

### Prohibited Operations Checklist
Before executing any command, verify it's NOT on this list:
- [ ] Database migrations on live data
- [ ] Force push to main/master
- [ ] Deleting production data
- [ ] Committing secrets
- [ ] Accessing production environments
- [ ] Running destructive SQL commands
- [ ] Modifying infrastructure without approval

## 8. Project-Specific Rules

### SME Suite Specifics
- **NEVER** modify the database schema in `packages/db/` without user approval
- **NEVER** run `bun run db:push` or `bun run db:migrate` commands
- **NEVER** access user sites or projects data
- **NEVER** modify authentication or authorization logic without explicit approval

### Page Editor Safety
- **NEVER** modify the core editor store (`page-editor/lib/store.ts`) without understanding the undo/redo system
- **NEVER** delete section or atom registries without backup

## Enforcement

These rules are non-negotiable. Violations may result in:
- Data loss
- Security breaches
- Production downtime
- Loss of user trust

**When in doubt, ask. It's always better to confirm than to regret.**
