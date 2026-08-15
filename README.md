# Civic Report App

A cloud-native, production-ready three-tier web application for citizen reporting on civic issues. Built with React, Node.js, MongoDB, and deployed on AWS EKS using Helm, GitOps (ArgoCD), and CI/CD (GitHub Actions).

---

## Features

✅ **Three-Tier Architecture**: React frontend, Node.js backend, MongoDB database  
✅ **Cloud-Native**: Containerized with Docker, orchestrated with Kubernetes (EKS)  
✅ **Infrastructure as Code**: Complete AWS infrastructure via Terraform  
✅ **GitOps Deployment**: ArgoCD continuously syncs desired state from Git  
✅ **Automated CI/CD**: GitHub Actions builds, pushes to ECR, triggers deployment  
✅ **Secure Secrets**: AWS Secrets Manager + External Secrets Operator integration  
✅ **Auto-Scaling**: Horizontal Pod Autoscaling based on CPU usage  
✅ **High Availability**: Multi-replica deployments with pod anti-affinity  
✅ **Monitoring**: Prometheus, Grafana, and metrics-server included  
✅ **Production-Ready**: Health checks, resource limits, security contexts, RBAC  

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   GitHub Repository                         │
│          (Source of Truth for Desired State)                │
└────────────┬────────────────────────────────────────────────┘
             │
             ├──────────────────────────────┐
             │                              │
    ┌────────▼────────────┐      ┌──────────▼─────────┐
    │  GitHub Actions     │      │    ArgoCD          │
    │  (CI/CD Pipeline)   │      │  (GitOps Deploy)   │
    └────────┬────────────┘      └──────────┬─────────┘
             │                              │
    1. Build images           3. Monitor Git for changes
    2. Push to ECR            4. Detect new image tags
    3. Update values.yaml     5. Deploy via Helm
    4. Commit to Git          
             │                              │
             └──────────┬───────────────────┘
                        │
             ┌──────────▼─────────────────┐
             │   Amazon ECR               │
             │  (Docker Image Registry)   │
             └──────────┬─────────────────┘
                        │
             ┌──────────▼──────────────────────────┐
             │     Amazon EKS Cluster              │
             │                                    │
             │  ┌─────────────────────────────┐  │
             │  │  Civic Report Namespace     │  │
             │  │                             │  │
             │  │  ┌─────────────────────┐   │  │
             │  │  │  Frontend Pods ×2   │   │  │
             │  │  │  (React, port 3000) │   │  │
             │  │  └─────────────────────┘   │  │
             │  │                             │  │
             │  │  ┌─────────────────────┐   │  │
             │  │  │  Backend Pods ×2    │   │  │
             │  │  │  (Node, port 5000)  │   │  │
             │  │  └─────────────────────┘   │  │
             │  │                             │  │
             │  │  ┌─────────────────────┐   │  │
             │  │  │  MongoDB StatefulSet│   │  │
             │  │  │  (port 27017, PVC)  │   │  │
             │  │  └─────────────────────┘   │  │
             │  │                             │  │
             │  │  Secrets Sync:              │  │
             │  │  ┌──────────────────────┐  │  │
             │  │  │ External Secrets Op  │  │  │
             │  │  │ AWS Secrets Manager  │  │  │
             │  │  │    ↓                 │  │  │
             │  │  │ K8s Secret           │  │  │
             │  │  └──────────────────────┘  │  │
             │  └─────────────────────────────┘  │
             │                                    │
             └────────────────────────────────────┘
                        │
        ┌───────────────┼────────────────┐
        │               │                │
    ┌───▼──┐      ┌─────▼─────┐    ┌────▼────────┐
    │ AWS  │      │ Monitoring │    │ AWS Secrets │
    │ VPC  │      │ (Prometheus│    │ Manager     │
    │      │      │  Grafana)  │    │ (Secure)    │
    └──────┘      └────────────┘    └─────────────┘
