# my_app

A small Node.js and Express application deployed to an Ubuntu EC2 instance. Every push to `main` runs the test suite and, if it passes, deploys the latest code over SSH.

## Architecture

```mermaid
flowchart LR
    Dev[Developer] -->|push to main| GitHub[GitHub repository]
    GitHub -->|GitHub Actions| CI[Install dependencies and run tests]
    CI -->|tests pass| SSH[SSH deploy]
    SSH -->|pull, install, restart| EC2[Ubuntu EC2 + PM2]
    EC2 --> App[Express app :3000]
    SSH -->|HTTP GET /health| Health[Deployment verification]
```

## Tech stack

- Node.js (current LTS) and Express
- GitHub Actions for CI/CD
- Ubuntu on AWS EC2
- SSH for remote deployment
- PM2 for process management

## How the pipeline works

On each push to `main`, `.github/workflows/deploy.yml` checks out the code, sets up Node.js, runs `npm ci` and `npm test`, and then connects to EC2. The deploy step pulls `main` into `~/my_app`, installs production dependencies, starts or restarts the PM2 process named `app`, and saves the PM2 process list. Finally, the workflow requests `http://EC2_HOST:3000/health` and fails unless it receives `{"status":"ok"}`.

## Setup

1. Make sure the EC2 instance has Node.js/npm, Git, and PM2 installed. Clone this repository to `~/my_app`, and confirm `pm2 start app.js --name app` works for the EC2 user.
2. In GitHub, open **Settings > Secrets and variables > Actions > New repository secret**. Add:
   - `EC2_HOST`: the instance's reachable public IPv4 address or DNS name (no `http://`).
   - `EC2_USER`: the SSH login user, such as `ubuntu`.
   - `EC2_SSH_KEY`: the private SSH key matching a public key authorized for that user on EC2. Paste the complete private key, including its begin/end lines.
3. In the EC2 security group, allow inbound SSH (TCP port 22) from the GitHub-hosted runner source you use, and HTTP/custom TCP port 3000 from the addresses that need to access the app. Avoid opening SSH to the whole internet where possible.
4. Push a commit to the `main` branch and check the **Actions** tab for the workflow run.

The workflow assumes `main` is the deployment branch and the EC2 checkout has `origin` pointing at this GitHub repository.

## Run locally

```sh
npm ci
npm test
node app.js
```

Open `http://localhost:3000/` to see the demo greeting and version, or request `http://localhost:3000/health` for the health response.

## Demo

**Demo GIF:** _Add the auto-deploy demonstration GIF here._
