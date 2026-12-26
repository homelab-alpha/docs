---
title: "Een GPG-sleutelpaar maken (gpg_keygen_script.sh)"
linkTitle: "gpg_keygen_script.info"
description:
  "Een shellscript dat een GPG-sleutelpaar maakt, met een controle van de
  software, logging, uitgebreide uitvoer en een eigen GPG-map."
url: "shell-script/script-info/gpg-keygen-script"
lastmod: "2026-12-26T11:00:00+00:00"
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
  - GPG
  - sleutels maken
  - beveiliging
  - Shell Script
  - Homelab
keywords:
  - GPG-sleutelpaar
  - shellscript
  - veilige communicatie
  - logging in scripts
  - uitgebreide modus
  - softwarecontrole
  - GPG-map

weight: 10208

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Met een GPG-sleutel onderteken je commits en bestanden en kun je versleutelde
berichten ontvangen. Dit script controleert of GPG is geïnstalleerd, start de
begeleide sleutelgeneratie van GPG en legt vast wat er gebeurt.

Gebruik het wanneer je GPG voor het eerst op een machine instelt. Het script
stopt als de GPG-map al een sleutelbos bevat, zodat er geen sleutel naast een
bestaande komt.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `gpg_keygen_script.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 26 december 2026
- **Versie**: 1.0.3
- **Beschrijving**: dit script maakt een GPG-sleutelpaar voor veilige
  communicatie. Het controleert de benodigde software, maakt het sleutelpaar en
  logt de acties. Het script heeft ook opties voor uitgebreide uitvoer en voor
  de GPG-map.
- **RAW-script**: [gpg_keygen_script.sh]

## Header van het script {#script-header}

Het script begint met gegevens en gebruiksinstructies, met een duidelijk
overzicht van het doel, de opties en voorbeelden van gebruik.

## Functies {#functions}

### Kleur en kopjes tonen {#color-and-header-printing}

- **print_cyan()**: deze functie toont tekst in cyaan, voor een betere
  leesbaarheid. Geef `NO_COLOR` een waarde om de tekst zonder kleur te tonen
  (zie [no-color.org](https://no-color.org)).

```bash
print_cyan() {
  if [[ -n "${NO_COLOR:-}" ]]; then
    echo -e "$1"
  else
    echo -e "\e[36m$1\e[0m"
  fi
}
```

- **print_section_header()**: deze functie toont kopjes in cyaan om de delen van
  de uitvoer te scheiden.

```bash
print_section_header() {
  echo ""
  echo ""
  echo -e "$(print_cyan "=== $1 ===")"
}
```

### Uitgebreide informatie tonen {#verbose-information-display}

- **display_verbose_info()**: staat de uitgebreide modus aan, dan toont deze
  functie de GPG-sleutels in lange vorm.

```bash
display_verbose_info() {
  if [ "$verbose" == "true" ]; then
    print_section_header "GPG Key:"
    gpg --list-keys --keyid-format LONG
  fi
}
```

### Logging

- **log_message()**: deze functie schrijft meldingen met een tijdstempel naar
  een opgegeven logbestand, zodat alle acties en fouten worden vastgelegd.

```bash
log_message() {
  local timestamp
  timestamp=$(date +"%Y-%m-%d %H:%M:%S")
  local message="$1"

  echo "${timestamp} - ${message}" | tee -a "$log_file" >&2
}

