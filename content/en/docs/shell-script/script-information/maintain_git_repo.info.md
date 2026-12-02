---
title: "Reset the Git History of a Repository (maintain_git_repo.sh)"
linkTitle: "maintain_git_repo.info"
description:
  "Replace the history of the main branch with a single commit and force-push
  it. This removes the old history."
url: "shell-script/script-info/maintain-git-repo"
lastmod: "2026-12-01T14:58:35+01:00"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Shell Script Information
tags:
  - git
  - repository maintenance
  - automation
  - script
  - version control
keywords:
  - Git repository cleanup
  - reset commit history
  - automate Git maintenance
  - shell script
  - fresh start Git

weight: 10214

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Sometimes a repository should start over with a clean history, for example after
an import from another system. This script replaces the history of the `main`
branch with a single new commit and force-pushes it to `origin`.

Use it only when you are sure that the old history may disappear. It asks you to
type `yes` first, and others who cloned the repository have to clone it again.
Make a backup first, for example with `git clone --mirror`.

## Script Metadata

- **Filename**: `maintain_git_repo.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 1, 2026
- **Version**: 1.1
- **Description**: The script replaces the history of `main` with a single
  commit and force-pushes it, after you confirm.
- **RAW Script**: [maintain_git_repo.sh]

## Description

The script creates a branch without history, commits all files to it, replaces
`main` with that branch, and force-pushes it to `origin`.

## Checks Before Anything Changes

The script stops at the first command that fails. It also stops when you are not
in a repository, when `origin` or `main` is missing, or when `cleaned-history`
already exists.

```bash
# Stop at the first command that fails
set -euo pipefail

# Check that everything the script needs is there before changing anything
if ! repository=$(git rev-parse --show-toplevel 2>/dev/null); then
  echo "ERROR: this is not a Git repository." >&2
  exit 1
fi
if ! remote_url=$(git remote get-url origin 2>/dev/null); then
  echo "ERROR: the remote \"origin\" does not exist." >&2
  exit 1
fi
if ! git show-ref --verify --quiet refs/heads/main; then
  echo "ERROR: the local branch \"main\" does not exist." >&2
  exit 1
fi
if git show-ref --verify --quiet refs/heads/cleaned-history; then
  echo "ERROR: the branch \"cleaned-history\" already exists." >&2
  exit 1
fi
```

## Confirmation

It shows the repository and the remote, and continues only when you type `yes`.

```bash
# Ask for confirmation, because this cannot be undone on the remote
echo "Repository: $repository"
echo "Remote:     $remote_url"
echo
echo "This replaces the history of \"main\" with one commit and force-pushes it."
echo "All files that are not ignored go into that commit, also uncommitted ones."
read -r -p "Type \"yes\" to continue: " answer || answer=""
if [ "$answer" != "yes" ]; then
  echo "Aborted. Nothing was changed."
  exit 1
fi
```

## Rewrite the History

All files that are not ignored go into the new commit, also changes that you had
not committed yet.

```bash
# Create a new branch named "cleaned-history" without commit history
git checkout --orphan cleaned-history

# Add all files to the staging area
git add -A

# Make an initial commit with all files
git commit -m "maintenance: New start, a clean history"

# Delete the old "main" branch
git branch -D main

# Rename the current branch to "main"
git branch -m main

# Push the new "main" branch to the remote repository, forcing if necessary
git push -f origin main

exit 0
```

## Example Usage

1. Make a backup with `git clone --mirror`.
2. Go to the repository and run `./maintain_git_repo.sh`.
3. Check the repository and remote, then type `yes`.
4. Tell your team members to clone the repository again.

## Conclusion

The script gives a repository a fresh start. The old history cannot be brought
back from the remote, so keep your backup.

[maintain_git_repo.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/maintain_git_repo.sh
