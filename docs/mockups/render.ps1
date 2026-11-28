# Renders the README images into docs/images with headless Chrome.
#   powershell -ExecutionPolicy Bypass -File docs\mockups\render.ps1
# step1-download.png is a real screenshot of the release page and is not made here.
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$root = Resolve-Path (Join-Path $here '..\..')
$out = Join-Path $root 'docs\images'
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$tmp = Join-Path $env:TEMP 'pn-render'
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force -Confirm:$false }
New-Item -ItemType Directory -Force $tmp, $out | Out-Null

function Shot($url, $file, $w, $h) {
  $ErrorActionPreference = 'Continue' # Chrome logs harmless warnings to stderr
  & $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 `
    --default-background-color=00000000 --allow-file-access-from-files `
    "--user-data-dir=$tmp\profile" "--window-size=$w,$h" "--screenshot=$(Join-Path $out $file)" $url 2>$null | Out-Null
  "rendered $file"
}

$mock = ([Uri](Join-Path $here 'mockups.html')).AbsoluteUri
Shot "$mock#banner" 'banner.png' 880 300
Shot "$mock#extensions" 'step2-extensions.png' 880 300
Shot "$mock#folder" 'step3-folder.png' 880 340

# The real popup (options.html), with a stand-in for the browser's extension
# APIs that serves a few sample alerts.
$ext = Join-Path $tmp 'ext'
Copy-Item (Join-Path $root 'parlamentum-notifier') $ext -Recurse
Copy-Item (Join-Path $here 'popup-demo.js') $ext
$html = Join-Path $ext 'options.html'
$text = [IO.File]::ReadAllText($html) -replace '<script src="defaults.js"></script>', '<script src="popup-demo.js"></script><script src="defaults.js"></script>'
[IO.File]::WriteAllText($html, $text) # UTF-8 in, UTF-8 out
Shot ([Uri]$html).AbsoluteUri 'step4-popup.png' 452 600

Remove-Item $tmp -Recurse -Force -Confirm:$false
