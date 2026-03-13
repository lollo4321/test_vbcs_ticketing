# How to Use These HTML Files in VBCS

## What These Files Are

Each `.html` file is the complete component template for one page.
You paste it directly into the VBCS **Code** tab of the corresponding page.
After pasting, switch to **Design** — all components appear on the canvas.

The files do NOT replace the need to create Variables and Action Chains,
but they eliminate all the drag-and-drop layout work (~70% of the effort).

---

## Step-by-Step for Each Page

### 1. Create the page in VBCS

Web Apps → main → right-click → Add Page
Name it exactly:
- `issue-list`
- `issue-create`
- `issue-detail`

### 2. Create the required variables FIRST

Each HTML file has a comment block at the top listing all required variables.
Create them in the **Variables** tab before pasting the HTML.
If you paste first and variables don't exist, VBCS will show binding errors.

**How to create a variable:**
Variables tab (bottom panel) → + Variable → enter Name and Type → Create

Variable types used:
| Type in the file | Select in VBCS |
|------------------|----------------|
| String           | String         |
| Number           | Number         |
| Boolean          | Boolean        |
| Array            | Array          |
| Object           | Object         |

For variables marked as **Input Parameter** (issueId, duplicateFrom on issue-create
and issue-detail): after creating them, toggle ON the "Input Parameter" switch
in the variable Properties panel.

### 3. Paste the HTML

- Open the page
- Click the **Code** tab (top of the canvas area)
- Select all existing content (Ctrl+A)
- Delete it
- Paste the full contents of the corresponding .html file
- Click **Design** tab — the layout appears

### 4. Create application-level variables

Some variables are at the application level (shared across pages).
Go to: your app name → Variables tab

Create these once (not per page):

| Name             | Type   | Purpose                              |
|------------------|--------|--------------------------------------|
| lovDomainStream  | Array  | Domain/Stream LOV options            |
| lovEnvironment   | Array  | Environment LOV options              |
| lovSolutionType  | Array  | SaaS/PaaS options                    |
| lovStatus        | Array  | Status LOV options                   |
| lovSeverity      | Array  | Severity LOV options                 |
| lovRecordType    | Array  | Record type LOV options              |
| lovPriority      | Array  | Priority LOV options                 |
| lovFrequency     | Array  | Frequency LOV options                |
| lovComponent     | Array  | Component/Module LOV options         |
| lovClosureReason | Array  | Closure reason LOV options           |
| currentUserName  | String | Logged-in username                   |
| currentUserRole  | String | Role: UAT_Tester/Triage/Lead/Admin   |

### 5. Wire the action chain on app startup (load LOVs)

App → Events → vbEnter → New Action Chain → name it `initApp`

Inside the chain, for each LOV (repeat 10 times):
1. **Call REST Endpoint** → getLov → path param `type` = `STATUS`
2. **Assign Variables** → result.body.items → `$application.variables.lovStatus`

Repeat for each LOV type, changing the type value and target variable.

### 6. Create the Service Data Provider for the issue list

On the `issue-list` page:
- Click on the table component in Design view
- In Properties → Data → click **Add Data**
- Select service: `uatIssuesApi`, endpoint: `getIssues`
- This creates the SDP automatically
- Rename it to `issueListSDP` in the Variables tab

### 7. Create Action Chains

Each button's `on-oj-action` references a listener name (e.g. `navigateToCreate`,
`onFilterChange`, `submitIssue`). You must create these action chains.

**How to create an action chain from a button:**
- Click the button in Design view
- Events tab (right panel) → + New Event → ojAction
- Name the chain to match the listener name used in the HTML
- Add steps inside the chain editor

**Minimum action chains needed per page:**

ISSUE LIST:
| Listener name      | What it does                           |
|--------------------|----------------------------------------|
| navigateToCreate   | Navigate → issue-create page           |
| onFilterChange     | Refresh issueListSDP                   |
| onSearchChange     | Debounce 500ms → Refresh issueListSDP  |
| onTabChange        | Apply tab preset → Refresh SDP         |
| onTableSort        | Update sort variable → Refresh SDP     |
| onPageChange       | Update page variable → Refresh SDP     |
| navigateToDetail   | Navigate → issue-detail (pass issueId) |
| onRowMenuAction    | If value=open → navigateToDetail       |
| exportCsv          | Call getIssues (large page) → download |
| resetFilters       | Assign all filters to null → Refresh   |

ISSUE CREATE:
| Listener name          | What it does                               |
|------------------------|--------------------------------------------|
| navigateToList         | Navigate → issue-list                      |
| onSolutionTypeChange   | Re-evaluate conditional field visibility   |
| onDomainStreamChange   | Filter useCaseOptions by domain            |
| onSeverityChange       | Re-evaluate showAttachWarning              |
| onReproducibleChange   | Flip reproducibleYn Y/N                    |
| onFilesSelected        | Add files to pendingAttachments array      |
| removePendingAttachment| Remove item from pendingAttachments        |
| saveDraft              | Set status=DRAFT → call saveIssue chain    |
| submitIssue            | Validate → set status=NEW → call saveIssue |

ISSUE DETAIL:
| Listener name             | What it does                             |
|---------------------------|------------------------------------------|
| navigateToList            | Navigate → issue-list                    |
| navigateToEdit            | Navigate → issue-create (pass issueId)   |
| transitionDirect          | POST transition (no dialog needed)       |
| openProposeSolutionDlg    | Set dlgProposeSolOpen=true               |
| openSendToRetestDlg       | Load use case owner → set dlgRetestOpen  |
| openConfirmResolutionDlg  | Set dlgConfirmOpen=true                  |
| openReopenFailDlg         | Set dlgReopenOpen=true                   |
| openCloseDlg              | Set dlgCloseOpen=true                    |
| closeDlg                  | Set the matching dlg*Open=false          |
| confirmProposeSolution    | POST transition PROPOSE_SOLUTION         |
| confirmSendToRetest       | POST transition SEND_TO_RETEST           |
| confirmResolution         | POST transition CONFIRM_RESOLUTION       |
| confirmReopenFail         | POST transition REOPEN_FAIL              |
| confirmClose              | POST transition CLOSE                    |
| addComment                | POST /comments → refresh commentList     |
| uploadAttachment          | POST /attachments → refresh attachmentList|
| downloadAttachment        | GET /attachments/{id}/content → download |

---

## Common Issues After Pasting

**Problem:** Red squiggly lines or "variable not found" warnings
**Fix:** Create the missing variables listed in the HTML comment block at the top

**Problem:** Binding errors on `$application.variables.lovXxx`
**Fix:** Create those variables at the application level (not page level)

**Problem:** Table shows no data
**Fix:** Create the SDP (step 6 above) — the HTML references `$page.variables.issueListSDP`
but VBCS needs you to create it

**Problem:** Buttons do nothing
**Fix:** Create the action chains listed in step 7 — the HTML wires to listeners by name
but the chains themselves must be created in the Events system

**Problem:** Dialogs don't open
**Fix:** The dialogs are controlled by Boolean variables (dlgProposeSolOpen etc.)
Make sure those variables exist and the action chains toggle them to true/false

---

## Paste Order Recommendation

1. Paste `issue-list-page.html` first — it is the simplest and gives you quick feedback
2. Create its variables + service data provider + 3-4 basic action chains
3. Run (▶) and verify you see data in the table
4. Only then move to issue-create and issue-detail
