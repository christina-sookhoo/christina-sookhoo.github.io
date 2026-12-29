# Private Cloudflare website

In the GitHub import screen, use the existing project name, leave the build command empty, and keep `npx wrangler deploy` as the deploy command. Turn off preview builds. Wrangler runs the website packaging step automatically.

The first deployment returns a private/unavailable message until the password is configured. In the Worker's Settings > Variables and Secrets, add a Secret named `SITE_PASSWORD` with a unique password at least 16 characters long. Save and deploy the change. Do not put the password in GitHub or share it in chat. The browser login uses username `visitor` and your chosen password.

Test the workers.dev address in a private browser window: without credentials, every page and asset must require login. With credentials, verify the home page, About, resume, project pages, journal and images.

After testing, connect the custom domain through Cloudflare. Leave the existing Namecheap DNS and GitHub Pages deployment alone until ready for the domain cutover. Preserve any email DNS records. After the protected domain works, disable GitHub Pages and make the repository private. Existing public forks, previously downloaded files and historical search caches cannot be recalled by this setup.

The shared browser login has no dedicated logout button; use a private browsing window and close that window to end the session. Cloudflare's free Worker limits apply to every protected request, including assets. Preview deployment URLs are disabled, and authentication runs before all static assets. If the secret is absent or shorter than 16 characters, access fails closed.
