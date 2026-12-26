# Security

LLM Council is a local research prototype, not a hosted service. APIs have no
authentication or rate limiting. Services bind to loopback by default; only
configure a LAN bind address on an isolated network you control. The repository
does not include model API credentials. Prompts and outputs may be retained in
local SQLite history; use synthetic data for experiments and disable persistence
when it is not needed.

CI builds all four Node packages, runs deterministic unit and schema tests, and
checks locked dependencies against the npm advisory database. Those checks do
not establish model safety, deployment security or absence of vulnerabilities.

Report vulnerabilities privately through GitHub's private security reporting if
enabled; otherwise contact the maintainer using the public profile.
