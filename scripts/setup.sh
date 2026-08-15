#!/bin/bash
# Quick setup script - simplifies initial configuration

set -e

BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}=== Civic Report App Setup ===${NC}"

# Step 1: Terraform
echo -e "${YELLOW}1. Setting up Terraform${NC}"
cd terraform
if [ ! -f terraform.tfvars ]; then
    cp terraform.tfvars.example terraform.tfvars
    echo -e "${GREEN}✓ Created terraform.tfvars${NC}"
    echo -e "${YELLOW}  → Edit terraform.tfvars with your values before running terraform apply${NC}"
else
    echo -e "${GREEN}✓ terraform.tfvars already exists${NC}"
fi
cd ..

# Step 2: Check prerequisites
echo -e "${YELLOW}2. Checking prerequisites${NC}"
for cmd in aws kubectl helm docker terraform git; do
    if command -v $cmd &> /dev/null; then
        echo -e "${GREEN}✓ $cmd installed${NC}"
    else
        echo -e "${YELLOW}✗ $cmd NOT found - please install${NC}"
    fi
done

# Step 3: Show next steps
echo -e "${BLUE}=== Next Steps ===${NC}"
echo -e "1. Edit terraform/terraform.tfvars with your values"
echo -e "2. Run: cd terraform && terraform init && terraform apply"
echo -e "3. Follow Instructions.md for complete setup"
echo -e "${GREEN}✓ Setup complete!${NC}"
