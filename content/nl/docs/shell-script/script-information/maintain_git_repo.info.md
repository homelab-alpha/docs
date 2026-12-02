---
title:
  "De Git-geschiedenis van een repository opnieuw beginnen
  (maintain_git_repo.sh)"
linkTitle: "maintain_git_repo.info"
description:
  "Vervang de geschiedenis van de branch main door één commit en force-push die.
  De oude geschiedenis verdwijnt."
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
  - Shellscript-informatie
tags:
  - git
  - repository-onderhoud
  - automatisering
  - script
  - versiebeheer
keywords:
  - Git-repository opschonen
  - commitgeschiedenis resetten
  - Git-onderhoud automatiseren
  - shellscript
  - Git opnieuw beginnen

weight: 10214

toc: true
katex: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Soms moet een repository opnieuw beginnen met een schone geschiedenis,
bijvoorbeeld na een import uit een ander systeem. Dit script vervangt de
geschiedenis van de branch `main` door één nieuwe commit en force-pusht die naar
`origin`.

Gebruik het alleen als je zeker weet dat de oude geschiedenis mag verdwijnen.
Het vraagt je eerst `yes` te typen, en anderen die de repository hebben
gekloond, moeten dat opnieuw doen. Maak eerst een back-up, bijvoorbeeld met
`git clone --mirror`.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `maintain_git_repo.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 1 december 2026
- **Versie**: 1.1
- **Beschrijving**: Het script vervangt na je bevestiging de geschiedenis van
  `main` door één commit en force-pusht die.
- **RAW-script**: [maintain_git_repo.sh]

## Beschrijving {#description}

Het script maakt een branch zonder geschiedenis, zet daarin alle bestanden in
één commit, vervangt `main` door die branch en force-pusht die naar `origin`.

## Controles voordat er iets verandert {#checks}

Het script stopt bij het eerste commando dat mislukt. Het stopt ook als je niet
in een repository staat, als `origin` of `main` ontbreekt, of als
`cleaned-history` al bestaat.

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

## Bevestiging {#confirmation}

Het toont de repository en de remote en gaat alleen verder als je `yes` typt.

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

## De geschiedenis vervangen {#rewrite}

Alle bestanden die niet worden genegeerd komen in de nieuwe commit, ook
wijzigingen die je nog niet had vastgelegd.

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

## Voorbeeld van gebruik {#example-usage}

1. Maak een back-up met `git clone --mirror`.
2. Ga naar de repository en voer `./maintain_git_repo.sh` uit.
3. Controleer de repository en de remote en typ `yes`.
4. Vraag je teamleden de repository opnieuw te klonen.

## Conclusie {#conclusion}

Het script geeft een repository een nieuwe start. De oude geschiedenis haal je
niet terug van de remote, dus bewaar je back-up.

[maintain_git_repo.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/maintain_git_repo.sh
