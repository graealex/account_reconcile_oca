# Port to Odoo 20.0

This repository holds `account_reconcile_oca` (bank reconciliation for Odoo Community,
by CreuBlanca, Dixmit and the OCA) ported from 19.0 to 20.0. The 20.0 branch of
OCA/account-reconcile does not contain the module yet.

## Where it comes from

- Source: [OCA/account-reconcile](https://github.com/OCA/account-reconcile), branch
  19.0, commit 3878aff, module version 19.0.1.2.3.
- The first commit of this repository is that state, unchanged. The second commit is the
  port, so the diff between the two shows every change.
- Dependency: `account_statement_base` 20.0.1.0.0 from the 20.0 branch of
  OCA/account-reconcile.

## What had to change

Python

- Access rights moved from `ir.model.access.csv` and an `ir.rule` record to
  `security/ir.access.csv`, the format Odoo 20 uses for both.
- `account.account.reconcile` is backed by an SQL query. Odoo 20 reads it from
  `_table_sql` (an `SQL` object) instead of `_table_query`.
- `Query` is imported from `odoo.models` and takes the model as first argument.
- `account.move.checked` no longer exists. "To Check" sets `review_state` to `todo`,
  "Set as Checked" sets it to `reviewed`. Lines in state `todo` or `anomaly` count as
  "to check", as on Odoo's own journal dashboard.
- `res.partner.bank.sanitized_acc_number` is now `sanitized_account_number`.
- The reconcile data always carries the ids of the stored journal items. The Odoo 20 web
  client sends only the changed fields with an onchange, so the server rebuilds the data
  on a virtual copy of the statement line. The ids of that copy ("NewId_81") ended up in
  the data, and clicking the bank line in the widget afterwards raised a database error.

Views

- `t-esc` is not accepted in view definitions any more, replaced by `t-out`.
- The button on the journal dashboard reads "<n> Items to reconcile" instead of
  "Reconcile <n> Items". The old wording was two separate terms around the number, which
  fixed the English word order for every language (German showed "Abstimmen 39
  Einträge"). Only the German translation of the new term is filled in.
- Font Awesome is gone in Odoo 20. The two icons of the module use the new icon set
  (`icon="format_list_bulleted"`, `data-icon="delete"`).

Web client (Odoo 20 runs on OWL 3)

- All components declare their props with `useProps` instead of a static `props`,
  templates address the component through `this`, state objects are created with
  `proxy`, references with `signal.ref`.
- The chatter component moved to `@mail/chatter/web_portal_project/chatter`.
- The widget `selection_badge_uncheck` is now the core widget `badges_many2one` with
  unselecting always allowed. The core widget it was derived from no longer exists.
- A view only receives the props it declares. The list of candidates gets the statement
  line it writes to through the environment (`reconcileParent`) instead of through the
  props `parentRecord` and `parentField`.
- The kanban card class hook is `getCardClasses` (was `getRecordClasses`).
- The first line is selected when the screen is mounted. Before, the selection waited
  for a model update that Odoo 20 does not always send after the first load, which could
  leave the right panel empty.

Tests

- Odoo 20 applies a currency rate from the day after its date. The rates in three tests
  are dated one day earlier.
- The browser tests are started through `HootCommon`, because `WebSuite` now runs once
  per module and cannot be subclassed for a single module.
- One browser test was added (unselecting a badge on a required field), one was adjusted
  to the selection on mount.
- One Python test was added that sends onchange requests the way the web client does
  (changed fields only).

## How it was tested

Against the Odoo 20.0 source of 14.12.2026 (commit 637b30ff, OWL 3.0.0-beta.2):

- Install on an empty database together with the module's test suite: 67 Python tests
  and 8 browser unit tests (51 assertions), all passing, no warnings from the module.
- By hand in Chrome on a database with the German chart of accounts (SKR03): open the
  screen from the journal dashboard, select lines, match a payment with an invoice (full
  and partial), apply and remove a reconcile model, manual operation tab, chatter tab,
  "To Check" and "Set as Checked", statement headers with the statement dialog, the
  "Create" dialog, the list of all transactions and the reconciliation of receivable
  accounts.

## Code checks

With the configuration of OCA's 20.0 branch: ruff (check and format) and prettier pass,
eslint reports no errors and one warning in a file the port did not touch. `pylint-odoo`
and OCA's module checks were not run.

## Not done

- Upgrading a database that already has the 19.0 module installed was not tested. There
  are no migration scripts.
- `README.rst` and `static/description/index.html` are generated files and still carry
  the 19.0 links.
- The companion modules `account_reconcile_analytic_tag` and `account_in_payment` were
  not ported.

## Relation to OCA

OCA pull request 1129 ("[MIG] account_reconcile_oca: Migration to version 20.0",
24.12.2026) ports the same module. It was not merged on 26.12.2026. Its diff was read
while this port was written. Its code was not run or tested here. Once OCA publishes the
module for 20.0, that version should replace this one.
