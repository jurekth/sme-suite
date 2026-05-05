FROM oven/bun:1.3.5-debian

# Install system dependencies
RUN apt-get update && apt-get install -y \
  ca-certificates \
  git \
  curl \
  jq \
  && rm -rf /var/lib/apt/lists/*

# Install GitHub CLI
RUN curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg \
  | dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg \
  && echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
  | tee /etc/apt/sources.list.d/github-cli.list > /dev/null \
  && apt-get update && apt-get install -y gh \
  && rm -rf /var/lib/apt/lists/*

# Normalize the base image's UID 1000 user to "agent" and make the home
# directory writable for git config and OpenCode auth writes.
RUN if id agent >/dev/null 2>&1; then \
    usermod -d /home/agent -m agent; \
  elif id bun >/dev/null 2>&1; then \
    usermod -d /home/agent -m -l agent bun; \
  elif getent passwd 1000 >/dev/null 2>&1; then \
    usermod -d /home/agent -m -l agent "$(getent passwd 1000 | cut -d: -f1)"; \
  else \
    useradd -m -u 1000 -d /home/agent -s /bin/bash agent; \
  fi \
  && mkdir -p /home/agent \
  && chown -R agent:agent /home/agent

# Install OpenCode CLI (run as root before USER agent)
RUN bun add -g opencode-ai@latest \
  && command -v bun \
  && command -v opencode

USER agent

WORKDIR /home/agent

# In worktree sandbox mode, Sandcastle bind-mounts the git worktree at ${SANDBOX_REPO_DIR}
# and overrides the working directory to ${SANDBOX_REPO_DIR} at container start.
# Structure your Dockerfile so that ${SANDBOX_REPO_DIR} can serve as the project root.
ENTRYPOINT ["sleep", "infinity"]
