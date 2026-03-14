#!/bin/sh
# ----------------------------------------------------------------------------
# Maven Wrapper startup script, version 3.3.2
# ----------------------------------------------------------------------------

set -euf

BASE_DIR=$(cd "$(dirname "$0")" && pwd)
MVNW_REPOURL="${MVNW_REPOURL:-}"
MVNW_VERBOSE="${MVNW_VERBOSE:-false}"

MAVEN_WRAPPER_PROPERTIES="$BASE_DIR/.mvn/wrapper/maven-wrapper.properties"
MAVEN_WRAPPER_JAR="$BASE_DIR/.mvn/wrapper/maven-wrapper.jar"

download() {
  url="$1"
  dest="$2"

  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$url" -o "$dest"
  elif command -v wget >/dev/null 2>&1; then
    wget -q "$url" -O "$dest"
  else
    echo "ERROR: curl or wget is required to download Maven Wrapper." >&2
    exit 1
  fi
}

if [ ! -f "$MAVEN_WRAPPER_JAR" ]; then
  mkdir -p "$BASE_DIR/.mvn/wrapper"

  WRAPPER_URL=$(grep -E '^wrapperUrl=' "$MAVEN_WRAPPER_PROPERTIES" | cut -d'=' -f2-)
  if [ -n "$MVNW_REPOURL" ]; then
    WRAPPER_URL="$MVNW_REPOURL/$(echo "$WRAPPER_URL" | sed 's#^https\\?://##')"
  fi

  [ "$MVNW_VERBOSE" = "true" ] && echo "Downloading Maven Wrapper jar from $WRAPPER_URL"
  download "$WRAPPER_URL" "$MAVEN_WRAPPER_JAR"
fi

if [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/java" ]; then
  JAVA_EXE="$JAVA_HOME/bin/java"
else
  JAVA_EXE="$(command -v java || true)"
fi

if [ -z "${JAVA_EXE:-}" ]; then
  echo "ERROR: java not found (set JAVA_HOME or add java to PATH)." >&2
  exit 1
fi

exec "$JAVA_EXE" ${JAVA_OPTS:-} -jar "$MAVEN_WRAPPER_JAR" -Dmaven.multiModuleProjectDirectory="$BASE_DIR" "$@"
