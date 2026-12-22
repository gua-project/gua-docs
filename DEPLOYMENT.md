# GitHub Pages deployment

The site is built and deployed automatically by `.github/workflows/deploy-pages.yml` whenever `main` is updated. The workflow uses Bun, builds the static Astro output, and deploys `dist/` through the official GitHub Pages actions.

## One-time GitHub configuration

1. Open the repository's **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
3. Set **Custom domain** to `core.gua-project.dev` and save it.
4. Enable **Enforce HTTPS** after GitHub finishes issuing the certificate.

The custom domain must be configured in GitHub Settings even though `public/CNAME` is included in the generated artifact. GitHub ignores repository `CNAME` files as a source of custom-domain settings when deployment uses a custom Actions workflow.

This setup must be completed before the first workflow run. If `actions/configure-pages` reports `Get Pages site failed` with `Not Found`, GitHub Pages has not been enabled for the repository yet. Complete steps 1–2 above, then rerun the failed workflow from the **Actions** tab.

Do not add `enablement: true` with the default `GITHUB_TOKEN` as a workaround. Automatic Pages enablement requires a separate token with repository administration and Pages write permissions; the one-time Settings change avoids introducing that additional credential.

## DNS configuration

Create the following record with the DNS provider for `gua-project.dev`:

| Type | Name | Value |
| --- | --- | --- |
| CNAME | `core` | `link1345.github.io` |

Do not append the repository name to the CNAME target. DNS and certificate changes may take time to propagate.

On Windows, the record can be checked with:

```powershell
Resolve-DnsName core.gua-project.dev -Type CNAME
```

## Manual deployment

Use **Actions → Deploy GitHub Pages → Run workflow** to deploy without creating a new commit.

## Check the domain migration after deployment

The build checks local files only. It compares canonical URLs with the pages listed in all child sitemaps. Error pages (`404.html` and `404/index.html`) describe missing content, robots `noindex` or `none` directives exclude pages from search, and meta refresh redirects send readers elsewhere. None of these belong in the sitemap.

After deployment, run these checks separately in PowerShell.

```powershell
$core = 'https://core.gua-project.dev'
foreach ($path in '/state-and-wait/', '/ja/state-and-wait/') {
  curl.exe -sS -L -D - -o NUL -w "Final %{http_code} %{url_effective}\n" "https://gua.orizika.com$path"
  (Invoke-WebRequest -UseBasicParsing -Uri "$core$path").Content -split '>' | Select-String '<link [^>]*rel="canonical"'
}
curl.exe -fsS "$core/robots.txt"
[xml]$index = (Invoke-WebRequest -UseBasicParsing -Uri "$core/sitemap-index.xml").Content
foreach ($child in $index.sitemapindex.sitemap) {
  $response = Invoke-WebRequest -UseBasicParsing -Uri $child.loc
  "$($child.loc) $($response.StatusCode)"
  [xml]$map = $response.Content
  $map.urlset.url.loc | Where-Object { $_ -match '/state-and-wait/$' }
}
```

For each old URL, check that the first response is a permanent redirect (301 or 308) to the same path on Core. Confirm the final status is 200 and the single canonical href matches the final URL, including the language prefix and trailing slash. Check that robots.txt names `https://core.gua-project.dev/sitemap-index.xml`, that each child is on Core and returns 200, and that both final URLs appear exactly once across the child files.
