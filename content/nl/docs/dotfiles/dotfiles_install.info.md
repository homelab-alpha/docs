---
title:
  "De dotfiles van Homelab-Alpha installeren en verwijderen
  (dotfiles_installer.sh)"
linkTitle: "dotfiles_installer.info"
description:
  "Een script dat de dotfiles van Homelab-Alpha installeert en verwijdert: het
  maakt een back-up, zet die bij het verwijderen terug en controleert Git."
url: "dotfiles/installatie"
lastmod: "2026-12-24T07:55:30+00:00"
aliases:
  - "/dotfiles/installer/"
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Dotfiles
series:
  - Shellscript-informatie
tags:
  - dotfiles
  - script
  - installatie
  - back-up
  - verwijderen
  - Git
keywords:
  - installatieprogramma voor dotfiles
  - dotfiles-script
  - dotfiles back-uppen
  - dotfiles installeren
  - dotfiles verwijderen
  - dotfiles beheren
  - Git-dotfiles
  - Homelab-Alpha

weight: 5003

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Op elke machine met de hand dezelfde instellingen voor shell, editor, Git en
tmux zetten kost tijd. Dit script kopieert de dotfiles van Homelab-Alpha uit
`~/dotfiles` naar je thuismap, nadat het van je huidige bestanden een back-up in
`~/dotfiles-backup` heeft gemaakt.

Gebruik het op een nieuwe machine, of ga met de verwijderoptie terug naar je
vorige instellingen. Bekijk de bestanden eerst, ook de naam en het e-mailadres
in `.gitconfig`. Het installatiescript vervangt bestaande bestanden en
verwijdert de Git-gegevens uit de kloon in `~/dotfiles`.

Hier volgt een uitgebreide uitleg:

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `dotfiles_installer.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 24 december 2026
- **Versie**: 1.2.0
- **Beschrijving**: het script installeert en verwijdert dotfiles, en maakt
  daarbij back-ups en zet die zo nodig terug.
- **RAW-script**: [dotfiles_installer.sh]

## Uitgebreide uitleg {#detailed-explanation}

### Controleren of Git is geïnstalleerd {#check-if-git-is-installed}

```bash
check_git() {
    if ! command -v git &>/dev/null; then
        echo "Git is not installed. Please install Git before running this script."
        exit 1
    fi
}
```

Deze functie controleert of Git op het systeem staat. Zo niet, dan vraagt het
script de gebruiker Git te installeren en stopt het.

### Een back-up maken van de bestaande dotfiles {#create-a-backup-of-existing-dotfiles}

```bash
FIRST_BACKUP="$HOME/dotfiles-backup/before-installation"

# Dotfiles that the script backs up and removes
DOTFILES=(~/.bash_* ~/.bash-* ~/.bashrc ~/.gitconfig ~/.gitignore_global ~/.nano ~/.nanorc ~/.profile ~/.selected_editor ~/.tmux.conf ~/.vimrc ~/.zshrc)

copy_to_backup() {
    local backup_dir="$1"
    local file
    mkdir -p "$backup_dir" || return 1

    # Loop through each file and check if it exists before copying
    for file in "${DOTFILES[@]}"; do
        if [ "$file" = "$HOME/.bash_history" ]; then
            continue
        elif [ -e "$file" ]; then
            cp -r "$file" "$backup_dir" || {
                echo "Error: Unable to create backup for $file" >&2
                return 1
            }
            echo "Backup created for $file"
        else
            echo "Skipping $file as it does not exist"
        fi
    done
}

