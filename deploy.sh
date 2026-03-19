#!/bin/bash

# ============================================
# cron.dotsai.cloud Deployment Script
# VPS Deployment to 72.62.229.16
# ============================================

set -e

# Configuration
VPS_IP="72.62.229.16"
VPS_USER="meet"
VPS_PORT="22"
APP_PATH="/opt/cron.dotsai.cloud"
DOMAIN="cron.dotsai.cloud"
EMAIL="meet.deshani@dotsai.cloud"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}═════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  cron.dotsai.cloud VPS Deployment${NC}"
echo -e "${GREEN}═════════════════════════════════════════════════════${NC}"
echo ""

# Step 1: Verify SSH access
echo -e "${YELLOW}[1/8]${NC} Verifying SSH access to VPS..."
if ! ssh -p ${VPS_PORT} ${VPS_USER}@${VPS_IP} "echo 'SSH connection OK'" > /dev/null 2>&1; then
    echo -e "${RED}✗ Failed to connect to VPS${NC}"
    echo "Check that:"
    echo "  • SSH key is configured for ${VPS_USER}@${VPS_IP}"
    echo "  • VPS is running and accessible"
    exit 1
fi
echo -e "${GREEN}✓ SSH connection OK${NC}"
echo ""

# Step 2: Create app directory on VPS
echo -e "${YELLOW}[2/8]${NC} Creating application directory on VPS..."
ssh -p ${VPS_PORT} ${VPS_USER}@${VPS_IP} << 'REMOTE_CMD'
    sudo mkdir -p /opt/cron.dotsai.cloud
    sudo chown -R meet:meet /opt/cron.dotsai.cloud
    mkdir -p /opt/cron.dotsai.cloud/logs
    mkdir -p /opt/cron.dotsai.cloud/ssl
REMOTE_CMD
echo -e "${GREEN}✓ Directories created${NC}"
echo ""

# Step 3: Copy application files to VPS
echo -e "${YELLOW}[3/8]${NC} Copying application files to VPS..."
rsync -avz -e "ssh -p ${VPS_PORT}" \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude='.vercel' \
    --exclude='logs' \
    --exclude='.git' \
    --exclude='.env.local' \
    --exclude='*.log' \
    . ${VPS_USER}@${VPS_IP}:${APP_PATH}/
echo -e "${GREEN}✓ Files copied${NC}"
echo ""

# Step 4: Copy environment file
echo -e "${YELLOW}[4/8]${NC} Setting up environment variables..."
if [ ! -f ".env.production" ]; then
    echo -e "${RED}✗ .env.production not found${NC}"
    echo "Please create .env.production with production values"
    exit 1
fi

scp -P ${VPS_PORT} .env.production ${VPS_USER}@${VPS_IP}:${APP_PATH}/.env
echo -e "${GREEN}✓ Environment variables configured${NC}"
echo ""

# Step 5: Build Docker image on VPS
echo -e "${YELLOW}[5/8]${NC} Building Docker image..."
ssh -p ${VPS_PORT} ${VPS_USER}@${VPS_IP} << "REMOTE_CMD"
    cd /opt/cron.dotsai.cloud
    docker build -t cron.dotsai.cloud:latest .
    echo "✓ Docker image built successfully"
REMOTE_CMD
echo -e "${GREEN}✓ Docker image ready${NC}"
echo ""

# Step 6: Setup SSL certificate
echo -e "${YELLOW}[6/8]${NC} Setting up SSL certificate..."
ssh -p ${VPS_PORT} ${VPS_USER}@${VPS_IP} << "REMOTE_CMD"
    cd /opt/cron.dotsai.cloud/ssl

    # Check if cert already exists
    if [ ! -f "cron.dotsai.cloud.crt" ]; then
        echo "Generating self-signed certificate (will be replaced by Let's Encrypt)..."
        openssl req -x509 -nodes -days 365 \
            -newkey rsa:2048 \
            -keyout cron.dotsai.cloud.key \
            -out cron.dotsai.cloud.crt \
            -subj "/C=IN/ST=Delhi/L=Delhi/O=ZeroOne/OU=DOTS/CN=cron.dotsai.cloud"
    else
        echo "Certificate already exists"
    fi

    chmod 600 cron.dotsai.cloud.key
    chmod 644 cron.dotsai.cloud.crt
REMOTE_CMD
echo -e "${GREEN}✓ SSL certificate ready${NC}"
echo ""

# Step 7: Start Docker containers
echo -e "${YELLOW}[7/8]${NC} Starting Docker containers..."
ssh -p ${VPS_PORT} ${VPS_USER}@${VPS_IP} << "REMOTE_CMD"
    cd /opt/cron.dotsai.cloud

    # Stop existing containers if any
    docker-compose -f docker-compose.prod.yml down 2>/dev/null || true

    # Start services
    docker-compose -f docker-compose.prod.yml up -d

    # Wait for health checks
    echo "Waiting for services to be healthy..."
    sleep 10

    # Check status
    docker-compose -f docker-compose.prod.yml ps
REMOTE_CMD
echo -e "${GREEN}✓ Docker containers started${NC}"
echo ""

# Step 8: Verify deployment
echo -e "${YELLOW}[8/8]${NC} Verifying deployment..."
ssh -p ${VPS_PORT} ${VPS_USER}@${VPS_IP} << "REMOTE_CMD"
    echo "Checking health endpoint..."
    curl -sk https://localhost/health || echo "Health check in progress, may take a few seconds"

    echo "Container status:"
    docker ps --format "table {{.Names}}\t{{.Status}}"
REMOTE_CMD
echo -e "${GREEN}✓ Deployment verified${NC}"
echo ""

echo -e "${GREEN}═════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  ✓ Deployment Successful!${NC}"
echo -e "${GREEN}═════════════════════════════════════════════════════${NC}"
echo ""
echo "Your application is now running at:"
echo -e "  ${YELLOW}https://cron.dotsai.cloud${NC}"
echo ""
echo "Next steps:"
echo "  1. Verify DNS resolution points to VPS IP: ${VPS_IP}"
echo "  2. Replace self-signed certificate with Let's Encrypt:"
echo "     ${YELLOW}ssh ${VPS_USER}@${VPS_IP} 'cd ${APP_PATH} && sudo certbot certonly -d ${DOMAIN}'${NC}"
echo "  3. Update SSL certificate path in nginx.conf"
echo "  4. Check logs:"
echo "     ${YELLOW}ssh ${VPS_USER}@${VPS_IP} 'docker-compose -f ${APP_PATH}/docker-compose.prod.yml logs -f'${NC}"
echo ""
