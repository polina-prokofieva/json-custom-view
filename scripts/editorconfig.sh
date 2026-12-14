#!/usr/bin/env bash
# Runs editorconfig-checker from a pinned release binary.
# The npm wrapper (editorconfig-checker@5) always downloaded the latest release,
# broke when upstream renamed its assets, and exited 0 on that error, so the
# check passed without checking anything. This script fails on any error.
set -euo pipefail

VERSION="v3.8.0"

case "$(uname -s)" in
  Linux) os="linux" ;;
  Darwin) os="darwin" ;;
  *) echo "editorconfig: unsupported OS $(uname -s)" >&2; exit 1 ;;
esac

case "$(uname -m)" in
  x86_64 | amd64) arch="amd64" ;;
  arm64 | aarch64) arch="arm64" ;;
  *) echo "editorconfig: unsupported CPU $(uname -m)" >&2; exit 1 ;;
esac

name="ec-${os}-${arch}"
dir="node_modules/.cache/editorconfig-checker/${VERSION}"
bin="${dir}/bin/${name}"

if [ ! -x "$bin" ]; then
  mkdir -p "$dir"
  url="https://github.com/editorconfig-checker/editorconfig-checker/releases/download/${VERSION}/${name}.tar.gz"
  echo "Downloading editorconfig-checker ${VERSION}"
  curl -fsSL "$url" | tar -xz -C "$dir"
fi

exec "$bin" "$@"
