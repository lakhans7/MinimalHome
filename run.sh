#!/usr/bin/env bash
#
# Minimal Pro Launcher — build & preview helper
# ------------------------------------------------
# One script to set up, preview, and build the Expo app.
#
# Usage:
#   ./run.sh doctor          Check that required tooling is installed
#   ./run.sh setup           Enable yarn (corepack) and install dependencies
#   ./run.sh preview         Start the Expo dev server (scan QR with Expo Go)
#   ./run.sh preview web     Open the app in a web browser
#   ./run.sh preview android Build & launch on a connected device / emulator
#   ./run.sh build           Build an installable Android APK via EAS (cloud)
#   ./run.sh build local     Build the APK locally (needs Android Studio + JDK)
#   ./run.sh help            Show this help
#
# With no arguments it runs `doctor`, then `setup`, then `preview`.

set -euo pipefail

# --- locate the frontend directory relative to this script -----------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# --- pretty logging --------------------------------------------------------
c_blue=$'\033[34m'; c_green=$'\033[32m'; c_yellow=$'\033[33m'; c_red=$'\033[31m'; c_reset=$'\033[0m'
info()  { printf '%s==>%s %s\n' "$c_blue"   "$c_reset" "$*"; }
ok()    { printf '%s ok%s  %s\n' "$c_green"  "$c_reset" "$*"; }
warn()  { printf '%swarn%s %s\n' "$c_yellow" "$c_reset" "$*"; }
err()   { printf '%sfail%s %s\n' "$c_red"    "$c_reset" "$*" >&2; }

require_frontend() {
  if [ ! -d "$FRONTEND_DIR" ]; then
    err "frontend/ directory not found next to run.sh (looked in $FRONTEND_DIR)"
    exit 1
  fi
}


have() { command -v "$1" >/dev/null 2>&1; }

# Find Android SDK and export ANDROID_HOME + PATH for child processes.
# Returns 0 when adb is usable, 1 otherwise.
resolve_android_sdk() {
  local candidates=()
  [ -n "${ANDROID_HOME:-}" ] && candidates+=("$ANDROID_HOME")
  [ -n "${ANDROID_SDK_ROOT:-}" ] && candidates+=("$ANDROID_SDK_ROOT")
  candidates+=(
    "$HOME/Library/Android/sdk"
    "$HOME/Android/Sdk"
    "/opt/homebrew/share/android-commandlinetools"
    "/usr/local/share/android-commandlinetools"
  )

  local sdk=""
  for dir in "${candidates[@]}"; do
    [ -n "$dir" ] && [ -d "$dir/platform-tools" ] && sdk="$dir" && break
  done

  if [ -z "$sdk" ]; then
    return 1
  fi

  export ANDROID_HOME="$sdk"
  export ANDROID_SDK_ROOT="$sdk"
  export PATH="$sdk/platform-tools:$sdk/emulator:$sdk/cmdline-tools/latest/bin:$PATH"
  return 0
}

require_android_sdk() {
  if resolve_android_sdk && have adb; then
    ok "Android SDK at $ANDROID_HOME"
    return 0
  fi

  err "Android SDK not found — local Android builds need Android Studio."
  echo
  echo "  Install (one-time):"
  echo "    1. Download Android Studio: https://developer.android.com/studio"
  echo "    2. Open it → More Actions → SDK Manager → install:"
  echo "         - Android SDK Platform (API 35)"
  echo "         - Android SDK Build-Tools"
  echo "         - Android SDK Platform-Tools"
  echo "    3. Add to ~/.zshrc:"
  echo "         export ANDROID_HOME=\"\$HOME/Library/Android/sdk\""
  echo "         export PATH=\"\$ANDROID_HOME/platform-tools:\$ANDROID_HOME/emulator:\$PATH\""
  echo "    4. Restart terminal, then: ./run.sh doctor"
  echo
  echo "  Or skip local SDK entirely:"
  echo "    ./run.sh preview          # Expo Go on your phone (scan QR)"
  echo "    ./run.sh preview web      # Browser preview"
  echo "    ./run.sh build            # Cloud APK via EAS (no Android Studio)"
  echo
  return 1
}

