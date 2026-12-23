# Deployment

How this site is built, published, and hosted, and how to ship an update.

The site runs as a Docker container on **Azure Container Apps** (Consumption plan). GitHub Actions builds the image and stores it on the **GitHub Container Registry**. The custom domain is managed in **Cloudflare** DNS, and Azure issues a free TLS certificate for it.

| Item | Value |
| --- | --- |
| Live site | https://portfolio.rnair.dev |
| Azure default URL | https://nair-portfolio.braverock-11a07c1e.eastus2.azurecontainerapps.io |
| Image | `ghcr.io/rnair86/personal-portfolio-site` |
| Images up to `v3` | `docker.io/rnair86/portfolio` |
| Resource group | `rg-nair-portfolio` |
| Container Apps environment | `nair-portfolio-env` |
| Container app | `nair-portfolio` |
| Region | `eastus2` |
| Container port | `3000` |

All commands are PowerShell, run from the project root (`D:\Udemy\Ai Coding\Site`).

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/), running
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli), signed in:

  ```powershell
  az login
  az account set --subscription "<subscription name or id>"
  ```

- A Docker Hub account and an access token (Docker Hub → Account Settings → Security → New Access Token). Use the token wherever a password is asked for.
- `OPENROUTER_API_KEY` in the local `.env` file. `.env` is gitignored and excluded from the image by `.dockerignore`.

## How the app is packaged

These project files make the app deployable as a container:

| File | Purpose |
| --- | --- |
| `next.config.ts` | `output: "standalone"` so `next build` emits a small self-contained server in `.next/standalone` |
| `Dockerfile` | Node installs and builds; `bun compile` turns the standalone server into one executable; a small Alpine image runs it on port 3000 as the non-root `app` user |
| `.dockerignore` | Keeps `node_modules`, `.next`, `.env*`, resumes/PDFs, and docs out of the build context |
| `src/app/api/health/route.ts` | `GET /api/health` returns `{"ok":true}` without calling OpenRouter |
| `src/app/api/chat/route.ts` | Reads `OPENROUTER_API_KEY` at request time and aborts the OpenRouter call after 30 seconds |

The OpenRouter key is never baked into the image. It is supplied to the running container as an Azure secret.

## First-time deployment

How the app was first created, from a laptop with a Docker Hub image. Needed only to rebuild the hosting from scratch.

### 1. Test the image locally

```powershell
docker build -t portfolio:local .
docker run -d --name portfolio-local --env-file .env -p 3000:3000 portfolio:local
```

Open http://localhost:3000 and http://localhost:3000/api/health. Then stop it:

```powershell
docker rm -f portfolio-local
```

### 2. Push the image to Docker Hub

```powershell
docker login
docker tag portfolio:local docker.io/rnair86/portfolio:1
docker push docker.io/rnair86/portfolio:1
```

Image names must be lowercase. On Docker Hub, the `portfolio` repository is set to **Public**. The image contains no secrets.

### 3. Register the Container Apps provider (once per subscription)

```powershell
az provider register -n Microsoft.App --wait
```

Without this, Container Apps commands fail with `not registered for the Microsoft.App resource provider`.

### 4. Create the container app

Put the Docker Hub token in a variable so it is not typed into the command or saved in shell history, and confirm it is set:

```powershell
$env:DOCKERHUB_TOKEN = "<docker hub access token>"
if ([string]::IsNullOrEmpty($env:DOCKERHUB_TOKEN)) { "token is empty" } else { "token is set" }
```

Then create the resource group, environment, and app:

```powershell
az containerapp up `
  --name nair-portfolio `
  --resource-group rg-nair-portfolio `
  --location eastus2 `
  --environment nair-portfolio-env `
  --image docker.io/rnair86/portfolio:1 `
  --registry-server docker.io `
  --registry-username rnair86 `
  --registry-password $env:DOCKERHUB_TOKEN `
  --ingress external `
  --target-port 3000
```

Azure pulls from Docker Hub with the stored token, which avoids Docker Hub's anonymous pull limits.

