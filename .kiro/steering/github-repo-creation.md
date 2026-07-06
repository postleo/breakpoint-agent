---
inclusion: always
---

# Creating GitHub Repositories

The managed GitHub gateway / MCP tools (e.g. `github_repo_set_up`, `github_push_to_remote`)
can clone and push to existing repositories, but they **cannot create new repositories**.

When a task requires creating a new GitHub repo and the gateway does not support it,
do NOT stop or ask the user to create it manually. Instead, follow this fallback:

## Fallback: use a Personal Access Token from the environment

1. **Check the environment for a GitHub token.** Look for an env var named `github`
   (also consider `GITHUB_TOKEN`, `GH_TOKEN`). Inspect names without printing secrets:
   ```bash
   env | grep -iE "github|gh_token|token" | sed 's/=.*/=<set>/'
   ```

2. **Verify the token** works and has the `repo` scope (required to create repos).
   Confirm the authenticated account and scopes without leaking the value:
   ```bash
   curl -s -H "Authorization: token $github" https://api.github.com/user | grep '"login"'
   curl -s -I -H "Authorization: token $github" https://api.github.com/user | grep -i "x-oauth-scopes"
   ```

3. **Create the repository** via the GitHub REST API using that token:
   ```bash
   curl -s -X POST -H "Authorization: token $github" -H "Accept: application/vnd.github+json" \
     https://api.github.com/user/repos \
     -d '{"name":"<repo-name>","description":"<desc>","private":true,"has_issues":true}'
   ```
   - Default to **private** unless the user asks for public.
   - Confirm the repo does not already exist first (a `404` from
     `GET /repos/<owner>/<repo>` means it is free to create).

4. **Push code** to the new repo. Set the remote using the token so auth works,
   and always redact the token in any command output you show the user:
   ```bash
   git remote set-url origin https://$github@github.com/<owner>/<repo>.git
   # when displaying: pipe through  sed -E 's#//[^@]*@#//<token>@#'
   ```

## Rules

- **Never print or commit the token value.** Redact it in all output.
- Prefer the managed gateway tools for cloning and pushing when they work;
  only use the raw token + `git`/`curl` path for the operations the gateway
  cannot perform (like repo creation).
- Confirm the target account (repo owner) matches the user's intent before creating.
- Respect the existing preference to push to a branch and let the user open a PR
  themselves unless they explicitly ask you to open one.
