#!/usr/bin/env bash
# VulnApp Quick-Start Script
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${RED}"
echo "  ██╗   ██╗██╗   ██╗██╗     ███╗   ██╗ █████╗ ██████╗ ██████╗ "
echo "  ██║   ██║██║   ██║██║     ████╗  ██║██╔══██╗██╔══██╗██╔══██╗"
echo "  ██║   ██║██║   ██║██║     ██╔██╗ ██║███████║██████╔╝██████╔╝"
echo "  ╚██╗ ██╔╝██║   ██║██║     ██║╚██╗██║██╔══██║██╔═══╝ ██╔═══╝ "
echo "   ╚████╔╝ ╚██████╔╝███████╗██║ ╚████║██║  ██║██║     ██║     "
echo "    ╚═══╝   ╚═════╝ ╚══════╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝     ╚═╝     "
echo -e "${NC}"
echo -e "${YELLOW}⚠  INTENTIONALLY VULNERABLE APP — DO NOT DEPLOY TO PRODUCTION ⚠${NC}"
echo ""

case "${1:-start}" in

  start)
    echo -e "${BLUE}▶ Starting Backend (Spring Boot)...${NC}"
    cd backend
    mvn spring-boot:run -q &
    BACKEND_PID=$!
    echo "  Backend PID: $BACKEND_PID"

    echo -e "${BLUE}▶ Starting Frontend (React/Vite)...${NC}"
    cd ../frontend
    npm install -q && npm run dev &
    FRONTEND_PID=$!
    echo "  Frontend PID: $FRONTEND_PID"

    echo ""
    echo -e "${GREEN}✅ Application started!${NC}"
    echo ""
    echo "  🌐 Frontend:   http://localhost:5173"
    echo "  🔌 API:        http://localhost:8080/api"
    echo "  🗄️  H2 Console: http://localhost:8080/h2-console"
    echo "  📊 Actuator:   http://localhost:8080/actuator"
    echo ""
    echo "  Test accounts:  admin/admin123  |  alice/password  |  guest/guest"
    echo ""
    echo -e "${YELLOW}  Run './start.sh scan-zap' to start OWASP ZAP scan${NC}"
    ;;

  scan-zap)
    echo -e "${BLUE}▶ Running OWASP ZAP Full Scan...${NC}"
    mkdir -p reports
    docker run --rm \
      -v "$(pwd)/reports:/zap/wrk/:rw" \
      --network host \
      ghcr.io/zaproxy/zaproxy:stable \
      zap-full-scan.py \
        -t http://localhost:8080 \
        -r /zap/wrk/zap-report.html \
        -J /zap/wrk/zap-report.json \
        -I
    echo -e "${GREEN}✅ ZAP report saved to ./reports/zap-report.html${NC}"
    ;;

  scan-sonar)
    echo -e "${BLUE}▶ Starting SonarQube...${NC}"
    docker run -d --name sonarqube -p 9000:9000 sonarqube:10-community
    echo "  Waiting for SonarQube to start (60s)..."
    sleep 60

    echo -e "${BLUE}▶ Scanning Backend...${NC}"
    cd backend
    mvn sonar:sonar \
      -Dsonar.projectKey=vulnapp-backend \
      -Dsonar.host.url=http://localhost:9000 \
      -Dsonar.login=admin \
      -Dsonar.password=admin

    echo -e "${BLUE}▶ Scanning Frontend...${NC}"
    cd ../frontend
    npm install -q
    npx sonar-scanner \
      -Dsonar.projectKey=vulnapp-frontend \
      -Dsonar.sources=src \
      -Dsonar.host.url=http://localhost:9000 \
      -Dsonar.login=admin \
      -Dsonar.password=admin

    echo -e "${GREEN}✅ SonarQube dashboard: http://localhost:9000${NC}"
    ;;

  scan-snyk)
    echo -e "${BLUE}▶ Running Snyk Scans...${NC}"
    mkdir -p reports

    echo "  → Backend dependencies..."
    snyk test --file=backend/pom.xml --json > reports/snyk-backend-deps.json || true

    echo "  → Frontend dependencies..."
    cd frontend && npm install -q
    snyk test --json > ../reports/snyk-frontend-deps.json || true
    cd ..

    echo "  → SAST (code analysis)..."
    snyk code test backend/ --json > reports/snyk-sast.json || true

    echo -e "${GREEN}✅ Snyk reports saved to ./reports/${NC}"
    ;;

  scan-all)
    echo -e "${BLUE}▶ Running ALL scanners...${NC}"
    "$0" scan-snyk
    "$0" scan-sonar
    "$0" scan-zap
    echo -e "${GREEN}✅ All scans complete! Check ./reports/${NC}"
    ;;

  *)
    echo "Usage: $0 {start|scan-zap|scan-sonar|scan-snyk|scan-all}"
    exit 1
    ;;
esac
