# 心飞外卖演示站构建脚本
# 用法：pwsh scripts/build-demo.ps1
# 作用：把三端原生页面拷到 docs/demo，重写站内路径，注入 mock 层与水印。
# 说明：docs/demo 全部由本脚本生成，不手工修改；源码改动后重跑即可。

[CmdletBinding()]
param(
  [string]$BasePath = '/itxinfei-takeout',
  [string]$OutDir
)

$ErrorActionPreference = 'Stop'

$Root = Split-Path -Parent $PSScriptRoot
$Src = Join-Path $Root 'src\main\resources'
$Overlay = Join-Path $PSScriptRoot 'demo\overlay'
if (-not $OutDir) { $OutDir = Join-Path $Root 'docs\demo' }

$Utf8 = New-Object System.Text.UTF8Encoding($false)
function Read-Text($path) { [System.IO.File]::ReadAllText($path, $Utf8) }
function Write-Text($path, $text) { [System.IO.File]::WriteAllText($path, $text, $Utf8) }

# ---------- 1. 拷贝三端与公共资源 ----------
foreach ($dir in @('admin', 'app', 'rider', 'shared', 'overlay')) {
  $p = Join-Path $OutDir $dir
  if (Test-Path $p) { Remove-Item $p -Recurse -Force }
}
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

Copy-Item (Join-Path $Src 'backend') (Join-Path $OutDir 'admin') -Recurse -Force
Copy-Item (Join-Path $Src 'front') (Join-Path $OutDir 'app') -Recurse -Force
Copy-Item (Join-Path $Src 'rider') (Join-Path $OutDir 'rider') -Recurse -Force
Copy-Item (Join-Path $Src 'shared') (Join-Path $OutDir 'shared') -Recurse -Force
Copy-Item $Overlay (Join-Path $OutDir 'overlay') -Recurse -Force

# 演示素材（菜品图等）单独放 scripts/demo/assets，重建时合并到 docs/demo/assets。
# 合并拷贝、不清空：docs/demo/assets 里还放着手工维护的 demo.css / demo.js。
$Assets = Join-Path $PSScriptRoot 'demo\assets'
if (Test-Path $Assets) {
  $assetOut = Join-Path $OutDir 'assets'
  New-Item -ItemType Directory -Force -Path $assetOut | Out-Null
  Copy-Item (Join-Path $Assets '*') $assetOut -Recurse -Force
}

# 图标字体子集：官方包 3058 个图标、woff2 172KB；页面实际用到 271 个，子集化后 19KB。
# 同时删掉 ttf/woff 两份冗余（新 CSS 只引用 woff2），单页少下 0.8MB。
$IconDir = Join-Path $PSScriptRoot 'demo\assets\remixicon'
$IconOut = Join-Path $OutDir 'admin\plugins\remixicon'
if ((Test-Path $IconDir) -and (Test-Path $IconOut)) {
  Copy-Item (Join-Path $IconDir 'remixicon.css') $IconOut -Force
  Copy-Item (Join-Path $IconDir 'remixicon.woff2') $IconOut -Force
  Remove-Item (Join-Path $IconOut 'remixicon.ttf') -Force -ErrorAction SilentlyContinue
  Remove-Item (Join-Path $IconOut 'remixicon.woff') -Force -ErrorAction SilentlyContinue
}

# ECharts 精简构建：官方的全量包 1010KB 含所有图表类型；后台只用 line/bar/pie/heatmap，
# 按需注册后 598KB（gzip 330→200KB）。替换的是演示站产物，产品源码不动。
$VendorEcharts = Join-Path $PSScriptRoot 'demo\assets\vendor\echarts.min.js'
$EchartsOut = Join-Path $OutDir 'admin\plugins\echarts\echarts.min.js'
if ((Test-Path $VendorEcharts) -and (Test-Path $EchartsOut)) {
  Copy-Item $VendorEcharts $EchartsOut -Force
}

Remove-Item (Join-Path $OutDir 'admin\.playwright-cli') -Recurse -Force -ErrorAction SilentlyContinue

