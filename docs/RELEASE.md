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

1. From the tested commit, confirm the version in `package.json`.
   Run `npm ci`, then `npm publish` by hand and complete npm 2FA.
   The package is public through `publishConfig`. Publish before launch
   because Install links to this version on npm and the CDN.
2. Verify the npm and CDN links. Tag the same commit with `git tag v<version>`
   and push it with `git push origin v<version>`, substituting the version.
3. Run Deploy with that tag as `ref` and enable `launch`. Approve production.
   This replaces the panel rules, removes the host's root `default.php`
   and checks the home page, Flow, a missing page and `/llms.txt`.

## When the FTP server does not answer

The hosting seems to refuse some GitHub machines. After one approval six machines start
and the first one that gets an answer uploads. If none does, nothing is uploaded: use
**Re-run all jobs**. Run Deploy with `check` to test the connection without any change.

## Rollback

Run Deploy again with an older trusted release tag as `ref` and approve it.
Choose `launch` for the public site or leave it off for a protected preview.
The tag must include the deploy script and its dependencies.
Old assets and package archives remain available. Do not republish npm.