# Resolve how to invoke yarn: prefer a real `yarn` on PATH, otherwise fall
# back to corepack's passthrough (works even when shims can't be installed
# globally, e.g. without sudo). Sets the global YARN array.
resolve_yarn() {
  if have yarn; then
    YARN=(yarn)
  elif have corepack; then
    corepack enable >/dev/null 2>&1 || true
    if have yarn; then
      YARN=(yarn)
    else
      YARN=(corepack yarn)
    fi
  else
    err "Neither yarn nor corepack is available. Install yarn: 'npm i -g yarn'"
    exit 1
  fi
}

# --- subcommands -----------------------------------------------------------
cmd_doctor() {
  info "Checking prerequisites"
  local missing=0

  if have node; then ok "node $(node -v)"; else err "node not found — install Node 20+ (https://nodejs.org)"; missing=1; fi

  if have corepack; then ok "corepack available (provides yarn)"; else warn "corepack not found — comes with Node 16.9+; yarn may need manual install"; fi

  if have yarn; then ok "yarn $(yarn -v)"; else warn "yarn not on PATH yet — 'setup' will enable it via corepack"; fi

  if have eas; then ok "eas-cli $(eas --version 2>/dev/null | head -1)"; else warn "eas-cli not found — needed only for cloud APK builds ('npm i -g eas-cli')"; fi

  if resolve_android_sdk && have adb; then
    ok "Android SDK at $ANDROID_HOME (adb $(adb version 2>/dev/null | head -1))"
  else
    warn "Android SDK / adb not found — needed for 'preview android' and 'build local'"
    warn "  Install Android Studio, or use: ./run.sh preview | ./run.sh build"
  fi

  if [ "$missing" -eq 1 ]; then
    err "Missing required tooling (see above)."
    return 1
  fi
  ok "All required tooling present."
}

cmd_setup() {
  require_frontend
  resolve_yarn
  info "Using yarn via: ${YARN[*]}"
  info "Installing dependencies in frontend/ (this can take a few minutes)"
  ( cd "$FRONTEND_DIR" && "${YARN[@]}" install )
  ok "Dependencies installed."
}

cmd_preview() {
  require_frontend
  resolve_yarn
  local target="${1:-go}"
  case "$target" in
    go|"")
      info "Starting Expo dev server — scan the QR code with the Expo Go app"
      ( cd "$FRONTEND_DIR" && "${YARN[@]}" start )
      ;;
    web)
      info "Starting web preview (Android intents/battery won't work in browser)"
      ( cd "$FRONTEND_DIR" && "${YARN[@]}" web )
      ;;
    android)
      require_android_sdk || exit 1
      info "Building & launching on connected device/emulator"
      ( cd "$FRONTEND_DIR" && "${YARN[@]}" android )
      ;;
    *)
      err "Unknown preview target '$target' (use: go | web | android)"
      exit 1
      ;;
  esac
}

cmd_build() {
  require_frontend
  local mode="${1:-eas}"
  case "$mode" in
    eas|"")
      if ! have eas; then
        err "eas-cli not installed. Run: npm i -g eas-cli && eas login"
        exit 1
      fi
      if [ ! -f "$FRONTEND_DIR/eas.json" ]; then
        warn "No eas.json found — run 'eas build:configure' first to create a preview (APK) profile."
      fi
      info "Building Android APK in the cloud via EAS (preview profile)"
      ( cd "$FRONTEND_DIR" && eas build -p android --profile preview )
      ;;
    local)
      require_android_sdk || exit 1
      resolve_yarn
      info "Building Android APK locally (requires Android Studio + JDK 17)"
      ( cd "$FRONTEND_DIR" && "${YARN[@]}" android )
      ;;
    *)
      err "Unknown build mode '$mode' (use: eas | local)"
      exit 1
      ;;
  esac
}

cmd_help() {
  # Print the leading comment header (skipping the shebang + blank line),
  # stopping at the first non-comment line.
  awk 'NR<3 {next} /^#/ {sub(/^# ?/, ""); print; next} {exit}' "${BASH_SOURCE[0]}"
}

# --- dispatch --------------------------------------------------------------
main() {
  local sub="${1:-default}"
  case "$sub" in
    doctor)  cmd_doctor ;;
    setup)   cmd_setup ;;
    preview) shift; cmd_preview "${1:-go}" ;;
    build)   shift; cmd_build "${1:-eas}" ;;
    help|-h|--help) cmd_help ;;
    default)
      cmd_doctor
      cmd_setup
      cmd_preview go
      ;;
    *)
      err "Unknown command '$sub'"
      echo
      cmd_help
      exit 1
      ;;
  esac
}

main "$@"