# 前端页面统一引 /backend/plugins/vant/index.css。后台自带 CSS、用不到这份；
# 骑手端完全依赖 Vant 样式，这里必须放官方全量 CSS（lib/index.css，195KB / gzip ≈30KB）
$vantCssDir = Join-Path $OutDir 'admin\plugins\vant'
$vantCss = Join-Path $vantCssDir 'index.css'
$vantSrc = Join-Path $PSScriptRoot 'demo\assets\vendor\vant-index.css'
if (Test-Path $vantSrc) {
  New-Item -ItemType Directory -Force -Path $vantCssDir | Out-Null
  Copy-Item $vantSrc $vantCss -Force
} elseif (-not (Test-Path $vantCss)) {
  New-Item -ItemType Directory -Force -Path $vantCssDir | Out-Null
  Set-Content -LiteralPath $vantCss -Value '/* demo placeholder：源站未提供该文件，避免演示页 404 */' -Encoding utf8
}

# ---------- 2. 重写站内路径 ----------
# 先处理跨目录的 ../backend/ 这类相对写法，再处理 /backend/ 绝对写法。
# 顺序不能反：../backend/ 里含 /backend/，先替绝对会拼出 ../itxinfei-takeout 这种坏路径。
$relativeMaps = @(
  @('(?:\../)+backend/', "$BasePath/demo/admin/"),
  @('(?:\../)+front/',   "$BasePath/demo/app/"),
  @('(?:\../)+rider/',   "$BasePath/demo/rider/"),
  @('(?:\../)+shared/',  "$BasePath/demo/shared/")
)
$absoluteMaps = @(
  @('/backend/', "$BasePath/demo/admin/"),
  @('/front/',   "$BasePath/demo/app/"),
  @('/rider/',   "$BasePath/demo/rider/"),
  @('/shared/',  "$BasePath/demo/shared/")
)
$textExts = @('.html', '.js', '.css', '.json', '.xml', '.txt', '.svg')

$rewritten = 0
# API 定义写法 url: '/front/coupon/my' 里的前缀属于后端接口路径，不是站点资源路径。
# 先把这段前缀换成占位，替换完再还原，避免接口被改写成演示站点前缀导致 404
function Guard-Api($text) {
  $t = [regex]::Replace($text, "(?i)(url\s*:\s*['""])/backend/", '${1}@@API_B@@')
  $t = [regex]::Replace($t,    "(?i)(url\s*:\s*['""])/front/",   '${1}@@API_F@@')
  $t = [regex]::Replace($t,    "(?i)(url\s*:\s*['""])/rider/",   '${1}@@API_R@@')
  $t = [regex]::Replace($t,    "(?i)(url\s*:\s*['""])/shared/",  '${1}@@API_S@@')
  # 骑手端接口写成 $axios.get('/api/rider/me')，里面的 /rider/ 会被站点路径规则误伤成 /api/itxinfei-takeout/demo/rider/me
  $t = [regex]::Replace($t, "(['""])/api/rider/", '${1}@@API_AR@@')
  return $t
}
function Restore-Api($text) {
  return $text.Replace('@@API_B@@', '/backend/').Replace('@@API_F@@', '/front/').Replace('@@API_R@@', '/rider/').Replace('@@API_S@@', '/shared/').Replace('@@API_AR@@', '/api/rider/')
}
# 站点路径改写会把接口里的同名片段一起改，例如 '/api/rider-evaluation/rider/3021/stats'
# 会被改成 '/api/rider-evaluation/itxinfei-takeout/demo/rider/3021/stats'，这里统一反解回 /api/ 原始形态
function Fix-ApiPath($text, $base) {
  if (-not $base) { $base = '' }
  $mb = [regex]::Escape("$base/demo")
  $segs = @('rider', 'front', 'backend', 'shared')
  foreach ($seg in $segs) {
    $rep1 = '$1/' + $seg + '/'
    $text = [regex]::Replace($text, "(/api/[A-Za-z0-9_\-]+)$mb/$seg/", $rep1)
    $rep2 = '$1/' + $seg + '/'
    $text = [regex]::Replace($text, "(/api)$mb/$seg/", $rep2)
    # url: '/delivery/tracking/rider/list' 这类接口定义同样会被改写，一并反解
    $rep3 = '$1$2/' + $seg + '/'
    $text = [regex]::Replace($text, "(url\s*:\s*['""])(/[^'""]*?)$mb/$seg/", $rep3)
  }
  return $text
}
Get-ChildItem $OutDir -Recurse -File | Where-Object { $textExts -contains $_.Extension.ToLower() } | ForEach-Object {
  $c = Read-Text $_.FullName
  $orig = $c
  $c = Guard-Api $c
  foreach ($m in $relativeMaps) { $c = [regex]::Replace($c, $m[0], $m[1]) }
  foreach ($m in $absoluteMaps) { $c = $c.Replace($m[0], $m[1]) }
  $c = Fix-ApiPath $c $BasePath
  $c = Restore-Api $c
  # 演示站改用 Vue 生产构建：588KB → 167KB，解析与执行都更快，功能一致（仅少开发期警告）
  $c = $c.Replace("$BasePath/demo/admin/plugins/vue3/vue.global.js", "$BasePath/demo/admin/plugins/vue3/vue.global.prod.js")
  # 兜底：历史写法可能残留 /itxinfei-takeout/demo../../shared/ 这类拼接坏路径，统一压平
  $badRel = [regex]::Escape("$BasePath/demo") + '\.\./\.\./'
  $c = [regex]::Replace($c, $badRel, "$BasePath/demo")
  if ($c -ne $orig) {
    Write-Text $_.FullName $c
    $rewritten++
  }
}

