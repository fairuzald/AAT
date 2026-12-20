#!/bin/bash
set -e

SERVICE=$1

if [ -z "$SERVICE" ]; then
  echo "Usage: ./scripts/update-api.sh <service-name>"
  echo "Example: ./scripts/update-api.sh auth"
  exit 1
fi

SDK_DIR="sdk"
OPENAPI_URL="http://localhost:8000/${SERVICE}/openapi.json"
OPENAPI_FILE="${SDK_DIR}/openapi-${SERVICE}.json"
OUTPUT_DIR="${SDK_DIR}/${SERVICE}"
CLIENT_FILE="${OUTPUT_DIR}/client.gen.ts"

# Ensure directories exist
mkdir -p "${SDK_DIR}"
mkdir -p "${OUTPUT_DIR}"

echo "🚀 Updating API for service: ${SERVICE}"

# Fetch OpenAPI spec from Kong Gateway
echo "Fetching OpenAPI spec from ${OPENAPI_URL}..."
if curl -f "${OPENAPI_URL}" -o "${OPENAPI_FILE}"; then
  echo "Spec fetched successfully."
else
  echo "Failed to fetch spec from ${OPENAPI_URL}. Is the service running?"
  exit 1
fi

# Generate TypeScript SDK
echo "Generating TypeScript client..."
OPENAPI_INPUT="${OPENAPI_FILE}" OPENAPI_OUTPUT="${OUTPUT_DIR}" bun openapi-ts

if [ -f "${SDK_DIR}/templates/client.gen.txt" ]; then
  echo "Applying custom client template..."
  cp "${SDK_DIR}/templates/client.gen.txt" "${CLIENT_FILE}"
  echo "Template applied."
else
  echo "Warning: Custom template not found at ${SDK_DIR}/templates/client.gen.txt"
fi

echo "SDK for ${SERVICE} updated successfully in ${OUTPUT_DIR}"