create_backup() {
    local backup_dir="$FIRST_BACKUP"

    # Keep the first backup: it holds the original dotfiles
    if [ -d "$backup_dir" ]; then
        backup_dir="$FIRST_BACKUP-$(date '+%Y%m%d-%H%M%S')"
    fi

    # Use the final name only for a complete backup
    rm -rf "$FIRST_BACKUP.partial"
    copy_to_backup "$FIRST_BACKUP.partial" || return 1
    mv "$FIRST_BACKUP.partial" "$backup_dir" || return 1
    echo "Backup completed at: $backup_dir"
}
```

De functie `copy_to_backup` kopieert elke dotfile die bestaat naar een map, maar
nooit `~/.bash_history`. De functie `create_backup` gebruikt haar vóór een
installatie. De eerste back-up bevat je oorspronkelijke dotfiles en wordt nooit
overschreven: een volgende installatie schrijft naar een nieuwe map met de datum
en tijd. Lukt het kopiëren van een bestand niet, dan stopt de installatie.

### Dotfiles installeren {#install-dotfiles}

```bash
install_dotfiles() {
    local source_dir="$HOME/dotfiles/dotfiles"

    if [ ! -d "$source_dir" ]; then
        echo "Error: dotfiles directory not found" >&2
        return 1
    fi

    if ! {
        cp "$source_dir"/.bash_* "$HOME" &&
            cp "$source_dir/.bashrc" "$HOME" &&
            cp "$source_dir/.gitconfig" "$HOME" &&
            cp "$source_dir/.gitignore_global" "$HOME" &&
            cp "$source_dir/.nanorc" "$HOME" &&
            cp "$source_dir/.selected_editor" "$HOME" &&
            cp "$source_dir/.tmux.conf" "$HOME" &&
            cp "$source_dir/.vimrc" "$HOME" &&
            cp "$source_dir/.zshrc" "$HOME" &&
            cp -r "$HOME/dotfiles/.bash-script" "$HOME" &&
            cp -r "$HOME/dotfiles/.nano" "$HOME" &&
            mkdir -p "$HOME/.versioning"
    }; then
        echo "Error: Unable to install all dotfiles" >&2
        return 1
    fi

    # Remove the Git data only after every file is copied
    rm -rf "$HOME/dotfiles/.git" "$HOME/dotfiles/.github" "$HOME/dotfiles/.gitignore"

    echo "dotfiles successfully installed"
}
```

Deze functie installeert de nieuwe dotfiles. Ze kopieert de dotfiles uit de map
`dotfiles` in de thuismap van de gebruiker naar de juiste plekken. Lukt het
kopiëren van een bestand niet, dan toont ze een fout en stopt de installatie.
Pas als elk bestand is gekopieerd, verwijdert ze de mappen en bestanden van Git.

### Back-up maken voor het verwijderen {#backup-files-before-uninstallation}

```bash
backup_files() {
    local backup_dir="$HOME/dotfiles-backup/before-uninstallation"
    copy_to_backup "$backup_dir" || return 1
    echo "Backup completed at: $backup_dir"
}

