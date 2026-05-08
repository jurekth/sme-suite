# Keep Deep Modules Close Before New Packages

Accepted.

When deepening modules, start with cohesive module folders inside the owning package instead of creating a new workspace package for each product concept. New packages are reserved for coarse seams that need independent dependency policy, build behavior, or ownership; otherwise package sprawl makes the monorepo shallow at package scale.

For example, Branding should begin as a close module folder such as `packages/domain/src/branding/`, with a small public interface from its `index.ts` and nearby files for schema, defaults, normalization, derived values, theme variables, and tests. If Branding later grows enough to need an independent dependency seam, that folder can be promoted mechanically to a dedicated package.
