# Agent Gateway ("Istio for AI Agents")

Agent Gateway is a centralized control plane between AI agents and external tools. Rather than letting agents call tools directly, all tool invocations are routed through the Agent Gateway. The gateway verifies agent roles, evaluates policies, writes secure audit logs, and acts as a firewall guarding tool capabilities.

---

## System Architecture

```text
User ──> AI Agent ──> Agent Gateway (Control Plane) ──> Authorized Tool (Mocked)
                          │
                   ┌──────┴──────┐
                   ▼             ▼
             Policy Engine   Audit DB
             (policies.yaml) (SQLite)
```

1. **API Router Layer**: Exposes FastAPI endpoints for registry management, policy evaluation, and audit records.
2. **Service Layer**: House business rules.
   - `PolicyEngine`: Authorizes agents using YAML policy specifications.
   - `GatewayService`: Directs validation and mock executions.
3. **Repository Layer**: Encapsulates data queries using SQLAlchemy.
4. **Database (SQLite)**: Stores logs and persistent registry workloads.

---

## Getting Started

### 1. Prerequisites
- Docker & Docker Compose
- `curl` (for API testing)

### 2. Run the Application
From the repository root, start the entire stack:
```bash
docker compose up --build
```
Once initialized:
- **Security Console Frontend**: [http://localhost:3000](http://localhost:3000)
- **FastAPI Documentation & Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Seed Data

On startup, the system seeds the database:
- **Agents**:
  - `review-agent` (role: `readonly`)
  - `admin-agent` (role: `admin`)
- **Tools**:
  - `github.list_prs`
  - `github.delete_repo`
  - `aws.list_instances`
  - `aws.terminate_instance`
- **Policies (`policies.yaml`)**:
  - `readonly` can execute: `github.list_prs`
  - `admin` can execute: all tools.

---

## API & Demo Scenarios Verification

### Scenario 1: `review-agent` calls `github.list_prs` (Expected: ALLOW)
```bash
curl -X POST http://localhost:8000/api/v1/gateway/execute \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "review-agent",
    "tool_name": "github.list_prs",
    "arguments": {}
  }'
```
**Response**: `200 OK` returning the list of open Pull Requests.

---

### Scenario 2: `review-agent` calls `github.delete_repo` (Expected: DENY - `role_not_authorized`)
```bash
curl -X POST http://localhost:8000/api/v1/gateway/execute \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "review-agent",
    "tool_name": "github.delete_repo",
    "arguments": {}
  }'
```
**Response**: `403 Forbidden` with the reason `role_not_authorized`.

---

### Scenario 3: `admin-agent` calls `github.delete_repo` (Expected: ALLOW)
```bash
curl -X POST http://localhost:8000/api/v1/gateway/execute \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "admin-agent",
    "tool_name": "github.delete_repo",
    "arguments": {}
  }'
```
**Response**: `200 OK` showing repository deletion confirmation.

---

## Fetching Audit Logs
To verify that all execution attempts have been securely logged in the audit database:
```bash
curl http://localhost:8000/api/v1/audit
```
