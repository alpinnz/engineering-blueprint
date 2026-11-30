# ADR Example 0001: Choose an architecture style

**Status:** Example only — NOT adopted by this project.  
**Date:** {{DATE}}

## Context
A system needs clear ownership and boundaries. Actual constraints must be established.

## Options
- A. Organized modular application: simpler deployment, careful module boundaries.
- B. Microservices: independent deployment but network, observability and operational overhead.

## Decision
**Not decided.** Evaluate team size, deploy autonomy, data boundaries and failure isolation before choosing.

## Consequences
Whichever pattern is chosen, document interfaces, tests, data ownership and migration impact.
