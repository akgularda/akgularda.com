param(
    [string]$SiteRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$homePath = Join-Path $SiteRoot "index.html"
$aboutPath = Join-Path $SiteRoot "about\index.html"
$htaccessPath = Join-Path $SiteRoot ".htaccess"

$requiredPaths = @($homePath, $aboutPath, $htaccessPath)
$missingPaths = $requiredPaths | Where-Object { -not (Test-Path -LiteralPath $_) }
if ($missingPaths.Count -gt 0) {
    Write-Error ("Missing verification targets:`n- " + ($missingPaths -join "`n- "))
    exit 1
}

$homeHtml = Get-Content -LiteralPath $homePath -Raw -Encoding UTF8
$aboutHtml = Get-Content -LiteralPath $aboutPath -Raw -Encoding UTF8
$htaccess = Get-Content -LiteralPath $htaccessPath -Raw -Encoding UTF8

$checks = @(
    @{ Name = "home title"; Target = $homeHtml; Pattern = "Arda Akgül | Economics, Research" },
    @{ Name = "home meta description"; Target = $homeHtml; Pattern = "Economics and business student at TED University" },
    @{ Name = "home canonical"; Target = $homeHtml; Pattern = 'rel="?canonical"? href="?https://arda-akgul\.com/"?'; IsRegex = $true },
    @{ Name = "person alternateName"; Target = $homeHtml; Pattern = '"alternateName":"Arda Akgul"' },
    @{ Name = "person givenName"; Target = $homeHtml; Pattern = '"givenName":"Arda"' },
    @{ Name = "person worksFor"; Target = $homeHtml; Pattern = '"worksFor"' },
    @{ Name = "about page title"; Target = $aboutHtml; Pattern = "About Arda Akgül" },
    @{ Name = "ProfilePage schema"; Target = $aboutHtml; Pattern = '"@type":"ProfilePage"' },
    @{ Name = "about page mainEntity"; Target = $aboutHtml; Pattern = '"mainEntity":{"@id":"https://arda-akgul.com/about/#person"' },
    @{ Name = "gtag"; Target = $homeHtml; Pattern = "G-RY2DML1TZX" },
    @{ Name = "Preferred Sources link"; Target = $homeHtml; Pattern = "google.com/preferences/source?q=arda-akgul.com" },
    @{ Name = "consent mode default"; Target = $homeHtml; Pattern = "[`"']?analytics_storage[`"']?\s*:\s*[`"']?denied"; IsRegex = $true },
    @{ Name = "consent banner"; Target = $homeHtml; Pattern = "consent-banner" },
    @{ Name = "privacy link"; Target = $homeHtml; Pattern = "href=[`"']?/privacy/"; IsRegex = $true },
    @{ Name = "cookie settings link"; Target = $homeHtml; Pattern = "cookie-settings-btn" }
)

$llmsPath = Join-Path $SiteRoot "llms.txt"
$llmsFullPath = Join-Path $SiteRoot "llms-full.txt"
$humansPath = Join-Path $SiteRoot "humans.txt"
$robotsPath = Join-Path $SiteRoot "robots.txt"
$apiCatalogPath = Join-Path $SiteRoot ".well-known\api-catalog"
$ardPath = Join-Path $SiteRoot ".well-known\ard.json"
$skillsIndexPath = Join-Path $SiteRoot ".well-known\agent-skills\index.json"
$authMdPath = Join-Path $SiteRoot "auth.md"
$essayPath = Join-Path $SiteRoot "publications\why-i-stopped-fighting-the-cameras\index.html"
$blogPostPath = Join-Path $SiteRoot "blogs\economics\renaissance-economics\index.html"
$extraRequired = @($llmsPath, $llmsFullPath, $humansPath, $robotsPath, $apiCatalogPath, $ardPath, $skillsIndexPath, $authMdPath, $essayPath, $blogPostPath)
$missingExtra = $extraRequired | Where-Object { -not (Test-Path -LiteralPath $_) }
if ($missingExtra.Count -gt 0) {
    Write-Error ("Missing verification targets:`n- " + ($missingExtra -join "`n- "))
    exit 1
}
$llms = Get-Content -LiteralPath $llmsPath -Raw -Encoding UTF8
$llmsFull = Get-Content -LiteralPath $llmsFullPath -Raw -Encoding UTF8
$humans = Get-Content -LiteralPath $humansPath -Raw -Encoding UTF8
$robots = Get-Content -LiteralPath $robotsPath -Raw -Encoding UTF8
$apiCatalog = Get-Content -LiteralPath $apiCatalogPath -Raw -Encoding UTF8
$ard = Get-Content -LiteralPath $ardPath -Raw -Encoding UTF8
$skillsIndex = Get-Content -LiteralPath $skillsIndexPath -Raw -Encoding UTF8
$authMd = Get-Content -LiteralPath $authMdPath -Raw -Encoding UTF8
$essayHtml = Get-Content -LiteralPath $essayPath -Raw -Encoding UTF8
$blogHtml = Get-Content -LiteralPath $blogPostPath -Raw -Encoding UTF8
$checks += @(
    @{ Name = "llms.txt privacy link"; Target = $llms; Pattern = "https://arda-akgul.com/privacy/" },
    @{ Name = "llms.txt cookies link"; Target = $llms; Pattern = "https://arda-akgul.com/cookies/" },
    @{ Name = "llms.txt terms link"; Target = $llms; Pattern = "https://arda-akgul.com/terms/" },
    @{ Name = "llms.txt publication essays"; Target = $llms; Pattern = "Publication Essays" },
    @{ Name = "llms.txt essay link"; Target = $llms; Pattern = "publications/why-i-stopped-fighting-the-cameras" },
    @{ Name = "llms-full publication essays"; Target = $llmsFull; Pattern = "## Publication Essays" },
    @{ Name = "llms-full essay voice"; Target = $llmsFull; Pattern = "A lot of people still treat urban sensors" },
    @{ Name = "robots GPTBot allow"; Target = $robots; Pattern = "User-agent: GPTBot" },
    @{ Name = "robots Content-Signal"; Target = $robots; Pattern = "Content-Signal: ai-train=yes, search=yes, ai-input=yes" },
    @{ Name = "api-catalog linkset"; Target = $apiCatalog; Pattern = '"linkset"' },
    @{ Name = "api-catalog service-desc"; Target = $apiCatalog; Pattern = "openapi.yaml" },
    @{ Name = "ard.json entries"; Target = $ard; Pattern = '"entries"' },
    @{ Name = "ard.json urn"; Target = $ard; Pattern = "urn:air:arda-akgul.com" },
    @{ Name = "skills index schema"; Target = $skillsIndex; Pattern = "schemas.agentskills.io/discovery/0.2.0" },
    @{ Name = "skills index digest"; Target = $skillsIndex; Pattern = "sha256:" },
    @{ Name = "auth.md h1"; Target = $authMd; Pattern = "# auth.md" },
    @{ Name = "humans.txt author"; Target = $humans; Pattern = "Arda Akgül" },
    @{ Name = "BlogPosting schema"; Target = $blogHtml; Pattern = '"@type":"BlogPosting"' },
    @{ Name = "BlogPosting genre"; Target = $blogHtml; Pattern = '"genre"' },
    @{ Name = "essay Article schema"; Target = $essayHtml; Pattern = '"@type":"Article"' },
    @{ Name = "essay voice"; Target = $essayHtml; Pattern = "A lot of people still treat urban sensors" }
)

$failedChecks = @()
foreach ($check in $checks) {
    if ($check.IsRegex) {
        if ($check.Target -notmatch $check.Pattern) { $failedChecks += $check.Name }
    } elseif ($check.Target -notmatch [regex]::Escape($check.Pattern)) {
        $failedChecks += $check.Name
    }
}

if ($failedChecks.Count -gt 0) {
    Write-Error ("SEO verification failed:`n- " + ($failedChecks -join "`n- "))
    exit 1
}

$redirectChecks = @(
    "RewriteEngine On",
    "RewriteCond %{HTTP_HOST} ^www\.arda-akgul\.com$ [NC]",
    "RewriteRule ^ https://arda-akgul.com%{REQUEST_URI} [L,R=301]"
)

$failedRedirectChecks = @()
foreach ($pattern in $redirectChecks) {
    if ($htaccess -notmatch [regex]::Escape($pattern)) {
        $failedRedirectChecks += $pattern
    }
}

if ($failedRedirectChecks.Count -gt 0) {
    Write-Error ("Redirect verification failed:`n- " + ($failedRedirectChecks -join "`n- "))
    exit 1
}

Write-Output "Identity SEO checks passed."