check_backup() {
    if [ ! -d "$FIRST_BACKUP" ]; then
        echo "Error: $FIRST_BACKUP not found, nothing was removed" >&2
        return 1
    fi
}
```

Deze functie maakt een back-up van de huidige dotfiles voordat ze worden
verwijderd. Ze lijkt op de functie `create_backup`, maar wordt gebruikt bij het
verwijderen. De functie `check_backup` stopt het verwijderen als er geen back-up
is om terug te zetten, voordat er iets wordt verwijderd.

### Dotfiles verwijderen {#remove-dotfiles}

```bash
remove_dotfiles() {
    local file
    for file in "${DOTFILES[@]}"; do
        if [ "$file" = "$HOME/.bash_history" ]; then
            continue
        fi
        rm -rf "$file" || {
            echo "Error: Unable to remove $file" >&2
            return 1
        }
    done
    echo "dotfiles successfully removed"
}
```

Deze functie verwijdert de dotfiles uit de thuismap, behalve `~/.bash_history`.
Gaat er iets mis bij het verwijderen, dan toont ze een foutmelding.

### De back-up terugzetten {#restore-backup-files}

```bash
restore_backup() {
    local file
    for file in "$FIRST_BACKUP"/.[!.]*; do
        # A backup of an older version of this script can hold .bash_history
        if [ ! -e "$file" ] || [ "${file##*/}" = ".bash_history" ]; then
            continue
        fi
        cp -a "$file" "$HOME" || {
            echo "Error: Unable to restore $file" >&2
            return 1
        }
    done
    mv "$FIRST_BACKUP" "$HOME/dotfiles-backup/restored-$(date '+%Y%m%d-%H%M%S')" || return 1
    echo "Backup successfully restored"
}
```

Deze functie zet de back-up terug van de oorspronkelijke dotfiles die vóór de
eerste installatie is gemaakt, en hernoemt die back-up daarna naar
`restored-<datum>-<tijd>`. Gaat er iets mis, dan toont ze een foutmelding en
stopt het verwijderen.

### Hoofdfunctie voor de installatie {#main-installation-function}

```bash
install() {
    if create_backup &&
        install_dotfiles; then
        echo "$(date '+%Y-%m-%d %H:%M:%S') - dotfiles installation completed" >>"$HOME/dotfiles.log"
        echo "Installation completed. Check ~/dotfiles.log for details."
    else
        echo "$(date '+%Y-%m-%d %H:%M:%S') - dotfiles installation encountered errors" >>"$HOME/dotfiles.log"
        echo "Installation encountered errors, so it is not complete. Your backup is in ~/dotfiles-backup. Check ~/dotfiles.log for details."
        return 1
    fi
}
```

Deze functie regelt de installatie door de functies `create_backup` en
`install_dotfiles` aan te roepen. Ze legt het resultaat vast. Na een fout meldt
ze dat de installatie niet compleet is, en blijft `~/dotfiles` zoals het was. Je
kunt dan het probleem oplossen en het script opnieuw uitvoeren.

### Hoofdfunctie voor het verwijderen {#main-uninstallation-function}

```bash
uninstall() {
    if check_backup &&
        backup_files &&
        remove_dotfiles &&
        sleep 0.5 &&
        restore_backup; then
        echo "$(date '+%Y-%m-%d %H:%M:%S') - dotfiles uninstallation completed" >>"$HOME/dotfiles.log"
        echo "Uninstallation completed. Check ~/dotfiles.log for details."
        sleep 0.5
        rm -rf ~/dotfiles
    else
        echo "$(date '+%Y-%m-%d %H:%M:%S') - dotfiles uninstallation encountered errors" >>"$HOME/dotfiles.log"
        echo "Uninstallation encountered errors, so ~/dotfiles was not removed. Check ~/dotfiles.log for details."
        return 1
    fi
}
```

Deze functie regelt het verwijderen door de functies `check_backup`,
`backup_files`, `remove_dotfiles` en `restore_backup` aan te roepen. Ze legt het
resultaat vast. De map `dotfiles` wordt alleen uit de thuismap verwijderd als
elke stap is gelukt.

### Menu om een actie te kiezen {#display-menu-for-action-selection}

```bash
echo "Welcome to the dotfiles installation/uninstallation tool"
echo "1. Install dotfiles"
echo "2. Uninstall dotfiles"
read -r -p "Enter your choice: " choice
if [ "$choice" == "1" ]; then
    check_git
    install
elif [ "$choice" == "2" ]; then
    uninstall
else
    echo "Invalid choice. Exiting."
fi
```

Het script toont een menu waarin de gebruiker kiest tussen installeren en
verwijderen. Afhankelijk van de keuze roept het de functies `check_git` en
`install` aan om te installeren, of de functie `uninstall` om te verwijderen.
Bij een ongeldige keuze stopt het script.

## Conclusie {#conclusion}

Het script `dotfiles_installer.sh` is een compleet hulpmiddel om dotfiles te
beheren. Het controleert of Git is geïnstalleerd, maakt back-ups van bestaande
dotfiles, installeert nieuwe dotfiles en kan bij het verwijderen de
oorspronkelijke bestanden terugzetten. Het script is gebruiksvriendelijk: je
kiest een actie in een menu en het proces wordt in een logbestand vastgelegd.

[dotfiles_installer.sh]:
  https://raw.githubusercontent.com/homelab-alpha/dotfiles/main/dotfiles_installer.sh
