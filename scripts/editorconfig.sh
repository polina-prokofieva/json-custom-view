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

# SHA-256 of the release assets, from the release's checksums.txt.
case "$name" in
  ec-linux-amd64) sha256="613bd88f34165a334adcb6b7e92a123c9de0eada65846d31af63613b779ff3be" ;;
  ec-linux-arm64) sha256="5676889ac4eed1036180ffbe2aeb2062d985ac50f7e6035fe61160c6b8be2c33" ;;
  ec-darwin-amd64) sha256="ee0d45c94b9808a5aa15e08f94333a81842b456f511f29f71a8fe589b82d72a1" ;;
  ec-darwin-arm64) sha256="73bbb23c24b94c9e61d7ed3694cc313943c59e5e8bc5bee9f186a997a45eb046" ;;
esac

dir="node_modules/.cache/editorconfig-checker/${VERSION}"
bin="${dir}/bin/${name}"

if [ ! -x "$bin" ]; then
  url="https://github.com/editorconfig-checker/editorconfig-checker/releases/download/${VERSION}/${name}.tar.gz"
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT

  echo "Downloading editorconfig-checker ${VERSION}"
  curl -fsSL -o "$tmp/ec.tar.gz" "$url"

  if command -v sha256sum >/dev/null; then
    actual="$(sha256sum "$tmp/ec.tar.gz" | cut -d ' ' -f 1)"
  else
    actual="$(shasum -a 256 "$tmp/ec.tar.gz" | cut -d ' ' -f 1)"
  fi
  if [ "$actual" != "$sha256" ]; then
    echo "editorconfig: checksum mismatch for ${name}.tar.gz" >&2
    exit 1
  fi

  mkdir -p "$tmp/out"
  tar -xzf "$tmp/ec.tar.gz" -C "$tmp/out"
  mkdir -p "$dir/bin"
  mv "$tmp/out/bin/${name}" "$bin"
  chmod +x "$bin"
fi

"$bin" "$@"
