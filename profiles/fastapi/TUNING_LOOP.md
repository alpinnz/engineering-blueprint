# FastAPI Framework Tuning Loop

1. Inspect one route and its dependencies; measure response behavior, validation and query latency.
2. Write a regression test with request/response and error semantics.
3. Apply a minimal change; measure event-loop blocking, queries and memory if relevant.
4. Run configured pytest and static analysis; inspect security/cors/authz implications.
5. Record measured result, unresolved risk and next action.

Note: automatic `python -m pytest` runs only when `pyproject.toml` is present; missing runners/configuration require manual setup and are not considered passes. `ruff check .` is selected only when `ruff.toml` exists by default.
