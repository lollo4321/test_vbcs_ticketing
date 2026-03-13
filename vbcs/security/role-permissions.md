# VBCS Role-Based Permissions

## 1. Role Definitions

| Role         | IDCS/OCI IAM Group   | Assigned to                              |
|--------------|---------------------|------------------------------------------|
| UAT_Tester   | UAT_TESTER_GROUP    | UAT testers, end users                   |
| UAT_Triage   | UAT_TRIAGE_GROUP    | Triage coordinators, test managers       |
| UAT_Lead     | UAT_LEAD_GROUP      | Technical leads, developers              |
| UAT_Admin    | UAT_ADMIN_GROUP     | System administrators, PMO               |

Roles are hierarchical: Admin > Triage ≈ Lead > Tester.

---

## 2. Role-to-Action Matrix

| Action                        | UAT_Tester | UAT_Triage | UAT_Lead | UAT_Admin |
|-------------------------------|:----------:|:----------:|:--------:|:---------:|
| View issue list               | ✓          | ✓          | ✓        | ✓         |
| Create issue (NEW/DRAFT)      | ✓          | ✓          | ✓        | ✓         |
| Edit own issue (DRAFT/NEW)    | ✓          | ✓          | ✓        | ✓         |
| Edit any issue                | —          | ✓          | ✓        | ✓         |
| Duplicate issue               | ✓          | ✓          | ✓        | ✓         |
| Add comment (PUBLIC)          | ✓          | ✓          | ✓        | ✓         |
| Add comment (INTERNAL)        | —          | ✓          | ✓        | ✓         |
| Upload attachment             | ✓          | ✓          | ✓        | ✓         |
| Download attachment           | ✓          | ✓          | ✓        | ✓         |
| Transition: TO_TRIAGE         | —          | ✓          | —        | ✓         |
| Transition: TO_IN_PROGRESS    | —          | ✓          | ✓        | ✓         |
| Transition: PROPOSE_SOLUTION  | —          | —          | ✓        | ✓         |
| Transition: SEND_TO_RETEST    | —          | ✓          | —        | ✓         |
| Transition: CONFIRM_RESOLUTION| ✓          | ✓          | —        | ✓         |
| Transition: REOPEN_FAIL       | ✓          | ✓          | —        | ✓         |
| Transition: CLOSE             | —          | ✓          | —        | ✓         |
| Transition: WAITING_INFO      | —          | ✓          | ✓        | ✓         |
| Transition: NOT_REPRODUCIBLE  | —          | ✓          | ✓        | ✓         |
| Transition: DUPLICATE         | —          | ✓          | ✓        | ✓         |
| Transition: REJECT            | —          | ✓          | —        | ✓         |
| Export CSV                    | ✓          | ✓          | ✓        | ✓         |
| Manage LOV values             | —          | —          | —        | ✓         |
| View INTERNAL comments        | —          | ✓          | ✓        | ✓         |

---

## 3. Transition × Status Matrix

| Transition Action      | Allowed from Status      | Result Status     |
|------------------------|--------------------------|-------------------|
| TO_TRIAGE              | NEW, WAITING_INFO        | TRIAGE            |
| TO_IN_PROGRESS         | TRIAGE                   | IN_PROGRESS       |
| PROPOSE_SOLUTION       | IN_PROGRESS              | SOLUTION_PROPOSED |
| SEND_TO_RETEST         | SOLUTION_PROPOSED        | RETEST            |
| CONFIRM_RESOLUTION     | RETEST                   | RESOLVED          |
| REOPEN_FAIL            | RETEST                   | IN_PROGRESS       |
| CLOSE                  | RESOLVED                 | CLOSED            |
| WAITING_INFO           | NEW, TRIAGE, IN_PROGRESS, SOLUTION_PROPOSED, RETEST | WAITING_INFO |
| NOT_REPRODUCIBLE       | NEW, TRIAGE, IN_PROGRESS | NOT_REPRODUCIBLE  |
| DUPLICATE              | NEW, TRIAGE, IN_PROGRESS | DUPLICATE         |
| REJECT                 | NEW, TRIAGE              | REJECTED          |

---

## 4. VBCS Implementation of Role Checks

### 4.1 Application Startup

In `ac_app_initialize`, after resolving the user identity:

```javascript
// Pseudo-code in VBCS CallFunction action
function resolveCurrentUser(userProfile) {
  const roles = userProfile.roles || userProfile.groups || [];

  let primaryRole = 'UAT_Tester'; // default
  if (roles.includes('UAT_ADMIN_GROUP'))   primaryRole = 'UAT_Admin';
  else if (roles.includes('UAT_TRIAGE_GROUP')) primaryRole = 'UAT_Triage';
  else if (roles.includes('UAT_LEAD_GROUP'))   primaryRole = 'UAT_Lead';

  return {
    userName: userProfile.username || userProfile.sub,
    role:     primaryRole,
    roles:    roles
  };
}
```

### 4.2 Page-Level Visibility

In Issue Detail page, computed variables (bound to button `visible` property):

```javascript
// canSendToRetest — bound to btnSendToRetest visible
$application.variables.currentUserRole === 'UAT_Triage' ||
$application.variables.currentUserRole === 'UAT_Admin'
&&
$page.variables.issue.status === 'SOLUTION_PROPOSED'

// canConfirmResolution — bound to btnConfirmResolution visible
['UAT_Tester','UAT_Triage','UAT_Admin'].includes($application.variables.currentUserRole)
&&
$page.variables.issue.status === 'RETEST'

// canEditIssue — Edit button
( $page.variables.issue.createdBy === $application.variables.currentUserName
  && ['DRAFT','NEW'].includes($page.variables.issue.status) )
||
['UAT_Triage','UAT_Admin'].includes($application.variables.currentUserRole)
```

### 4.3 ORDS-Level Enforcement

Role enforcement at the API level is done via ORDS privilege + IDCS:

```sql
-- Create separate ORDS roles for fine-grained enforcement if needed
-- In the ORDS transition handler, validate caller role from JWT claim:
-- (In the PL/SQL handler body)
DECLARE
  l_roles VARCHAR2(1000) := OWA_UTIL.get_cgi_env('X-USER-ROLES');
BEGIN
  IF p_action = 'PROPOSE_SOLUTION' AND l_roles NOT LIKE '%UAT_Lead%' THEN
    :status := 403;
    :body   := '{"error":"Insufficient role for PROPOSE_SOLUTION"}';
    RETURN;
  END IF;
  ...
END;
```

In production, pass roles as a custom JWT claim (`groups`) and extract in the ORDS handler.

---

## 5. Page-Level Security (VBCS)

In VBCS, assign Role-Based Security per page using the **Security** tab:

| Page               | Required Roles                          |
|--------------------|-----------------------------------------|
| issue-list         | UAT_Tester, UAT_Triage, UAT_Lead, UAT_Admin |
| issue-create       | UAT_Tester, UAT_Triage, UAT_Lead, UAT_Admin |
| issue-detail       | UAT_Tester, UAT_Triage, UAT_Lead, UAT_Admin |

Unauthenticated users are redirected to the IDCS login page automatically by VBCS.
