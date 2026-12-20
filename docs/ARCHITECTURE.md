# System Architecture & AWS Free Tier Design

## 1. Runtime Topologies

The portfolio runs identically across three modes with zero code modifications:

```mermaid
flowchart TB
    subgraph LocalDev["1. Local Hot-Reload Dev (2 Terminals)"]
        BDev["Browser :5173"] <--> Vite["Vite Dev Server\nProxy /api/* -> :8000"]
        Vite <--> UviDev["Uvicorn --reload :8000\nsrc.api.server:app"]
        UviDev <--> SQLiteDev[("data/portfolio_local.db")]
    end

    subgraph LocalProd["2. Single-Process Local Prod (1 Terminal)"]
        BProd["Browser :8000"] <--> UviProd["Uvicorn :8000\n/api/* -> FastAPI\n/* -> frontend/dist"]
        UviProd <--> SQLiteProd[("data/portfolio_local.db")]
    end

    subgraph AWS["3. Production AWS Free Tier Serverless"]
        BAWS["Visitor Browser\nHTTPS (CloudFront)"] --> CF["CloudFront Distribution\nOAC + SPA Function + Security Headers"]
        CF -->|"/*"| S3[("Private S3 Bucket\nfrontend/dist")]
        CF -->|"/api/*"| Lambda["AWS Lambda (Python 3.12 ARM64)\nFastAPI + Mangum Function URL"]
        Lambda <--> DDB[("DynamoDB Single Table\nPROVISIONED 5 RCU / 5 WCU")]
    end
```

---

## 2. Stack Alignment with `valorscout-pro`

| Tier | Technology | Role |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 + TypeScript 5.6 + Vite 5 | Strictly typed SPA with manual vendor chunks (`react`, `charts`, `icons`). |
| **Styling & Icons** | Tailwind CSS 3 + `lucide-react` | Obsidian dark mode & light mode toggle, compiled/purged CSS (zero CDN). |
| **Data Visualizations** | Recharts 2 | Domain Depth `RadarChart`, Career Progression `AreaChart`, Delivery Scale `BarChart`. |
| **Backend Runtime** | Python 3.12 + FastAPI + Pydantic v2 | Validated contact & telemetry REST APIs, wrapped via `Mangum` for AWS Lambda. |
| **Storage Layer** | DynamoDB (AWS) / SQLite (Local) | Swapped automatically via `DYNAMODB_TABLE_NAME` environment variable. |
| **Infrastructure** | AWS SAM (`infra/template.yaml`) | Declarative IaC deploying S3, CloudFront OAC, Lambda Function URL, DynamoDB, and CloudWatch Logs. |
| **Quality & Testing** | `pytest` + `httpx` + `tsc --noEmit` | Full API integration tests, bilingual JSON parity validation, and strict TS compilation. |

---

## 3. AWS Free Tier Cost & Limit Audit (`$0.00 / month`)

| AWS Service | Configuration in `infra/template.yaml` | Free Tier Allowance | Free Tier Type | Expected Monthly Cost |
| :--- | :--- | :--- | :---: | :---: |
| **Amazon CloudFront** | `PriceClass_100`, OAC, Compression, HTTP/2+3 | 1 TB egress + 10M HTTP/HTTPS requests + 2M Functions / mo | **Always Free** | **$0.00** |
| **AWS Lambda** | `python3.12`, `arm64`, 256 MB RAM, Function URL | 1M requests + 400,000 GB-s / mo (no API Gateway fee) | **Always Free** | **$0.00** |
| **Amazon DynamoDB** | `BillingMode: PROVISIONED` (`5 RCU / 5 WCU`) + 180d TTL | 25 GB storage + 25 WCU + 25 RCU | **Always Free** | **$0.00** |
| **Amazon CloudWatch Logs** | Explicit LogGroup with `RetentionInDays: 7` | 5 GB ingestion + 5 GB archive | **Always Free** | **$0.00** |
| **Amazon S3** | Private bucket (`< 2 MB` static SPA), aggressive edge cache | 5 GB + 20,000 GET + 2,000 PUT (12 mo; pennies after) | 12-Month Free | **$0.00** |
| **Amazon SES** *(optional)* | Disabled by default (`SesFromEmail: ""`) | 3,000 message charges / mo (12 mo) | Optional | **$0.00** |

### Cost Traps Explicitly Avoided
- **No API Gateway**: CloudFront routes `/api/*` straight to the Lambda Function URL over HTTPS (`OriginProtocolPolicy: https-only`), avoiding API Gateway billing after 12 months.
- **No DynamoDB On-Demand (`PAY_PER_REQUEST`)**: Uses `PROVISIONED 5/5` because AWS's permanent Always Free tier explicitly applies to Provisioned capacity (up to 25 WCU / 25 RCU).
- **No NAT Gateway, ALB, EC2, RDS, WAF, or KMS CMK**: Zero hourly infrastructure charges.
- **No forced Route 53 Hosted Zone**: Uses the free `*.cloudfront.net` HTTPS domain by default; custom domain + ACM certificate are optional parameters.
