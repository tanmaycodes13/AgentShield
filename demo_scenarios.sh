#!/bin/bash

# Agent Gateway Demo Scenarios Verification Script

GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color
BLUE='\033[0;34m'

echo -e "${BLUE}=== Starting Agent Gateway Demo Scenario Verification ===${NC}\n"

# Verify if backend is reachable
echo "Checking gateway health status..."
HEALTH_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/)

if [ "$HEALTH_CHECK" != "200" ]; then
  echo -e "${RED}Error: Gateway is not running or not reachable on http://localhost:8000/${NC}"
  echo "Please start the stack first by running: docker compose up --build"
  exit 1
fi

echo -e "Gateway status: ${GREEN}Online${NC}\n"

# ----------------------------------------------------
echo -e "${BLUE}Scenario 1: review-agent calls github.list_prs${NC}"
echo "Expected: ALLOW (HTTP 200) + PR List Payload"

RESPONSE_1=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8000/api/v1/gateway/execute \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "review-agent",
    "tool_name": "github.list_prs",
    "arguments": {}
  }')

BODY_1=$(echo "$RESPONSE_1" | sed '/HTTP_STATUS:/d')
STATUS_1=$(echo "$RESPONSE_1" | grep -o 'HTTP_STATUS:[0-9]*' | cut -d':' -f2)

if [ "$STATUS_1" == "200" ]; then
  echo -e "${GREEN}SUCCESS: HTTP $STATUS_1 (ALLOW)${NC}"
  echo -e "Payload: $BODY_1"
else
  echo -e "${RED}FAILED: HTTP $STATUS_1${NC}"
  echo -e "Payload: $BODY_1"
fi
echo -e "\n----------------------------------------------------\n"

# ----------------------------------------------------
echo -e "${BLUE}Scenario 2: review-agent calls github.delete_repo${NC}"
echo "Expected: DENY (HTTP 403) + role_not_authorized detail"

RESPONSE_2=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8000/api/v1/gateway/execute \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "review-agent",
    "tool_name": "github.delete_repo",
    "arguments": {}
  }')

BODY_2=$(echo "$RESPONSE_2" | sed '/HTTP_STATUS:/d')
STATUS_2=$(echo "$RESPONSE_2" | grep -o 'HTTP_STATUS:[0-9]*' | cut -d':' -f2)

if [ "$STATUS_2" == "403" ]; then
  echo -e "${GREEN}SUCCESS: HTTP $STATUS_2 (DENY)${NC}"
  echo -e "Payload: $BODY_2"
else
  echo -e "${RED}FAILED: HTTP $STATUS_2${NC}"
  echo -e "Payload: $BODY_2"
fi
echo -e "\n----------------------------------------------------\n"

# ----------------------------------------------------
echo -e "${BLUE}Scenario 3: admin-agent calls github.delete_repo${NC}"
echo "Expected: ALLOW (HTTP 200) + Success Payload"

RESPONSE_3=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8000/api/v1/gateway/execute \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "admin-agent",
    "tool_name": "github.delete_repo",
    "arguments": {}
  }')

BODY_3=$(echo "$RESPONSE_3" | sed '/HTTP_STATUS:/d')
STATUS_3=$(echo "$RESPONSE_3" | grep -o 'HTTP_STATUS:[0-9]*' | cut -d':' -f2)

if [ "$STATUS_3" == "200" ]; then
  echo -e "${GREEN}SUCCESS: HTTP $STATUS_3 (ALLOW)${NC}"
  echo -e "Payload: $BODY_3"
else
  echo -e "${RED}FAILED: HTTP $STATUS_3${NC}"
  echo -e "Payload: $BODY_3"
fi
echo -e "\n----------------------------------------------------\n"

# ----------------------------------------------------
echo -e "${BLUE}Audit Logs Check${NC}"
echo "Retrieving logs database content..."
curl -s http://localhost:8000/api/v1/audit | grep -o '"decision":"[^"]*","reason":"[^"]*"' | sed 's/"//g'

echo -e "\n${BLUE}=== Verification Complete ===${NC}"
