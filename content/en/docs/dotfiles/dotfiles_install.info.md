---
title: "Install and Remove Homelab-Alpha Dotfiles (dotfiles_installer.sh)"
linkTitle: "dotfiles_installer.info"
description:
  "A script that installs and removes the Homelab-Alpha dotfiles: it backs up
  existing dotfiles, restores them on removal, and checks for Git."
url: "dotfiles/installer"
lastmod: "2026-12-24T07:55:30+00:00"
aliases: ""
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Dotfiles
series:
  - Shell Script Information
tags:
  - dotfiles
  - script
  - installation
  - backup
  - uninstallation
  - Git
keywords:
  - dotfiles installer
  - dotfiles script
  - backup dotfiles
  - install dotfiles
  - uninstall dotfiles
  - manage dotfiles
  - Git dotfiles
  - Homelab-Alpha

weight: 5003

toc: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Setting up the same shell, editor, Git, and tmux settings on every machine by
hand takes time. This script copies the Homelab-Alpha dotfiles from `~/dotfiles`
to your home directory, after it has backed up your current files to
`~/dotfiles-backup`.

Use it on a new machine, or to go back to your previous settings with the
uninstall option. Review the files first, including the name and email address
in `.gitconfig`. The installer replaces existing files and removes the Git data
from the `~/dotfiles` clone.

Here's a detailed explanation:

## Script Metadata

- **Filename**: `dotfiles_installer.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 24, 2026
- **Version**: 1.2.0
- **Description**: The script provides a function to install and uninstall
  dotfiles, including creating backups and restoring them if necessary.
- **RAW Script**: [dotfiles_installer.sh]

## Detailed Explanation

### Check if Git is Installed

```bash
check_git() {
    if ! command -v git &>/dev/null; then
        echo "Git is not installed. Please install Git before running this script."
        exit 1
    fi
}
```

This function checks if Git is installed on the system. If not, it prompts the
user to install Git and exits the script.

### Create a Backup of Existing Dotfiles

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

The function `copy_to_backup` copies each dotfile that exists to a folder, but
never `~/.bash_history`. The function `create_backup` uses it before an
installation. The first backup holds your original dotfiles and is never
overwritten: a next installation writes to a new folder with the date and time.
If a file cannot be copied, the installation stops.

### Install Dotfiles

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

This function installs new dotfiles. It copies dotfiles from the `dotfiles`
directory in the user's home directory to the appropriate locations. If a file
cannot be copied, it outputs an error and the installation stops. It removes the
Git-related directories and files only after every file is copied.

### Backup Files Before Uninstallation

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

This function creates a backup of the current dotfiles before uninstallation. It
is similar to the `create_backup` function but is used during the uninstallation
process. The function `check_backup` stops the uninstallation when there is no
backup to restore, before anything is removed.

### Remove Dotfiles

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

This function removes the dotfiles from the home directory, except
`~/.bash_history`. If it encounters an error while removing the files, it
outputs an error message.

### Restore Backup Files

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

This function restores the backup of the original dotfiles created before the
first installation, and then renames that backup to `restored-<date>-<time>`. If
it encounters an error, it outputs an error message and the uninstallation
stops.

### Main Installation Function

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

This function orchestrates the installation process by calling the
`create_backup` and `install_dotfiles` functions. It logs the result. After an
error it says that the installation is not complete, and `~/dotfiles` stays as
it was, so you can solve the problem and run the script again.

### Main Uninstallation Function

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

This function orchestrates the uninstallation process by calling the
`check_backup`, `backup_files`, `remove_dotfiles`, and `restore_backup`
functions. It logs the result. The `dotfiles` directory is removed from the home
directory only when every step succeeded.

### Display Menu for Action Selection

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

The script presents a menu to the user to choose between installing and
uninstalling dotfiles. Based on the user's choice, it either calls the
`check_git` and `install` functions for installation or the `uninstall` function
for uninstallation. If an invalid choice is entered, it exits the script.

## Conclusion

The `dotfiles_installer.sh` script is a comprehensive tool for managing
dotfiles. It ensures that Git is installed, creates backups of existing
dotfiles, installs new dotfiles, and can restore the original files during
uninstallation. The script is user-friendly, providing a menu for selecting
actions and logging the process to a log file.

[dotfiles_installer.sh]:
  https://raw.githubusercontent.com/homelab-alpha/dotfiles/main/dotfiles_installer.sh
