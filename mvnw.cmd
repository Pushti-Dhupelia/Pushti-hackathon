@ECHO OFF
SETLOCAL EnableDelayedExpansion

set BASE_DIR=%~dp0
set MVNW_REPOURL=%MVNW_REPOURL%
set MVNW_VERBOSE=%MVNW_VERBOSE%

set MAVEN_WRAPPER_PROPERTIES=%BASE_DIR%\.mvn\wrapper\maven-wrapper.properties
set MAVEN_WRAPPER_JAR=%BASE_DIR%\.mvn\wrapper\maven-wrapper.jar

IF NOT EXIST "%MAVEN_WRAPPER_JAR%" (
  IF NOT EXIST "%BASE_DIR%\.mvn\wrapper" (
    mkdir "%BASE_DIR%\.mvn\wrapper"
  )

  for /f "tokens=1,* delims==" %%a in ('findstr /b wrapperUrl= "%MAVEN_WRAPPER_PROPERTIES%"') do set WRAPPER_URL=%%b
  if not "%MVNW_REPOURL%"=="" (
    set WRAPPER_URL=%MVNW_REPOURL%/%WRAPPER_URL:https://=%
    set WRAPPER_URL=%WRAPPER_URL:http://=%
  )

  if "%MVNW_VERBOSE%"=="true" (
    echo Downloading Maven Wrapper jar from %WRAPPER_URL%
  )

  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ProgressPreference='SilentlyContinue';" ^
    "Invoke-WebRequest -UseBasicParsing -Uri '!WRAPPER_URL!' -OutFile '!MAVEN_WRAPPER_JAR!'" || exit /b 1
)

IF "%JAVA_HOME%"=="" (
  echo ERROR: JAVA_HOME is not set. 1>&2
  exit /b 1
)

"%JAVA_HOME%\bin\java" %JAVA_OPTS% -jar "%MAVEN_WRAPPER_JAR%" -Dmaven.multiModuleProjectDirectory="%BASE_DIR%" %*

ENDLOCAL
