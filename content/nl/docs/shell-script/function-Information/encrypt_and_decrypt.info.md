---
title:
  "Bestanden versleutelen en ontsleutelen met OpenSSL (encrypt_and_decrypt.sh)"
linkTitle: "encrypt_and_decrypt.info"
description:
  "Shellfuncties die losse bestanden met een wachtwoord versleutelen en
  ontsleutelen, met OpenSSL en AES-256."
url: "shell-script/functie-info/encrypt-and-decrypt"
lastmod: "2026-12-24T07:34:22+00:00"
aliases:
  - "/shell-script/function-info/encrypt-and-decrypt/"
icon: "code"

params:
  author:
    name: "Homelab-Alpha"
    email: ""

categories:
  - Shell Script
series:
  - Functie-informatie
tags:
  - versleuteling
  - ontsleuteling
  - AES-256
  - OpenSSL
  - shellscript
  - gegevensbeveiliging
keywords:
  - bestanden versleutelen
  - bestanden ontsleutelen
  - versleuteling met een shellscript
  - AES-256-versleuteling
  - versleuteling met OpenSSL
  - gegevensbescherming
  - versleuteling op de opdrachtregel

weight: 10103

toc: true
---

<!-- textlint-disable terminology -->
<!-- The terminology rules are for English; this page is Dutch. -->

{{% alert context="primary" %}}
Claude heeft bijgedragen aan dit document. Wees daarom voorzichtig met de
informatie hier en controleer die zo nodig. {{% /alert %}}

Soms moet een bestand langs opslag die je niet volledig vertrouwt. De functies
`file-encrypt` en `file-decrypt` beveiligen een bestand met een wachtwoord via
OpenSSL en AES-256, en overschrijven geen bestaand uitvoerbestand.

Gebruik ze voor losse bestanden; pak een map eerst in een archief in. De hier
gebruikte AES-CTR-modus merkt wijzigingen in het versleutelde bestand niet op,
dus controleer de integriteit op een andere manier als dat belangrijk is.

## Scriptgegevens {#script-metadata}

- **Bestandsnaam**: `encrypt_and_decrypt.sh`
- **Auteur**: GJS (homelab-alpha)
- **Datum**: 24 december 2026
- **Versie**: 1.1
- **Beschrijving**: dit script biedt functies om een bestand te versleutelen en
  te ontsleutelen met AES-256 en OpenSSL. Zet een map eerst in een archief.
- **RAW-script**: [encrypt_and_decrypt.sh]

## Overzicht van het script {#script-overview}

Het script definieert twee hoofdfuncties:

1. `file-encrypt`: versleutelt een opgegeven bestand.
2. `file-decrypt`: ontsleutelt een eerder versleuteld bestand.

## Functie: file-encrypt {#function-file-encrypt}

De functie `file-encrypt` versleutelt een bestand met het
versleutelingsalgoritme AES-256 en OpenSSL.

### Gebruik {#usage}

```bash
file-encrypt <input_file>
```

- `<input_file>`: het bestand dat wordt versleuteld.

### De code uitgelegd {#code-breakdown}

```bash
function file-encrypt() {
    if [ -z "$1" ]; then
        echo "Usage: file-encrypt <input_file>"
        return 1
    fi

    local input="$1"
    local output="${input}.aes256"

    if [ -e "$output" ]; then
        echo "Error: Output file already exists. Please choose a different name."
        return 1
    fi

    openssl enc -aes-256-ctr -pbkdf2 -salt -in "$input" -out "$output"
    if openssl_exit_code=$? && [ $openssl_exit_code -eq 0 ]; then
        echo ""
        echo "${input} has been successfully encrypted as ${output}."
        chmod 644 "$output"
    else
        echo "Encryption failed."
    fi
}
```

1. **Controle van de parameter**: de functie controleert eerst of er een
   invoerbestand is opgegeven. Zo niet, dan toont ze de gebruiksmelding en stopt
   ze met status 1.
2. **Variabelen**:
   - `input`: de naam van het invoerbestand.
   - `output`: de naam van het versleutelde uitvoerbestand, de invoernaam met
     `.aes256` erachter.
3. **Controle van het uitvoerbestand**: controleert of er al een bestand met de
   uitvoernaam bestaat. Zo ja, dan toont ze een foutmelding en stopt ze.
4. **Versleutelen**: versleutelt het invoerbestand met OpenSSL in AES-256 in
   CTR-modus, met PBKDF2 voor het afleiden van de sleutel en met een salt.
5. **Melding bij succes**: lukt het versleutelen, dan toont ze een melding en
   zet ze de rechten van het uitvoerbestand op `644`. Mislukt het, dan toont ze
   een foutmelding.

## Functie: file-decrypt {#function-file-decrypt}

### Doel {#purpose}

De functie `file-decrypt` ontsleutelt een bestand dat met AES-256 en OpenSSL is
versleuteld.

### Gebruik {#usage}

```bash
file-decrypt <input_file>
```

- `<input_file>`: het bestand dat wordt ontsleuteld.

### De code uitgelegd {#code-breakdown}

```bash
function file-decrypt() {
    if [ -z "$1" ]; then
        echo "Usage: file-decrypt <input_file>"
        return 1
    fi

    local input="$1"
    local output="${input%.aes256}"

    if [ -e "$output" ]; then
        echo "Error: Output file already exists. Please choose a different name."
        return 1
    fi

    # The umask keeps the file private while OpenSSL writes it
    (umask 077 && openssl enc -aes-256-ctr -pbkdf2 -d -salt -in "$input" -out "$output")
    if openssl_exit_code=$? && [ $openssl_exit_code -eq 0 ]; then
        echo ""
        echo "${input} has been successfully decrypted as ${output}."
        chmod 600 "$output"
    else
        echo "Decryption failed."
    fi
}
```

1. **Controle van de parameter**: net als bij `file-encrypt` controleert ze of
   er een invoerbestand is opgegeven. Zo niet, dan toont ze de gebruiksmelding
   en stopt ze met status 1.
2. **Variabelen**:
   - `input`: de naam van het invoerbestand.
   - `output`: de naam van het ontsleutelde uitvoerbestand, de invoernaam zonder
     de extensie `.aes256`.
3. **Controle van het uitvoerbestand**: controleert of er al een bestand met de
   uitvoernaam bestaat. Zo ja, dan toont ze een foutmelding en stopt ze.
4. **Ontsleutelen**: ontsleutelt het invoerbestand met OpenSSL in AES-256 in
   CTR-modus, met PBKDF2 voor het afleiden van de sleutel en met een salt. Door
   de `umask` blijft het uitvoerbestand privé terwijl OpenSSL het schrijft.
5. **Melding bij succes**: lukt het ontsleutelen, dan toont ze een melding en
   zet ze de rechten van het uitvoerbestand op `600`, zodat alleen de eigenaar
   het kan lezen. Mislukt het, dan toont ze een foutmelding.

## Conclusie {#conclusion}

Met deze stappen versleutelt en ontsleutelt het script bestanden veilig, wat
handig is om gevoelige gegevens te beschermen.

[encrypt_and_decrypt.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/functions/encrypt_and_decrypt.sh