### 5. Add the OpenRouter key as a secret

```powershell
Get-Content .env | ForEach-Object {
  if ($_ -match '^\s*OPENROUTER_API_KEY=(.*)$') {
    $env:OPENROUTER_API_KEY = $matches[1].Trim()
  }
}

az containerapp secret set `
  --name nair-portfolio `
  --resource-group rg-nair-portfolio `
  --secrets "openrouter-api-key=$env:OPENROUTER_API_KEY"

az containerapp update `
  --name nair-portfolio `
  --resource-group rg-nair-portfolio `
  --set-env-vars "OPENROUTER_API_KEY=secretref:openrouter-api-key"
```

`secretref:` passes the secret value into the container as the `OPENROUTER_API_KEY` environment variable. The update creates a new revision that has the key.

### 6. Set scaling for low cost

```powershell
az containerapp update `
  --name nair-portfolio `
  --resource-group rg-nair-portfolio `
  --min-replicas 0 `
  --max-replicas 1 `
  --cpu 0.5 `
  --memory 1.0Gi
```

With a minimum of 0 replicas, the app scales to zero when idle and compute stays inside Azure's free monthly allowance for a low-traffic site. The first visit after an idle period takes a few seconds while a replica starts.

### 7. Add the health probe

See **Pipeline setup** above.

## Custom domain: portfolio.rnair.dev

### 1. Get the app hostname and verification ID

```powershell
az containerapp show -n nair-portfolio -g rg-nair-portfolio `
  --query "{fqdn:properties.configuration.ingress.fqdn, verificationId:properties.customDomainVerificationId}" -o json
```

### 2. Add DNS records in Cloudflare

In the Cloudflare dashboard, open the `rnair.dev` zone → **DNS** → **Records** and add:

| Type | Name | Target | Proxy status |
| --- | --- | --- | --- |
| CNAME | `portfolio` | `nair-portfolio.braverock-11a07c1e.eastus2.azurecontainerapps.io` | **DNS only** (grey cloud) |
| TXT | `asuid.portfolio` | the `verificationId` from step 1 | DNS only |

The CNAME **must** be DNS only. With the Cloudflare proxy on (orange cloud), the name resolves to Cloudflare addresses, and Azure cannot issue or renew the certificate. Keep it DNS only permanently.

`rnair.dev` has no CAA records, so no CAA record is needed. If one is ever added on `@`, also add `0 issue "digicert.com"` or certificate renewal will fail.

To confirm the records are public:

```powershell
Invoke-RestMethod "https://dns.google/resolve?name=portfolio.rnair.dev&type=CNAME" | ConvertTo-Json -Depth 4
Invoke-RestMethod "https://dns.google/resolve?name=asuid.portfolio.rnair.dev&type=TXT" | ConvertTo-Json -Depth 4
```

The CNAME answer should be the `azurecontainerapps.io` hostname, not Cloudflare IP addresses.

### 3. Add the hostname, then bind a managed certificate

The hostname has to be added to the app before Azure will issue a certificate. Otherwise `bind` fails with `RequireCustomHostnameInEnvironment`.

```powershell
az containerapp hostname add `
  -n nair-portfolio `
  -g rg-nair-portfolio `
  --hostname portfolio.rnair.dev

az containerapp hostname bind `
  --hostname portfolio.rnair.dev `
  -g rg-nair-portfolio `
  -n nair-portfolio `
  --environment nair-portfolio-env `
  --validation-method CNAME