```

### Data Flow

1. **Code Push** → Developer pushes to `main` branch
2. **GitHub Actions** → Builds images, pushes to ECR, updates `values.yaml` in Git
3. **ArgoCD Detects** → Notices new image tags in Git
4. **Helm Deployment** → ArgoCD uses Helm to deploy new versions to EKS
5. **Kubernetes Orchestrates** → Manages pods, networking, storage, health checks
6. **Secrets Sync** → External Secrets Operator pulls secrets from AWS Secrets Manager
7. **App Running** → Frontend ↔ Backend ↔ MongoDB with auto-scaling and monitoring

---

## Project Structure

```
civic-report-app/
├── .github/
│   └── workflows/
│       └── ci-cd.yml                 # GitHub Actions: build, push, update values
├── services/
│   ├── frontend/
│   │   ├── src/                      # React application
│   │   ├── chart/
│   │   │   ├── Chart.yaml
│   │   │   ├── values.yaml           # Helm values (image, replicas, env)
│   │   │   └── templates/
│   │   │       ├── deployment.yaml   # K8s Deployment template
│   │   │       ├── service.yaml      # K8s Service template
│   │   │       └── ...
│   │   └── Dockerfile
│   └── backend/
│       ├── src/                      # Node.js application
│       ├── chart/
│       │   ├── Chart.yaml
│       │   ├── values.yaml           # Helm values
│       │   └── templates/
│       │       ├── deployment.yaml
│       │       ├── service.yaml
│       │       ├── configmap.yaml    # Non-sensitive config
│       │       └── ...
│       └── Dockerfile
├── helm/
│   └── mongodb/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
│           ├── statefulset.yaml      # MongoDB persistent storage
│           ├── service.yaml
│           └── ...
├── terraform/
│   ├── main.tf                       # VPC, EKS, subnets
│   ├── iam.tf                        # GitHub OIDC, External Secrets IRSA
│   ├── ecr.tf                        # ECR repositories
│   ├── secrets.tf                    # AWS Secrets Manager
│   ├── external-secrets.tf           # Operator + SecretStore
│   ├── argocd.tf                     # ArgoCD installation
│   ├── addons.tf                     # Monitoring, ingress, cert-manager
│   ├── variables.tf                  # Input variables
│   ├── outputs.tf                    # Cluster info
│   ├── providers.tf                  # AWS provider
│   └── terraform.tfvars.example      # Example values
├── argocd/
│   ├── backend-app.yaml              # ArgoCD Application: backend
│   ├── frontend-app.yaml             # ArgoCD Application: frontend
│   └── mongodb-app.yaml              # ArgoCD Application: mongodb
├── docker-compose.yml                # Local development (optional)
├── README.md                         # This file
├── Instructions.md                   # Private deployment guide (private use only)
└── .gitignore                        # Excludes secrets, node_modules, etc.
```

---

## Quick Start

### Prerequisites

- AWS account with credentials configured (`aws configure`)
- Docker
- kubectl
- Helm 3+
- Terraform 1.0+
- GitHub repository (fork this project)
- GitHub Actions enabled

### Deployment Steps

#### 1. Configure Terraform

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your values:
# - aws_region: Your AWS region
# - github_repo_owner: Your GitHub username
# - github_repo_name: Your repository name
# - eks_public_access_cidrs: RESTRICT to your IP (find with: curl https://checkip.amazonaws.com)
```

#### 2. Deploy Infrastructure

```bash
terraform init
terraform validate
terraform plan -out=tfplan
terraform apply tfplan
# Takes ~15-20 minutes (EKS is slow)
```

#### 3. Configure kubectl

```bash
CLUSTER_NAME=$(terraform output -raw cluster_name)
aws eks update-kubeconfig --region us-west-2 --name $CLUSTER_NAME
kubectl cluster-info
```

#### 4. Setup GitHub Secrets

Store these in GitHub repository settings:

**Secrets:**
- `AWS_ROLE_ARN`: From `terraform output github_actions_role_arn`
- `AWS_ACCOUNT_ID`: Your AWS account ID

**Variables:**
- `AWS_REGION`: `us-west-2` (or your region)

#### 5. Store Application Secrets

```bash
# Generate secure random values
JWT_SECRET=$(openssl rand -hex 32)
INTERNAL_SECRET=$(openssl rand -hex 32)

# Store in AWS Secrets Manager
aws secretsmanager update-secret \
  --secret-id civic-report-app/secrets \
  --secret-string "{\"JWT_SECRET\": \"$JWT_SECRET\", \"INTERNAL_SECRET\": \"$INTERNAL_SECRET\"}"
```

#### 6. Configure ArgoCD Applications

Edit `argocd/backend-app.yaml`, `argocd/frontend-app.yaml`, `argocd/mongodb-app.yaml`:

Replace `{{ github_owner }}` and `{{ github_repo }}` with your GitHub details:

```yaml
repoURL: https://github.com/your-username/civic-report-app
```

#### 7. Deploy via ArgoCD

```bash
kubectl apply -f argocd/mongodb-app.yaml
kubectl apply -f argocd/backend-app.yaml
kubectl apply -f argocd/frontend-app.yaml

# Monitor deployment
kubectl get applications -n argocd
kubectl get pods -n civic-report
```

#### 8. Trigger CI/CD

Make a commit to `main` branch:

```bash
git add .
git commit -m "Deploy Civic Report App"
git push origin main
```

GitHub Actions automatically:
1. Builds Docker images
2. Pushes to ECR
3. Updates `values.yaml` with new image tags
4. Commits changes back to Git

ArgoCD detects the change and deploys.

---

## Testing

### Test Health Endpoint

```bash
kubectl port-forward -n civic-report svc/backend 5000:5000 &
curl http://localhost:5000/api/health
# Expected: {"status":"ok"}
```