# ---------- 3. 注入 mock 与水印 ----------
function Add-Scripts($file, $mockFile, $extraFile) {
  $c = Read-Text $file
  if ($c.Contains('demo/overlay/mock-core.js')) { return $false }

  $label = if ($mockFile -like 'app-*') { 'app' } elseif ($mockFile -like 'rider-*') { 'rider' } else { 'admin' }

  # mockFile 支持逗号分隔的多份数据文件：引擎 + 各模块假数据，按顺序注入
  $mockFiles = $mockFile -split ','
  $core = "<script src=""$BasePath/demo/overlay/mock-core.js""></script>"
  foreach ($mf in $mockFiles) {
    $core += "`r`n" + "<script src=""$BasePath/demo/overlay/$($mf.Trim())""></script>"
  }

  # 数据与拦截器放在 <head> 最前：base.js 这类早期脚本会直接 fetch 真实接口，晚注入必然 404
  $headRe = [regex]'(?i)<head>'
  if ($headRe.IsMatch($c)) {
    $c = $headRe.Replace($c, ('<head>' + "`r`n" + $core), 1)
  } else {
    $c = [regex]::Replace($c, '(?i)<body[^>]*>', ('$0' + "`r`n" + $core), 1)
  }

  # 注入时 axios 尚未加载，adapter 只能在其脚本之后补装一次；fetch 已在 head 接管
  $install = "<script>window.DemoMock&&DemoMock.installGlobal(window.axios,'$label');window.DemoMock&&DemoMock.installFetch&&DemoMock.installFetch('$label');</script>"
  $axiosPattern = '(?i)(<script[^>]*src="[^"]*axios[^"]*\.js[^"]*"[^>]*>\s*</script>)'
  $requestPattern = '(?i)(<script[^>]*src="[^"]*js/request\.js[^"]*"[^>]*>\s*</script>)'
  if ([regex]::IsMatch($c, $axiosPattern)) {
    $c = [regex]::Replace($c, $axiosPattern, ('$1' + "`r`n" + $install))
  } elseif ([regex]::IsMatch($c, $requestPattern)) {
    $c = [regex]::Replace($c, $requestPattern, ('$1' + "`r`n" + $install))
  }

  # 页面级附加脚本（登录预填）依赖 DOM 就绪，放 body 末尾
  if ($extraFile) {
    $extra = "<script src=""$BasePath/demo/overlay/$extraFile""></script>"
    $c = [regex]::Replace($c, '(?i)</body>', ($extra + "`r`n</body>"), 1)
  }

  if (-not $c.Contains('demo/overlay/watermark.js')) {
    $wm = "<script src=""$BasePath/demo/overlay/watermark.js""></script>"
    $c = [regex]::Replace($c, '(?i)</body>', ($wm + "`r`n</body>"), 1)
  }

  Write-Text $file $c
  return $true
}