```

Issuing the certificate takes about 5 to 20 minutes. When `bindingType` shows `SniEnabled`, https://portfolio.rnair.dev is live. Azure renews the certificate automatically as long as the DNS records stay in place.

## Pushing an update

Merging a pull request into `main` deploys it. Nothing is run by hand.

1. Branch, commit with a Conventional Commit prefix, and open a pull request. The `ci` check lints, builds, builds the image and smoke tests it.
2. Merge when the check is green. The **Deploy** workflow then:
   - builds the image, smoke tests it and pushes `ghcr.io/rnair86/personal-portfolio-site:<commit SHA>`;
   - points the container app at it and waits up to 5 minutes for `/api/health` to report that commit;
   - restores the previous image if it does not, and fails the run;
   - creates a GitHub Release with the next version number;
   - asks the Digital Twin one question. A failure here turns the run red but does not roll back, because the cause is usually the OpenRouter key or credit.

Changes that touch only Markdown or `docs/` do not deploy.

### Version numbers

The number comes from commit messages since the last release: `feat:` raises the middle number, `!` or a `BREAKING CHANGE:` footer raises the first, anything else raises the last. Releases started at `v1.0.0`. `v1` to `v3` without dots are the earlier hand-made releases on Docker Hub, listed in `RELEASES.md`.

### Rolling back

In GitHub, open **Actions** → **Redeploy a version** → **Run workflow** and enter a release such as `v1.2.0` (or `v3`). Then revert the bad commit through a pull request, or the next merge ships it again.

If GitHub is unavailable, run this from a signed-in laptop:

```powershell
az containerapp update -n nair-portfolio -g rg-nair-portfolio --image docker.io/rnair86/portfolio:3
```

To exercise the automatic rollback, run **Deploy** by hand with `simulate_failure` ticked while an older release is live.

## Pipeline setup (once)

GitHub signs in to Azure with OpenID Connect, so no secret is stored in GitHub.

```powershell
$rg = "rg-nair-portfolio"
az identity create -n id-portfolio-deploy -g $rg

$principalId = az identity show -n id-portfolio-deploy -g $rg --query principalId -o tsv
az role assignment create --assignee-object-id $principalId --assignee-principal-type ServicePrincipal `
  --role "Container Apps Contributor" --scope (az group show -n $rg --query id -o tsv)

az identity federated-credential create --name github-production --identity-name id-portfolio-deploy -g $rg `
  --issuer https://token.actions.githubusercontent.com `
  --subject "repo:rnair86@43394033/personal-portfolio-site@1454750500:environment:production" `
  --audiences api://AzureADTokenExchange
```

The subject includes numeric owner and repository IDs because this repository uses immutable OIDC subjects. If sign-in fails with `AADSTS700213`, copy the subject shown in the run log.

In GitHub:

- **Settings → Environments → production**, limited to the `main` branch, with variables `AZURE_CLIENT_ID` (`az identity show ... --query clientId`), `AZURE_TENANT_ID` and `AZURE_SUBSCRIPTION_ID`.
- **Settings → Branches**, protect `main`: require a pull request, require the `ci` check on an up-to-date branch, include administrators.
- **Packages → personal-portfolio-site → Package settings**, set visibility to **Public** after the first build. Azure pulls without signing in.

In Azure, add a readiness probe on `/api/health`, so a broken revision never receives traffic. Export the container definition with `az containerapp show -n nair-portfolio -g $rg --query properties.template.containers`, add the probe below, wrap it as `{"properties":{"template":{"containers":[...]}}}` in a file, and apply it with `az containerapp update -n nair-portfolio -g $rg --yaml <file>`. Image deploys keep the probe.

```json
"probes": [{ "type": "Readiness", "httpGet": { "path": "/api/health", "port": 3000 }, "periodSeconds": 1, "failureThreshold": 30, "timeoutSeconds": 3 }]
```

## Cold starts

The app sleeps when idle (minimum 0 replicas), so the first visit afterwards waits for a container to start.

It stays awake for 15 minutes after the last request, instead of the default 5:

```json
"scale": { "minReplicas": 0, "maxReplicas": 1, "cooldownPeriod": 900 }
```

Set it the same way as the health probe, with `az containerapp update --yaml`. Time spent awake is billed at the full rate when the minimum is 0. At about 8 wake-ups a day, 15 minutes uses roughly two thirds of the monthly free allowance (an estimate); 30 minutes would exceed it.

Measured on 2026-12-23, time to first byte on a cold visit:

