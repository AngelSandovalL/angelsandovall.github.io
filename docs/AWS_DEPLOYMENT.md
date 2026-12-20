# AWS Free Tier Deployment & Operations Guide

This guide walks through deploying the portfolio to **AWS Free Tier** using **AWS SAM** (`infra/template.yaml`) and automating future deploys with **GitHub Actions (OIDC)**.

---

## 1. Prerequisites

1. An **AWS Account** (Free Tier eligible or existing account — every primary service used here is **Always Free**).
2. **AWS CLI v2** and **AWS SAM CLI** installed locally (plus Docker if building the `arm64` Lambda package locally with `--use-container`), **OR** simply run the deploy via GitHub Actions!
3. Node.js 20+ and Python 3.12 (`mamba activate ds`).

---

## 2. Recommended First Step: Set a `$0.01` Free Tier Billing Alarm

Before deploying any cloud workload, create an **AWS Budget** (free for your first 2 budgets):
1. Open **AWS Billing and Cost Management → Budgets → Create budget**.
2. Choose **Use a template (simplified) → Zero spend budget** (notifies you via email if forecasted or actual spend exceeds `$0.01`).
3. Also enable **Free Tier Usage Alerts** under **Billing Preferences** so AWS emails you if any service approaches 85% of Free Tier limits.

---

## 3. Manual Deployment via AWS SAM CLI

### Step 1 — Validate, Test & Build the React SPA
```bash
mamba activate ds
python -m src.scripts.validate_content
pytest -v
cd frontend && npm ci && npm run build && cd ..
```

### Step 2 — Build & Deploy the SAM Stack
```bash
sam build --template-file infra/template.yaml --use-container
sam deploy --config-file infra/samconfig.toml --guided
```
Accept the defaults (stack name `angel-sandoval-portfolio`, region `us-east-1`, `CustomDomainName=""`, `AcmCertificateArn=""`, `SesFromEmail=""`).

SAM prints 5 outputs when complete:
- `PortfolioUrl` (`https://<id>.cloudfront.net`)
- `StaticBucketName`
- `CloudFrontDistributionId`
- `ApiLambdaFunctionUrl`
- `DynamoDBTableName`

### Step 3 — Upload `frontend/dist` to S3 & Invalidate CloudFront
```bash
STACK="angel-sandoval-portfolio"
BUCKET=$(aws cloudformation describe-stacks --stack-name "$STACK" --query "Stacks[0].Outputs[?OutputKey=='StaticBucketName'].OutputValue" --output text)
DIST_ID=$(aws cloudformation describe-stacks --stack-name "$STACK" --query "Stacks[0].Outputs[?OutputKey=='CloudFrontDistributionId'].OutputValue" --output text)

# Immutable hashed JS/CSS bundles (cached 1 year on CloudFront edge)
aws s3 sync frontend/dist "s3://$BUCKET" \
  --delete \
  --exclude "index.html" \
  --exclude "assets/docs/*" \
  --cache-control "public, max-age=31536000, immutable"

# CV PDFs (1 day cache)
aws s3 sync frontend/dist/assets/docs "s3://$BUCKET/assets/docs" \
  --cache-control "public, max-age=86400"

# SPA entrypoint (always revalidate)
aws s3 cp frontend/dist/index.html "s3://$BUCKET/index.html" \
  --cache-control "no-cache, no-store, must-revalidate"

aws cloudfront create-invalidation \
  --distribution-id "$DIST_ID" \
  --paths "/index.html" "/assets/docs/*"
```

### Step 4 — Verify Production Endpoints
```bash
curl -s "https://<your-cloudfront-domain>/api/health"
```
Expected response: `{"status":"ok","app_env":"production","storage":"dynamodb",...}`.

---

## 4. Automated Deployment via GitHub Actions (OIDC)

The workflow [`.github/workflows/deploy-aws.yml`](../.github/workflows/deploy-aws.yml) uses passwordless **AWS IAM OIDC** (no static AWS access keys stored in GitHub):

1. In **AWS IAM → Identity providers**, add GitHub OIDC (`https://token.actions.githubusercontent.com`, audience `sts.amazonaws.com`).
2. Create an IAM Role trusted by your repo `repo:AngelSandovalL/angelsandovall.github.io:ref:refs/heads/main` with permissions for CloudFormation, S3, CloudFront, Lambda, DynamoDB, CloudWatch Logs, and IAM role creation for SAM.
3. In your GitHub repo **Settings → Secrets and variables → Actions**, add:
   - `AWS_DEPLOY_ROLE_ARN` = `arn:aws:iam::<ACCOUNT_ID>:role/<YourDeployRole>`
4. Trigger **Actions → Deploy to AWS Free Tier → Run workflow**.

---

## 5. Optional: Reading Contact Messages & Enabling SES Email Alerts

### Read Saved Contact Messages from DynamoDB
All submissions are stored in `${STACK}-data` under `pk = CONTACT#<ip_hash>`:
```bash
aws dynamodb scan --table-name angel-sandoval-portfolio-data \
  --filter-expression "begins_with(pk, :p)" \
  --expression-attribute-values '{":p":{"S":"CONTACT#"}}'
```

### Enable Email Notifications via Amazon SES (Optional)
1. Verify your sender & recipient email address (`langel.sand@gmail.com`) in **Amazon SES (us-east-1)**.
2. Redeploy SAM passing `SesFromEmail=langel.sand@gmail.com SesToEmail=langel.sand@gmail.com`.

---

## 6. Optional: Attaching a Custom Domain Later

When ready to connect a custom domain (e.g. `angelsandoval.dev`):
1. Request a free **AWS ACM public TLS certificate** in **`us-east-1`** (mandatory for CloudFront) and validate via DNS CNAME (works with Cloudflare, Namecheap, GoDaddy, or Route 53 — external DNS keeps Route 53 at `$0.00/mo`).
2. Redeploy SAM with:
   ```bash
   sam deploy --config-file infra/samconfig.toml \
     --parameter-overrides \
       EnvironmentName=production \
       CustomDomainName=angelsandoval.dev \
       AcmCertificateArn=arn:aws:acm:us-east-1:<ACCOUNT_ID>:certificate/<CERT_ID>
   ```
3. Point your domain's `ALIAS`/`CNAME` record to `<id>.cloudfront.net`.

---

## 7. Updating Portfolio Content & CVs

1. Edit `data/portfolio.es.json` and `data/portfolio.en.json` (and `content/cv/CV_Angel_Sandoval_{ES,EN}.md`).
2. Regenerate PDFs if CVs changed: `python -m src.scripts.export_cv_pdf`.
3. Validate parity & tests: `python -m src.scripts.validate_content && pytest -v`.
4. Rebuild SPA (`cd frontend && npm run build`) and redeploy via GitHub Actions or `sam deploy`.
