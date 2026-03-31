# GRC MVP - Technical Specification

**Project:** Mid-Market Compliance Platform  
**Version:** 1.0.0 (MVP)  
**Target:** 500-5000 employee companies needing SOC 2 / ISO 27001

---

## Tech Stack

- **Frontend:** React 18 + Vite + shadcn/ui
- **Backend:** Node.js + Express + TypeScript
- **Database:** PostgreSQL (local development) / production-agnostic
- **ORM:** Prisma
- **Container:** Docker + Docker Compose

---

## Data Model

### Core Entities

```sql
-- Organizations (multi-tenant)
organizations
  - id: UUID
  - name: string
  - created_at: timestamp

-- Risks
risks
  - id: UUID
  - organization_id: FK
  - title: string
  - description: text
  - inherent_score: integer (1-5)
  - residual_score: integer (1-5)
  - status: enum (open, mitigating, closed)
  - category: string (operational, financial, compliance, strategic)
  - created_at, updated_at: timestamps

-- Frameworks
frameworks
  - id: UUID
  - name: string (SOC 2, ISO 27001, HIPAA)
  - description: text

-- Controls
controls
  - id: UUID
  - framework_id: FK
  - control_id: string (e.g., "CC6.1")
  - name: string
  - description: text
  - category: string

-- Control Mappings (organization-specific)
organization_controls
  - id: UUID
  - organization_id: FK
  - control_id: FK
  - status: enum (compliant, partial, non_compliant, not_applicable)
  - evidence: text
  - notes: text
  - updated_at: timestamp

-- Policies
policies
  - id: UUID
  - organization_id: FK
  - title: string
  - content: text
  - version: integer
  - status: enum (draft, active, archived)
  - created_at, updated_at: timestamps

-- Policy Acknowledgments
policy_acknowledgments
  - id: UUID
  - policy_id: FK
  - user_email: string
  - acknowledged_at: timestamp

-- Findings
findings
  - id: UUID
  - organization_id: FK
  - title: string
  - description: text
  - severity: enum (low, medium, high, critical)
  - status: enum (open, in_progress, resolved, accepted)
  - remediation: text
  - due_date: date
  - created_at, updated_at: timestamps
```

---

## API Endpoints

### Organizations
- `POST /api/organizations` - Create org
- `GET /api/organizations/:id` - Get org details

### Risks
- `GET /api/risks` - List risks (filterable by org)
- `POST /api/risks` - Create risk
- `PUT /api/risks/:id` - Update risk
- `DELETE /api/risks/:id` - Delete risk

### Frameworks & Controls
- `GET /api/frameworks` - List frameworks
- `GET /api/frameworks/:id/controls` - Get controls for framework
- `GET /api/organizations/:id/compliance` - Get compliance status
- `PUT /api/organizations/:id/controls/:controlId` - Update control status

### Policies
- `GET /api/policies` - List policies
- `POST /api/policies` - Create policy
- `PUT /api/policies/:id` - Update policy
- `POST /api/policies/:id/acknowledge` - Acknowledge policy

### Findings
- `GET /api/findings` - List findings
- `POST /api/findings` - Create finding
- `PUT /api/findings/:id` - Update finding

---

## UI Pages

### 1. Dashboard
- Compliance score (overall %)
- Risk heat map (5x5 matrix)
- Open findings count
- Recent activity feed

### 2. Risk Register
- Table of all risks
- Filter by: status, category, score
- Add/Edit risk modal
- Heat map visualization

### 3. Compliance
- Framework selector (SOC 2 / ISO 27001)
- Control list with status indicators
- Click control → detail modal with evidence/notes
- Progress bar per framework

### 4. Policies
- List policies with status
- Create/Edit policy editor
- View acknowledgments

### 5. Findings
- Kanban or table view (open → in progress → resolved)
- Severity badges
- Due date tracking

---

## Pre-Built Templates

### SOC 2 (TSC)
- Trust Service Criteria: Security, Availability, Processing Integrity, Confidentiality, Privacy
- ~60-90 controls mapped

### ISO 27001
- Annex A controls
- ~93 controls mapped

### HIPAA (stretch goal)
- Administrative, Physical, Technical safeguards
- ~50 controls mapped

---

## Acceptance Criteria

1. ✅ Can create organization
2. ✅ Can add/edit/delete risks with scoring
3. ✅ Can view SOC 2, ISO 27001, and HIPAA control frameworks
4. ✅ Can update control compliance status with evidence
5. ✅ Dashboard shows compliance % and risk heat map
6. ✅ Can create and acknowledge policies
7. ✅ Can create and track findings through lifecycle
8. ✅ Docker Compose runs full stack locally
9. ✅ Clean, modern UI (shadcn/ui)
10. ✅ Export to CSV (risks, findings, compliance)
11. ✅ Activity feed showing recent changes
12. ✅ Search and filter on all list pages
13. ✅ Sample data with realistic risks, findings, and policies

---

## Future (Post-MVP)

### V2: AI-Powered Features

1. **Policy Assistant**
   - Chat with AI to draft policies
   - Context-aware: knows SOC 2, ISO 27001, HIPAA
   - LLM router support (bring your own key)

2. **Gap Analysis**
   - Upload existing policy docs
   - AI parses and maps to framework controls
   - "You're missing X controls, here's what to add"

3. **Control Recommendations**
   - AI suggests evidence/controls needed per framework

### Post-V2

- User auth + roles
- Slack/email notifications
- Third-party risk module
- Audit workflow
- Export to PDF/Excel