$groups = @(
  @('admin', 'admin-mock.js,admin-mock-a.js,admin-mock-b.js,admin-mock-c.js,admin-kds-patch.js,admin-ai-patch.js'),
  @('app',   'app-mock.js'),
  @('rider', 'rider-mock.js')
)

$injected = 0
foreach ($g in $groups) {
  $dir = Join-Path $OutDir $g[0]
  if (-not (Test-Path $dir)) { continue }
  Get-ChildItem $dir -Recurse -File -Filter *.html | ForEach-Object {
    $extra = $null
    if ($g[0] -eq 'admin' -and $_.Name -eq 'login.html') { $extra = 'admin-login-fill.js' }
    if ($g[0] -eq 'rider' -and $_.Name -eq 'login.html') { $extra = 'rider-login-fill.js' }
    if (Add-Scripts $_.FullName $g[1] $extra) { $injected++ }
  }
}

# ---------- 4. 演示入口页 ----------
$entry = @"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>心飞外卖 · 在线演示</title>
<style>
  :root { color-scheme: light; }
  body { margin:0; padding:56px 24px 64px; font:15px/1.7 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif; color:#1f2937; background:#f7f8fa; }
  .wrap { max-width:880px; margin:0 auto; }
  h1 { margin:0 0 8px; font-size:26px; letter-spacing:-.01em; }
  p.lead { margin:0 0 32px; color:#6b7280; }
  .grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; }
  a.card { display:block; padding:20px 22px; background:#fff; border:1px solid #e5e7eb; border-radius:10px; color:#1f2937; text-decoration:none; transition:border-color .15s, box-shadow .15s; }
  a.card:hover { border-color:#ffc200; box-shadow:0 4px 14px rgba(15,23,42,.06); }
  .card.is-off { opacity:.55; cursor:default; }
  .kicker { display:block; font-size:12px; color:#9ca3af; letter-spacing:.04em; margin-bottom:6px; }
  .title { display:block; font-size:17px; font-weight:600; }
  .desc { display:block; margin-top:6px; font-size:13px; color:#6b7280; }
  footer { margin-top:32px; font-size:12px; color:#9ca3af; }
  @media (max-width:760px) { .grid { grid-template-columns:1fr; } }
</style>
</head>
<body>
<div class="wrap">
  <h1>心飞外卖 · 在线演示</h1>
  <p class="lead">三端都已上线，跑的是静态页面 + 本地假数据，不连服务器。后台演示账号 admin / 123456；骑手端手机号 13800000000 / 123456。</p>
  <div class="grid">
    <a class="card" href="$BasePath/demo/admin/page/login/login.html">
      <span class="kicker">ADMIN</span>
      <span class="title">管理后台</span>
      <span class="desc">订单、菜品、库存、会员、报表</span>
    </a>
    <a class="card" href="$BasePath/demo/app/index.html">
      <span class="kicker">H5</span>
      <span class="title">点餐端</span>
      <span class="desc">门店首页、扫码点餐、订单与我的</span>
    </a>
    <a class="card" href="$BasePath/demo/rider/login.html">
      <span class="kicker">H5 · RIDER</span>
      <span class="title">骑手端</span>
      <span class="desc">抢单大厅、配送进度、收入结算</span>
    </a>
  </div>
  <footer>演示环境 · 心飞软件　数据全部虚构，与真实经营无关</footer>
</div>
<script src="$BasePath/demo/overlay/watermark.js"></script>
</body>
</html>
"@
Write-Text (Join-Path $OutDir 'index.html') $entry

# ---------- 5. 汇总 ----------
$htmlCount = (Get-ChildItem $OutDir -Recurse -File -Filter *.html | Measure-Object).Count
$sizeMB = [math]::Round(((Get-ChildItem $OutDir -Recurse -File | Measure-Object Length -Sum).Sum / 1MB), 2)

Write-Output ""
Write-Output "演示站已生成：$OutDir"
Write-Output "  页面总数：$htmlCount"
Write-Output "  体积：$sizeMB MB"
Write-Output "  路径重写文件：$rewritten"
Write-Output "  注入 mock 的页面：$injected"
Write-Output ""
