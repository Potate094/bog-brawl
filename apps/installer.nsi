; Windows installer: one click, no administrator rights, with desktop and Start menu shortcuts.
Unicode true
!include MUI2.nsh
Name "Bog Brawl"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Bog Brawl"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
BrandingText "Bog Brawl ${VERSION}"
VIProductVersion "${VERSION}.0"
VIAddVersionKey ProductName "Bog Brawl"
VIAddVersionKey FileDescription "Bog Brawl Setup"
VIAddVersionKey FileVersion "${VERSION}"
VIAddVersionKey ProductVersion "${VERSION}"
VIAddVersionKey LegalCopyright "Bog Brawl"
!define MUI_ICON "icons\windows.ico"
!define MUI_UNICON "icons\windows.ico"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\BogBrawl"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Bog Brawl.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Play now"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section
  nsExec::Exec 'taskkill /IM "Bog Brawl.exe"'
  StrCpy $0 0
  wait: ; the game may still be closing: up to 15 seconds
    Delete "$INSTDIR\Bog Brawl.exe"
    IfFileExists "$INSTDIR\Bog Brawl.exe" 0 free
    Sleep 500
    IntOp $0 $0 + 1
    IntCmp $0 30 free wait free
  free:
  SetOutPath "$INSTDIR"
  File /r "${DIR}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\Bog Brawl.lnk" "$INSTDIR\Bog Brawl.exe"
  CreateShortCut "$SMPROGRAMS\Bog Brawl.lnk" "$INSTDIR\Bog Brawl.exe"
  WriteRegStr HKCU "${UN}" DisplayName "Bog Brawl"
  WriteRegStr HKCU "${UN}" DisplayVersion "${VERSION}"
  WriteRegStr HKCU "${UN}" Publisher "Bog Brawl"
  WriteRegStr HKCU "${UN}" DisplayIcon "$INSTDIR\Bog Brawl.exe"
  WriteRegStr HKCU "${UN}" UninstallString '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UN}" NoModify 1
  WriteRegDWORD HKCU "${UN}" NoRepair 1
  IfSilent 0 +2 ; an update from inside the game: open the game again
    Exec '"$INSTDIR\Bog Brawl.exe"'
SectionEnd

Section Uninstall
  nsExec::Exec 'taskkill /IM "Bog Brawl.exe"'
  Sleep 500
  Delete "$DESKTOP\Bog Brawl.lnk"
  Delete "$SMPROGRAMS\Bog Brawl.lnk"
  RMDir /r "$LOCALAPPDATA\Programs\Bog Brawl"
  DeleteRegKey HKCU "${UN}"
SectionEnd
