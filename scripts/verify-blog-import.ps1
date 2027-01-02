param(
    [string]$SiteRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$expectedFiles = @(
    "blogs/business-industry/corporate-strategy/index.html",
    "blogs/business-industry/corporate-strategy/corporate-aesthetic-urban-space/index.html",
    "blogs/business-industry/corporate-strategy/philips-paradox-healthcare-strategy/index.html",
    "blogs/business-industry/corporate-strategy/values-companies-provide-chevron-mcdonalds-apple/index.html",
    "blogs/economics/game-theory/thinking-in-game-theory/index.html",
    "blogs/economics/renaissance-economics/index.html",
    "blogs/economics/trade-industrial-policy/blackrock-erdogan-dolmabahce/index.html",
    "blogs/economics/trade-industrial-policy/future-of-investment-companies/index.html",
    "blogs/economics/trade-industrial-policy/japan-inc/index.html",
    "blogs/economics/trade-industrial-policy/turkiye-varlik-fonu-finansal-gelecek/index.html",
    "blogs/tech-computing/digital-infrastructure/index.html",
    "blogs/tech-computing/digital-infrastructure/annas-archive-spotify-scraping/index.html",
    "blogs/tech-computing/digital-infrastructure/blockchain-problem-of-bitcoin/index.html",
    "blogs/tech-computing/digital-infrastructure/turkcell-huawei-5g-integration/index.html",
    "guides/everyday-sustainability-guides-turkey-2026/index.html",
    "guides/real-time-tools-traders-analysts/index.html"
)

$contentFiles = @(
    "blogs/business-industry/corporate-strategy/corporate-aesthetic-urban-space/index.html",
    "blogs/business-industry/corporate-strategy/philips-paradox-healthcare-strategy/index.html",
    "blogs/business-industry/corporate-strategy/values-companies-provide-chevron-mcdonalds-apple/index.html",
    "blogs/economics/game-theory/thinking-in-game-theory/index.html",
    "blogs/economics/renaissance-economics/index.html",
    "blogs/economics/trade-industrial-policy/blackrock-erdogan-dolmabahce/index.html",
    "blogs/economics/trade-industrial-policy/future-of-investment-companies/index.html",
    "blogs/economics/trade-industrial-policy/japan-inc/index.html",
    "blogs/economics/trade-industrial-policy/turkiye-varlik-fonu-finansal-gelecek/index.html",
    "blogs/tech-computing/digital-infrastructure/annas-archive-spotify-scraping/index.html",
    "blogs/tech-computing/digital-infrastructure/blockchain-problem-of-bitcoin/index.html",
    "blogs/tech-computing/digital-infrastructure/turkcell-huawei-5g-integration/index.html",
    "guides/everyday-sustainability-guides-turkey-2026/index.html",
    "guides/real-time-tools-traders-analysts/index.html"
)

$missingFiles = @()
foreach ($relativePath in $expectedFiles) {
    $absolutePath = Join-Path $SiteRoot $relativePath
    if (-not (Test-Path -LiteralPath $absolutePath)) {
        $missingFiles += $relativePath
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Error ("Missing imported files:`n- " + ($missingFiles -join "`n- "))
    exit 1
}

$brokenImageRefs = @()
foreach ($relativePath in $contentFiles) {
    $absolutePath = Join-Path $SiteRoot $relativePath
    $content = Get-Content -LiteralPath $absolutePath -Raw
    if ($content -match 'https://akgularda\.com') {
        $brokenImageRefs += "$relativePath (old domain)"
    }
    $imageRefs = [regex]::Matches($content, '/images/blogs/[^\s"''<>\)]+')
    foreach ($imageRef in $imageRefs) {
        $imagePath = ($imageRef.Value -split '[?#]')[0]
        $localPath = Join-Path $SiteRoot $imagePath.TrimStart('/')
        if (-not (Test-Path -LiteralPath $localPath)) {
            $brokenImageRefs += "$relativePath -> $imagePath"
        }
    }
}

if ($brokenImageRefs.Count -gt 0) {
    Write-Error ("Imported files still contain missing blog image references:`n- " + ($brokenImageRefs -join "`n- "))
    exit 1
}

Write-Output "Blog import checks passed."
