#!/bin/bash

###############################################################################
# AI Quality Monitoring - Cron Installation Script
###############################################################################
#
# This script installs the daily quality monitoring cron job.
# It runs the quality check every day at 2am UTC.
#
# Usage:
#   chmod +x server/scripts/install-cron.sh
#   ./server/scripts/install-cron.sh
#
###############################################################################

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the absolute path to the project directory
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LOG_DIR="/var/log/ai-quality"
LOG_FILE="${LOG_DIR}/daily-check.log"

echo -e "${BLUE}==============================================================================${NC}"
echo -e "${BLUE}  AI Quality Monitoring - Cron Installation${NC}"
echo -e "${BLUE}==============================================================================${NC}"
echo

# Check if running as root or with sudo for log directory creation
if [ "$EUID" -ne 0 ]; then
  echo -e "${YELLOW}⚠️  Not running as root. Log directory creation may require sudo.${NC}"
  echo -e "${YELLOW}   Logs will be written to: ${LOG_FILE}${NC}"
  echo
fi

# Create log directory
echo -e "${BLUE}📁 Creating log directory...${NC}"
if [ -d "$LOG_DIR" ]; then
  echo -e "${GREEN}  ✓ Log directory already exists: ${LOG_DIR}${NC}"
else
  if sudo mkdir -p "$LOG_DIR"; then
    sudo chmod 755 "$LOG_DIR"
    sudo chown $USER:$USER "$LOG_DIR"
    echo -e "${GREEN}  ✓ Created log directory: ${LOG_DIR}${NC}"
  else
    echo -e "${RED}  ✗ Failed to create log directory${NC}"
    exit 1
  fi
fi

# Create log file
if [ ! -f "$LOG_FILE" ]; then
  touch "$LOG_FILE"
  echo -e "${GREEN}  ✓ Created log file: ${LOG_FILE}${NC}"
else
  echo -e "${GREEN}  ✓ Log file already exists: ${LOG_FILE}${NC}"
fi

echo

# Verify Node.js and npx are available
echo -e "${BLUE}🔍 Verifying dependencies...${NC}"
if ! command -v node &> /dev/null; then
  echo -e "${RED}  ✗ Node.js not found. Please install Node.js first.${NC}"
  exit 1
else
  NODE_VERSION=$(node --version)
  echo -e "${GREEN}  ✓ Node.js found: ${NODE_VERSION}${NC}"
fi

if ! command -v npx &> /dev/null; then
  echo -e "${RED}  ✗ npx not found. Please install npm first.${NC}"
  exit 1
else
  NPX_VERSION=$(npx --version)
  echo -e "${GREEN}  ✓ npx found: ${NPX_VERSION}${NC}"
fi

echo

# Check if tsx is available
echo -e "${BLUE}📦 Checking TypeScript execution...${NC}"
if npx tsx --version &> /dev/null; then
  TSX_VERSION=$(npx tsx --version)
  echo -e "${GREEN}  ✓ tsx found: ${TSX_VERSION}${NC}"
else
  echo -e "${YELLOW}  ⚠️  tsx not found. Installing...${NC}"
  npm install -D tsx
  echo -e "${GREEN}  ✓ tsx installed${NC}"
fi

echo

# Define the cron job
CRON_SCHEDULE="0 2 * * *"  # 2am UTC daily
CRON_COMMAND="cd ${PROJECT_DIR} && export PATH=\$PATH:/usr/local/bin:/opt/homebrew/bin && /usr/bin/env node node_modules/.bin/tsx server/scripts/run-daily-quality-check.ts >> ${LOG_FILE} 2>&1"
CRON_ENTRY="${CRON_SCHEDULE} ${CRON_COMMAND}"

echo -e "${BLUE}📅 Installing cron job...${NC}"
echo -e "${YELLOW}  Schedule: ${CRON_SCHEDULE} (2am UTC daily)${NC}"
echo -e "${YELLOW}  Command: ${CRON_COMMAND}${NC}"
echo

# Check if cron job already exists
if crontab -l 2>/dev/null | grep -q "run-daily-quality-check.ts"; then
  echo -e "${YELLOW}  ⚠️  Cron job already exists. Removing old entry...${NC}"
  (crontab -l 2>/dev/null | grep -v "run-daily-quality-check.ts") | crontab -
fi

# Add the cron job
(crontab -l 2>/dev/null; echo "$CRON_ENTRY") | crontab -

echo -e "${GREEN}  ✓ Cron job installed successfully!${NC}"
echo

# Verify installation
echo -e "${BLUE}✅ Verifying installation...${NC}"
if crontab -l | grep -q "run-daily-quality-check.ts"; then
  echo -e "${GREEN}  ✓ Cron job verified in crontab${NC}"
  echo
  echo -e "${BLUE}Current crontab:${NC}"
  crontab -l | grep "run-daily-quality-check.ts"
else
  echo -e "${RED}  ✗ Cron job not found in crontab${NC}"
  exit 1
fi

echo
echo -e "${BLUE}==============================================================================${NC}"
echo -e "${GREEN}  ✅ AI Quality Monitoring cron job installed successfully!${NC}"
echo -e "${BLUE}==============================================================================${NC}"
echo
echo -e "${BLUE}📋 Next Steps:${NC}"
echo -e "  1. The monitoring script will run daily at 2am UTC"
echo -e "  2. Logs will be written to: ${LOG_FILE}"
echo -e "  3. Configure environment variables:"
echo -e "     - SLACK_AI_QUALITY_WEBHOOK=https://hooks.slack.com/..."
echo -e "     - AI_QUALITY_EMAIL_ALERTS=team@company.com"
echo -e "     - PAGERDUTY_AI_QUALITY_KEY=your-pagerduty-key"
echo -e "  4. Test the script manually:"
echo -e "     ${YELLOW}npx tsx server/scripts/run-daily-quality-check.ts${NC}"
echo -e "  5. View logs:"
echo -e "     ${YELLOW}tail -f ${LOG_FILE}${NC}"
echo
echo -e "${BLUE}🔧 To remove the cron job:${NC}"
echo -e "  ${YELLOW}crontab -l | grep -v 'run-daily-quality-check.ts' | crontab -${NC}"
echo

exit 0
