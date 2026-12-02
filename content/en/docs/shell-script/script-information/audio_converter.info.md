---
title: "Convert Audio Files to MP3 (audio_converter.sh)"
linkTitle: "audio_converter.info"
description:
  "A shell script for converting audio files in various formats (m4a, mp3, wma)
  to MP3 format with specified bitrate, sampling rate, and channel
  configuration."
url: "shell-script/script-info/audio-converter"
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
  - audio conversion
  - shell script
  - mp3 conversion
  - ffmpeg
  - audio tools
  - linux
  - command line
  - scripting
keywords:
  - audio converter
  - convert m4a to mp3
  - convert wma to mp3
  - shell script audio conversion
  - ffmpeg mp3 conversion
  - linux audio tools
  - command line audio converter
  - automate audio conversion

weight: 10201

toc: true
katex: true
---

{{% alert context="primary" %}}
Claude has contributed to this document. Therefore, it's advisable to treat the
information here with caution and verify it if necessary. {{% /alert %}}

Not every player, car stereo, or phone handles every audio format. This script
converts the M4A, MP3, and WMA files in the current folder to MP3 with fixed
settings, and writes the results to the `mp3_converted` folder, so your
originals stay as they are.

Use it when you have a folder of mixed audio files that should all play on the
same device. It only needs `ffmpeg`, keeps existing files in the output folder,
and ends with an error status when a conversion fails.

## Script Metadata

- **Filename**: `audio_converter.sh`
- **Author**: GJS (homelab-alpha)
- **Date**: December 1, 2026
- **Version**: 1.1
- **Description**: This script converts audio files in formats such as m4a, mp3,
  and wma to MP3 format with a bitrate of 128k, a sampling rate of 44.1kHz, and
  2-channel audio.
- **Dependencies**: `ffmpeg`
- **RAW Script**: [audio_converter.sh]

## Setup

The script first stops with an error when `ffmpeg` is not installed. It then
matches file extensions without regard to case and creates the output folder
`mp3_converted`:

```bash
# Stop early when ffmpeg is missing
if ! command -v ffmpeg &>/dev/null; then
  echo "ERROR: ffmpeg is not installed."
  exit 1
fi

shopt -s nocasematch
working_directory="./mp3_converted"

# Check if the directory exists, if not, create it
if [ ! -d "$working_directory" ]; then
  echo "Convert directory does not exist: $working_directory"
  mkdir -p "$working_directory" || exit 1
  echo "Convert directory created: $working_directory"
fi
```

## File Conversion

Every MP3, M4A, and WMA file in the current folder is converted with the same
settings: 128k bitrate, 44.1 kHz, two channels, and the original metadata. A
file that already exists in the output folder is skipped.

```bash
failed=0

# Loop through each file in the current directory
for i in *; do
  case $i in
  *.mp3 | *.m4a | *.wma)
    # Strip the extension, whatever its case
    output="$working_directory/${i%.*}.mp3"

    if [ -e "$output" ]; then
      echo "Skipping $i: $output already exists"
    elif ffmpeg -nostdin -n -i "./$i" -map_metadata 0 -vn -acodec libmp3lame -ac 2 -ab 128k -ar 44100 "$output"; then
      echo "$i converted to MP3"
    else
      echo "ERROR: failed to convert $i"
      failed=1
    fi
    ;;
  *)
    echo "Skipping unrecognized file: $i"
    ;;
  esac
done
```

## Cleanup

The script restores case-sensitive matching. The exit status is `1` when one or
more files could not be converted.

```bash
shopt -u nocasematch

exit "$failed"
```

## Conclusion

The script gives a folder of mixed audio files one format, without changing the
originals.

[audio_converter.sh]:
  https://raw.githubusercontent.com/homelab-alpha/shell-script/main/scripts/audio_converter.sh
