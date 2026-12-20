# Release

## Hosting setup

Create a GitHub environment named `production` and add a required reviewer.
Set environment secrets `FTP_HOST`, `FTP_USER` and `FTP_PASSWORD`.
The optional secret is `FTP_PORT` (21). Set the environment variable `FTP_DIR` (/)
to the folder the site is served from, often `/public_html`. The script confirms it
with one small test file before it uploads the site.
Use an account scoped to the site. If the server's certificate names another host
(shared hosting often does), set the environment variable `FTP_TLS_NAME` to a name
on that certificate. The certificate is always checked.
Confirm that the target directory exists and supports renaming over existing files.
Set the environment variable `SITE_URL` to override the origin in `site/routes.js`.

## First upload

1. Enable password protection in the hosting panel.
2. In Actions → Deploy → Run workflow, enter the release commit as `ref`
   (`main` is the default). Leave `launch` off.
3. Review the selected commit and test results before approving production.
   Browser tests run again only when this commit has not passed them yet.
   The upload preserves the panel's root `.htaccess` and any `default.php`.
4. Sign in and preview `/index.html` directly if the placeholder takes priority.
   Check the gallery and effect pages.

## Publish and launch

1. On `main`, with everything committed and "Unreleased" filled in `CHANGELOG.md`:

   ```sh
   npm run release minor   # or patch
   git push --follow-tags
   ```

   The first command changes the version in all files, commits and adds the tag.
2. The tag starts Deploy. It checks the version, waits for the browser tests and builds.
3. Approve production once. The workflow publishes to npm, waits until npm serves
   the version, uploads the site, replaces the panel rules, checks the public pages
   and describes the release on GitHub.

If a step fails, use **Re-run failed jobs**. A version that is already on npm is skipped.
A failed publish leaves the site unchanged.

### npm setup, once

On npmjs.com open the package, then Settings → Trusted publishing → GitHub Actions:
user `nookieslaya`, repository `rdev-studio`, workflow `deploy.yml`, environment
`production`. Under allowed actions select `npm publish`. The first release has to
follow within two days, otherwise npm drops the setting and it has to be added again.

Without this setting publish by hand: `npm ci`, `npm publish`, confirm in the browser,
then use **Re-run failed jobs**.

## When the FTP server does not answer

The hosting seems to refuse some GitHub machines. After one approval six machines start
and the first one that gets an answer uploads. If none does, nothing is uploaded: use
**Re-run all jobs**. Run Deploy with `check` to test the connection without any change.

## Rollback

Run Deploy again with an older trusted release tag as `ref` and approve it.
Choose `launch` for the public site or leave it off for a protected preview.
The tag must include the deploy script and its dependencies.
Old assets and package archives remain available. Do not republish npm.
