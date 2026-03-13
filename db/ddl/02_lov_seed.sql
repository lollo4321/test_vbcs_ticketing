-- ============================================================
-- UAT Issue Tracking — LOV Seed Data
-- Run after 01_tables.sql
-- ============================================================

-- DOMAIN_STREAM
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('DOMAIN_STREAM', 'CONTABILITA', 'Contabilità', 10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('DOMAIN_STREAM', 'PROCUREMENT', 'Procurement', 20, 'Y');

-- ENVIRONMENT
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('ENVIRONMENT', 'SVI',  'SVI',  10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('ENVIRONMENT', 'CALL', 'CALL', 20, 'Y');

-- SOLUTION_TYPE  (informational LOV, also enforced by check constraint)
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('SOLUTION_TYPE', 'SAAS', 'SaaS (Oracle Fusion)', 10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('SOLUTION_TYPE', 'PAAS', 'PaaS (Custom App)',    20, 'Y');

-- STATUS
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'DRAFT',              'Bozza',              10,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'NEW',                'Nuovo',              20,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'TRIAGE',             'In triage',          30,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'IN_PROGRESS',        'In lavorazione',     40,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'SOLUTION_PROPOSED',  'Soluzione proposta', 50,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'RETEST',             'In re-test',         60,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'RESOLVED',           'Risolto',            70,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'CLOSED',             'Chiuso',             80,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'WAITING_INFO',       'In attesa info',     90,  'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'NOT_REPRODUCIBLE',   'Non riproducibile',  100, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'DUPLICATE',          'Duplicato',          110, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('STATUS', 'REJECTED',           'Scartato',           120, 'Y');

-- RECORD_TYPE
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('RECORD_TYPE', 'BUG',         'Bug',         10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('RECORD_TYPE', 'INCIDENT',    'Incident',    20, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('RECORD_TYPE', 'IMPROVEMENT', 'Miglioria',   30, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('RECORD_TYPE', 'QUESTION',    'Chiarimento', 40, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('RECORD_TYPE', 'DATA',        'Dato',        50, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('RECORD_TYPE', 'ACCESS',      'Accesso',     60, 'Y');

-- SEVERITY
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('SEVERITY', 'BLOCKER', 'Blocker', 10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('SEVERITY', 'HIGH',    'High',    20, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('SEVERITY', 'MEDIUM',  'Medium',  30, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('SEVERITY', 'LOW',     'Low',     40, 'Y');

-- PRIORITY
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('PRIORITY', 'P1', 'P1', 10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('PRIORITY', 'P2', 'P2', 20, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('PRIORITY', 'P3', 'P3', 30, 'Y');

-- FREQUENCY
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('FREQUENCY', 'ALWAYS', 'Sempre',      10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('FREQUENCY', 'OFTEN',  'Spesso',      20, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('FREQUENCY', 'RARELY', 'Raramente',   30, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('FREQUENCY', 'ONCE',   'Prima volta', 40, 'Y');

-- COMPONENT
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('COMPONENT', 'UI',          'UI',          10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('COMPONENT', 'INTEGRATION', 'Integration', 20, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('COMPONENT', 'DATA',        'Data',        30, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('COMPONENT', 'SECURITY',    'Security',    40, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('COMPONENT', 'WORKFLOW',    'Workflow',    50, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('COMPONENT', 'REPORTING',   'Reporting',   60, 'Y');

-- CLOSURE_REASON
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('CLOSURE_REASON', 'FIX_VERIFIED',        'Fix verificato',       10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('CLOSURE_REASON', 'WORKAROUND_ACCEPTED', 'Workaround accettato', 20, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('CLOSURE_REASON', 'DUPLICATE',           'Duplicato',            30, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('CLOSURE_REASON', 'NOT_REPRODUCIBLE',    'Non riproducibile',    40, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('CLOSURE_REASON', 'OUT_OF_SCOPE',         'Fuori ambito UAT',    50, 'Y');

-- RETEST_OUTCOME (informational)
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('RETEST_OUTCOME', 'PASS', 'Superato', 10, 'Y');
INSERT INTO uat_lov (lov_type, lov_code, lov_label, sort_order, enabled_yn)
VALUES ('RETEST_OUTCOME', 'FAIL', 'Fallito',  20, 'Y');

COMMIT;