# Function to log an interrupt (Ctrl+C) and stop the script
trap_handler() {
  echo ""
  log_message "Script execution interrupted."
  echo "=== end of the log ===" >>"$log_file"
  exit 1
}
```

### Gebruiksinstructies {#usage-instructions}

- **display_usage()**: deze functie toont de gebruiksinstructies en sluit het
  script af. Ze wordt aangeroepen als je verkeerde opties op de opdrachtregel
  opgeeft.

```bash
display_usage() {
  echo "Usage: $0 [-v] [-d /path/to/gpg_directory]"
  echo "Options:"
  echo "  -v, --verbose    Enable verbose mode"
  echo "  -d, --directory  Specify the path to the GPG directory (default is \$GNUPGHOME or \$HOME/.gnupg)"
  exit 1
}
```

### Controle van de software {#software-check}

- **check_required_software()**: deze functie controleert of GPG is
  geïnstalleerd. Zo niet, dan logt ze een fout en sluit ze het script af.

```bash
check_required_software() {
  if ! command -v "gpg" >/dev/null 2>&1; then
    log_message "Error: GPG is not installed. Please install GPG before running this script."
    exit 1
  else
    log_message "GPG is installed."
  fi
}
```

### Het sleutelpaar maken {#key-pair-generation}

- **generate_key_pair()**: deze functie maakt een nieuw GPG-sleutelpaar met
  `gpg --full-generate-key`. Ze logt het commando en toont een kopje.

```bash
generate_key_pair() {
  log_message "Generating new GPG key pair..."
  print_section_header "Generating new GPG key pair"
  log_message "Executing command: gpg --full-generate-key"
  gpg --full-generate-key
}
```

### Controleren of er al sleutels zijn {#key-file-existence-check}

- **check_key_file_existence()**: deze functie controleert of er al een
  GPG-sleutelpaar in de opgegeven map staat. Zo ja, dan logt ze een melding en
  stopt ze, zodat bestaande sleutels niet worden overschreven.

```bash
check_key_file_existence() {
  if [ -f "$gpg_dir/pubring.kbx" ]; then
    log_message "The GPG key pair already exists."
    log_message "=== end of the log ==="
    echo "$(print_cyan "Error:") The GPG key pair already exists."
    exit 1
  fi
}
```

### Opties op de opdrachtregel verwerken {#command-line-options-parsing}

- **parse_command_line_options()**: deze functie verwerkt de opties op de
  opdrachtregel (`-v` voor de uitgebreide modus en `-d` voor de GPG-map) en zet
  de bijbehorende variabelen.

```bash
parse_command_line_options() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
    -v | --verbose)
      verbose=true
      shift
      ;;
    -d | --directory)
      if [ -z "${2:-}" ]; then
        display_usage
      fi
      gpg_dir="$2"
      shift 2
      ;;
    *)
      display_usage
      ;;
    esac
  done
}
```

## Signalen opvangen {#signal-trapping}

- **trap_handler**: deze functie vangt onderbrekingssignalen op (zoals `SIGINT`
  en `SIGTERM`), zodat het script netjes met onderbrekingen omgaat.

```bash
trap trap_handler SIGINT SIGTERM
```

## Uitvoering van het hoofdprogramma {#main-program-execution}

1. **Standaardwaarden**: zet de standaardmap voor GPG, dat is `GNUPGHOME` of
   `~/.gnupg`, en zet de uitgebreide modus uit.

```bash
gpg_dir="${GNUPGHOME:-$HOME/.gnupg}"
verbose=false
```

2. **Opties op de opdrachtregel verwerken**: verwerkt de opgegeven opties.

```bash
parse_command_line_options "$@"
```

3. **De GPG-map maken**: maakt de GPG-map als die nog niet bestaat. Alleen de
   eigenaar kan de map openen, want de privésleutel staat erin.

```bash
if [ ! -d "$gpg_dir" ]; then
  if ! mkdir -p "$gpg_dir" || ! chmod 700 "$gpg_dir"; then
    echo "Error: Unable to create the GPG directory: $gpg_dir" >&2
    exit 1
  fi
fi
```

4. **De map aan GPG doorgeven**: exporteert `GNUPGHOME`, zodat GPG het
   sleutelpaar in de gekozen map bewaart. Gebruik later `gpg --homedir <map>`
   voor een sleutel die niet in de standaardmap staat.

```bash
gpg_dir="$(cd "$gpg_dir" && pwd)" || exit 1
export GNUPGHOME="$gpg_dir"
```

5. **Logging starten**: begint de log in de GPG-map, met een scheidingslijn als
   begin.

```bash
log_file="$gpg_dir/gpg_keygen_script.log"
echo "" >>"$log_file" # An empty line between runs in the log
log_message "=== beginning of the log ==="
log_message "Script execution started"
log_message "GPG directory: $gpg_dir"
```

6. **Benodigde software controleren**: zorgt dat GPG is geïnstalleerd.

```bash
check_required_software
```

7. **Controleren of er al sleutels zijn**: zorgt dat er geen bestaand
   GPG-sleutelpaar wordt overschreven.

```bash
check_key_file_existence
```

8. **Sleutelpaar maken**: maakt het GPG-sleutelpaar.

```bash
generate_key_pair
```

9. **Uitgebreide informatie tonen**: staat de uitgebreide modus aan, dan toont
   het de gemaakte sleutels.

```bash
display_verbose_info
```

10. **Logging afronden**: markeert het einde van de log, als teken dat het
    script klaar is.

```bash
log_message "Script execution completed."
log_message "=== end of the log ==="
```

## Conclusie {#conclusion}

Het script `gpg_keygen_script.sh` is een uitgebreid hulpmiddel om
GPG-sleutelparen te maken. Het zorgt dat de benodigde software is geïnstalleerd,
gaat netjes om met invoer, toont uitgebreide uitvoer als dat nodig is, logt alle
acties en overschrijft geen bestaande sleutels. Zo is het een degelijke
oplossing om veilige communicatie op te zetten.

[gpg_keygen_script.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/gpg_keygen_script.sh