### Check Deployment Status

```bash
# All pods should be Running
kubectl get pods -n civic-report

# Frontend and backend should have 2+ replicas
kubectl get deployments -n civic-report

# MongoDB should be in StatefulSet
kubectl get statefulsets -n civic-report
```

### View Logs

```bash
# Frontend logs
kubectl logs -n civic-report deployment/civic-report-frontend

# Backend logs (most important)
kubectl logs -n civic-report deployment/civic-report-backend

# MongoDB logs
kubectl logs -n civic-report statefulset/mongodb
```

---

## Monitoring

### Prometheus

Prometheus scrapes metrics from all pods. Access via port-forward:

```bash
kubectl port-forward -n monitoring svc/prometheus-operated 9090:9090 &
# Visit: http://localhost:9090
```

### Grafana

Pre-built dashboards for monitoring cluster and application metrics:

```bash
GRAFANA_PASS=$(kubectl get secret grafana -n monitoring -o jsonpath="{.data.admin-password}" | base64 -d)
kubectl port-forward -n monitoring svc/grafana 3000:80 &
# Visit: http://localhost:3000
# User: admin, Password: (from above)
```

---

## Architecture Decisions

| Component | Choice | Why |
|-----------|--------|-----|
| **Compute** | EKS Auto Mode | Managed compute, no node group overhead |
| **Networking** | VPC with public/private subnets | Security: backend only accessible internally |
| **Container Registry** | ECR | Native AWS integration, no external dependencies |
| **Secrets** | AWS Secrets Manager + External Secrets Op | Secure, no hardcoded credentials in cluster |
| **Deployment** | Helm + ArgoCD | Git-driven, declarative, auditable |
| **Ingress** | Nginx Ingress Controller | Standard, flexible, included |
| **Monitoring** | Prometheus + Grafana | Cloud-native observability stack |
| **IaC** | Terraform | Industry standard, state-managed infrastructure |
| **CI/CD** | GitHub Actions + OIDC | No long-lived credentials, tightly integrated |

---

## Cost Estimate (Monthly)

| Component | Cost |
|-----------|------|
| EKS Cluster (control plane) | $73 |
| EKS Auto Mode Compute | $50-150 |
| NAT Gateway | $32 |
| ECR (2 repos) | $1 |
| Secrets Manager | $0.40 |
| **Total** | **$156-256** |

**Tip**: Delete the cluster when not in use: `terraform destroy`

---

## Security

### Secrets

- ✅ No credentials in Git (verified by `.gitignore`)
- ✅ No secrets in Helm `values.yaml`
- ✅ AWS Secrets Manager for sensitive values
- ✅ External Secrets Operator syncs securely to K8s
- ✅ GitHub OIDC replaces long-lived credentials

### RBAC

- ✅ ServiceAccounts with least-privilege roles
- ✅ External Secrets SA only reads own secrets
- ✅ Backend/frontend pods don't need AWS access

### Network

- ✅ EKS control plane restricted to your IP (CIDRs)
- ✅ Backend only accessible within cluster
- ✅ Private subnets for database

---

## Troubleshooting

### Pods in CrashLoopBackOff

```bash
# Check logs
kubectl logs -n civic-report <pod-name>

# Common issues:
# - Database not ready
# - Secrets not synced
# - Image not found in ECR
```

### GitHub Actions Fails

1. Check Actions tab in GitHub for error logs
2. Verify AWS_ROLE_ARN and AWS_ACCOUNT_ID secrets exist
3. Ensure GitHub OIDC role exists: `aws iam get-role --role-name civic-report-app-github-actions`

### ArgoCD shows OutOfSync

```bash
# Manual sync
kubectl port-forward -n argocd svc/argocd-server 8080:443 &
argocd login localhost:8080
argocd app sync civic-report-backend
```

---

## Local Development (Optional)

For local testing without AWS:

```bash
# Start services with Docker Compose
docker-compose up

# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# MongoDB: localhost:27017
```

---

## Production Checklist

- [ ] Restrict `eks_public_access_cidrs` to office/VPN IPs
- [ ] Restrict `argocd_source_ranges` to office/VPN IPs
- [ ] Configure TLS certificates for Ingress (cert-manager available)
- [ ] Set up custom domain
- [ ] Configure email notifications for ArgoCD sync failures
- [ ] Test disaster recovery (backup MongoDB volumes)
- [ ] Review CloudWatch logs and metrics
- [ ] Set up AWS Budget Alerts (prevent surprise bills)

---

## Contributing

1. Create a feature branch
2. Make changes
3. Push to GitHub (GitHub Actions runs automatically)
4. Observe deployment via ArgoCD
5. Merge to main when tested

---

## License

MIT

---

## Support

For issues, check logs: `kubectl logs -n civic-report <pod-name>`

Good luck! 🚀
