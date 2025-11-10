#!/bin/bash

# Test Backend API from WSL
# This script tests the backend API using curl

echo "========================================"
echo "CMS Backend API Testing Script"
echo "========================================"
echo ""

BASE_URL="http://localhost:5002"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${YELLOW}[1] Testing Health Endpoint...${NC}"
HEALTH=$(curl -s $BASE_URL/health)
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Health Check: $HEALTH${NC}"
else
    echo -e "${RED}✗ Health Check Failed${NC}"
fi
echo ""

# Test 2: GET /api/venues
echo -e "${YELLOW}[2] Testing GET /api/venues...${NC}"
VENUES=$(curl -s $BASE_URL/api/venues)
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Venues endpoint working${NC}"
    echo "   Response: $VENUES" | head -c 200
    echo "..."
else
    echo -e "${RED}✗ Venues endpoint failed${NC}"
fi
echo ""

# Test 3: GET /api/courts
echo -e "${YELLOW}[3] Testing GET /api/courts...${NC}"
COURTS=$(curl -s $BASE_URL/api/courts)
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Courts endpoint working${NC}"
    echo "   Response: $COURTS" | head -c 200
    echo "..."
else
    echo -e "${RED}✗ Courts endpoint failed${NC}"
fi
echo ""

# Test 4: GET /api/bookings
echo -e "${YELLOW}[4] Testing GET /api/bookings...${NC}"
BOOKINGS=$(curl -s $BASE_URL/api/bookings)
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Bookings endpoint working${NC}"
    echo "   Response: $BOOKINGS" | head -c 200
    echo "..."
else
    echo -e "${RED}✗ Bookings endpoint failed${NC}"
fi
echo ""

echo "========================================"
echo "Testing Complete!"
echo "========================================"
echo ""
echo -e "${YELLOW}To view Swagger UI, open:${NC}"
echo -e "${GREEN}$BASE_URL/swagger${NC}"