| Setup | Samples | Median | Range |
| --- | --- | --- | --- |
| Node, health probe every 5 s | 5 | 29.2 s | 23.0 to 31.3 s |
| Node, health probe every 1 s | 5 | 31.6 s | 22.0 to 35.7 s |
| Compiled Bun, probe every 1 s | 10 | 23.1 s | 15.2 to 42.6 s |

A warm visit takes about 0.1 s. Only an always-on replica removes cold starts.



**Rotate the OpenRouter key:** update `.env`, re-run the `secret set` command from step 5, then restart the active revision so it reads the new value:

```powershell
$rev = az containerapp show -n nair-portfolio -g rg-nair-portfolio --query "properties.latestRevisionName" -o tsv
az containerapp revision restart -n nair-portfolio -g rg-nair-portfolio --revision $rev
```

**Rotate the Docker Hub token:** create a new token on Docker Hub, delete the old one, then:

```powershell
$env:DOCKERHUB_TOKEN = "<new docker hub access token>"

az containerapp registry set `
  --name nair-portfolio `
  --resource-group rg-nair-portfolio `
  --server docker.io `
  --username rnair86 `
  --password $env:DOCKERHUB_TOKEN
```

## Chat rate limit

`/api/chat` allows 10 requests per 30 minutes per IP and answers 429 after that. The counters live in the container's memory, so they reset on restart or scale-to-zero. To change the limit without a code change, set environment variables on the app (this creates a new revision):

```powershell
az containerapp update -n nair-portfolio -g rg-nair-portfolio `
  --set-env-vars "CHAT_RATE_LIMIT=20" "CHAT_RATE_WINDOW_MINUTES=60"
```

Locally, put the same names in `.env` and restart `npm run dev`. The code is in `src/lib/rate-limit.ts`.

## Useful commands

```powershell
# Live container logs
az containerapp logs show -n nair-portfolio -g rg-nair-portfolio --follow

# Current image, scaling, and URL
az containerapp show -n nair-portfolio -g rg-nair-portfolio `
  --query "{image:properties.template.containers[0].image, min:properties.template.scale.minReplicas, max:properties.template.scale.maxReplicas, fqdn:properties.configuration.ingress.fqdn}" -o json

# Custom domains and certificate binding
az containerapp hostname list -n nair-portfolio -g rg-nair-portfolio -o table
```

## Troubleshooting

| Error | Cause | Fix |
| --- | --- | --- |
| `not registered for the Microsoft.App resource provider` | Subscription has never used Container Apps | `az provider register -n Microsoft.App --wait` |
| `The containerapp '...' does not exist` | Ran `registry set` or `update` before the app was created | Create it first with `az containerapp up` |
| `unrecognized arguments: external` | `$env:DOCKERHUB_TOKEN` was empty, so `--registry-password` consumed `--ingress` | Set the token in the same terminal window and confirm it is set |
| `AKSCapacityHeavyUsage` | The region has no capacity for new environments | Delete the failed environment, then retry in another region (`eastus2`, `centralus`) |
| `RequireCustomHostnameInEnvironment` | Ran `hostname bind` before `hostname add` | Run `az containerapp hostname add` first |
| Certificate never issues | The Cloudflare CNAME is proxied | Set the `portfolio` CNAME to **DNS only** |
| Chat says it is not configured | `OPENROUTER_API_KEY` secret missing from the revision | Re-run step 5 |

## Cost notes

- **Container Apps (Consumption):** scales to zero; a low-traffic site normally stays within the free monthly allowance (180,000 vCPU-seconds, 360,000 GiB-seconds, 2 million requests).
- **Log Analytics workspace:** created with the environment. Keep retention short to avoid ingestion charges.
- **Docker Hub:** free for a public repository.
- **OpenRouter:** the cost that can grow. `/api/chat` has an in-memory per-IP limit (default 10 requests per 30 minutes; see below), but keep a spending limit set in the OpenRouter dashboard as well.

Never commit `.env`, API keys, or Docker Hub tokens.
