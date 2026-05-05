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

# Rename the base image's "bun" user (UID 1000) to "agent".
RUN usermod -d /home/agent -m -l agent bun

ENV HOME=/home/agent
ENV BUN_INSTALL=/home/agent/.bun
ENV PATH="/home/agent/.bun/bin:${PATH}"

RUN mkdir -p /home/agent/.bun

# Install OpenCode CLI globally as root into the agent-owned prefix, then fix ownership
RUN BUN_INSTALL=/home/agent/.bun bun add -g opencode-ai@latest \
  && command -v bun \
  && command -v opencode \
  && chown -R agent:bun /home/agent/.bun

# Switch to agent for runtime
USER agent

WORKDIR /home/agent

# In worktree sandbox mode, Sandcastle bind-mounts the git worktree at ${SANDBOX_REPO_DIR}
# and overrides the working directory to ${SANDBOX_REPO_DIR} at container start.
# Structure your Dockerfile so that ${SANDBOX_REPO_DIR} can serve as the project root.
ENTRYPOINT ["sleep", "infinity"]
