#!/bin/bash

  # Set your API base URL
  API_URL="https://hono-react-router.akeem-b8b.workers.dev/rpc"
  TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsIm5hbWUiOiJUZXN0IFVzZXIifQ.signature"

  echo "=== Creating Planets ==="
  curl -X POST $API_URL/planets \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"name": "Mercury", "description": "Closest to the Sun"}'
  echo -e "\n"

  curl -X POST $API_URL/planets \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"name": "Venus", "description": "Second planet"}'
  echo -e "\n"

  echo "=== Listing All Planets ==="
  curl $API_URL/planets
  echo -e "\n"

  echo "=== Finding Planet by ID ==="
  curl $API_URL/planets/1
  echo -e "\n"

  echo "=== Updating Planet ==="
  curl -X PUT $API_URL/planets/1 \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"id": 1, "description": "The smallest planet"}'
  echo -e "\n"

  echo "=== Deleting Planet ==="
  curl -X DELETE $API_URL/planets/2 \
    -H "Authorization: Bearer $TOKEN"
  echo -e "\n"

  echo "=== Final List ==="
  curl $API_URL/planets
  echo -e "\n"
