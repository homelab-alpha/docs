---
title: "Reset the Git History of a Repository (maintain_git_repo.sh)"
linkTitle: "maintain_git_repo.info"
description:
  "Replace the history of the main branch with a single commit and force-push
  it. This removes the old history."
url: "shell-script/script-info/maintain-git-repo"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Script Information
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

Use it only when you are sure that the old history may disappear. It does not
ask for confirmation, and others who cloned the repository have to clone it
again. Make a backup first, for example with `git clone --mirror`.

## Script Metadata

- **Filename**: `maintain_git_repo.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: May 18, 2024
- **Version**: 1.0
- **Description**: The script automates the process of cleaning up a Git
  repository by removing unnecessary files and resetting the commit history.
  This helps in organizing the repository and reducing its size.
- **RAW Script**: [maintain_git_repo.sh]

## Description

The script is designed to streamline the process of cleaning up a Git
repository. It creates a new branch without the previous commit history, adds
all files to this new branch, and then replaces the old main branch with this
new clean branch. The result is a repository with a single, clean commit, which
can help in managing the repository more effectively.

## Create a New Branch Without History

```sh
git checkout --orphan cleaned-history
```

This command creates a new branch called `cleaned-history` without any commit
history. This is useful for starting fresh without bringing over the old commit
history.

## Add All Files to the Staging Area

```sh
git add -A
```

This command stages all files in the repository, preparing them for the next
commit.

## Make an Initial Commit

```sh
git commit -am "maintenance: New start, a clean history"
```

This commits all staged files with a message indicating that this is a
maintenance action to start with a clean history.

## Delete the Old `main` Branch

```sh
git branch -D main
```

This command deletes the old `main` branch. This step is necessary to replace
the old branch with the new one.

## Rename the Current Branch to `main`

```sh
git branch -m main
```

This renames the current branch (previously `cleaned-history`) to `main`, making
it the new main branch of the repository.

## Push the New `main` Branch to the Remote Repository

```sh
git push -f origin main
```

This forcefully pushes the new `main` branch to the remote repository, replacing
the old `main` branch. The `-f` (force) option is necessary because the
histories of the branches do not match.

## Close the Terminal

```sh
exit 0
```

This command closes the terminal session. The script ends here.

## Example Usage

Suppose you have a Git repository with accumulated unnecessary files or a messy
commit history. You can use this script to clean up the repository and start
fresh. Here’s how you would use it:

1. Navigate to your Git repository directory.
2. Execute the script by running `./maintain_git_repo.sh`.
3. Review the changes to ensure everything is as expected.
4. Push the changes to your remote repository.
5. Inform your team members about the maintenance activity to avoid any
   conflicts or misunderstandings.

## Conclusion

This script provides an efficient way to clean up a Git repository by resetting
its history and organizing its structure. It is particularly useful for
maintaining a clear and concise project history, which can enhance collaboration
and project management.

[maintain_git_repo.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/maintain_git_repo.sh
