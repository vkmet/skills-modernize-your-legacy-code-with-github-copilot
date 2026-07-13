# COBOL Student Account Test Plan

This test plan validates the current COBOL business logic before and during migration to Node.js. It is designed for business stakeholder walkthroughs and later automation as unit and integration tests.

## Scope

- Menu-driven account operations
- Balance inquiry, credit, and debit flows
- Funds validation and rejection behavior
- Session-level balance persistence rules
- Input and boundary behavior in the current implementation

## Test Plan Table

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
|---|---|---|---|---|---|---|---|
| TC-001 | Application starts and displays main menu | COBOL app compiled and executable available | 1. Start app.<br>2. Observe first screen. | Menu is displayed with options 1 View Balance, 2 Credit Account, 3 Debit Account, 4 Exit. | TBD | TBD | Baseline smoke test. |
| TC-002 | Exit flow ends the session cleanly | App is running at main menu | 1. Enter 4.<br>2. Press Enter. | App displays goodbye message and terminates. | TBD | TBD | Confirms loop termination condition. |
| TC-003 | Initial balance inquiry returns default value | Fresh app session started | 1. Enter 1 (View Balance).<br>2. Capture displayed balance. | Displayed balance is 1000.00. | TBD | TBD | Validates initial stored balance. |
| TC-004 | Credit operation increases balance | Fresh app session started (balance assumed 1000.00) | 1. Enter 2 (Credit Account).<br>2. Enter 250.00.<br>3. Record displayed new balance. | New balance is 1250.00 and confirmation message is shown. | TBD | TBD | Validates read + add + write flow. |
| TC-005 | Balance reflects prior credit in same session | TC-004 completed in same running session | 1. Enter 1 (View Balance). | Balance remains 1250.00. | TBD | TBD | Confirms in-session persistence. |
| TC-006 | Debit with sufficient funds reduces balance | Session balance known (example: 1250.00) | 1. Enter 3 (Debit Account).<br>2. Enter 200.00.<br>3. Record displayed new balance. | New balance is 1050.00 and confirmation message is shown. | TBD | TBD | Validates conditional subtract + write path. |
| TC-007 | Debit with insufficient funds is rejected | Session balance known (example: 1000.00) | 1. Enter 3 (Debit Account).<br>2. Enter 1200.00.<br>3. Enter 1 (View Balance). | Insufficient funds message is shown, and balance remains unchanged at 1000.00. | TBD | TBD | Validates insufficient funds branch and no write behavior. |
| TC-008 | Debit exact remaining balance to zero | Fresh session or known balance set to 1000.00 | 1. Enter 3 (Debit Account).<br>2. Enter 1000.00.<br>3. Enter 1 (View Balance). | Debit succeeds, new balance is 0.00. | TBD | TBD | Validates boundary check FINAL-BALANCE >= AMOUNT. |
| TC-009 | Invalid menu choice shows validation message | App is running at main menu | 1. Enter 9.<br>2. Observe output. | Message indicates invalid choice and app returns to menu loop. | TBD | TBD | Covers WHEN OTHER branch. |
| TC-010 | Multiple sequential operations maintain cumulative total | Fresh session started | 1. Enter 2 and credit 100.00.<br>2. Enter 2 and credit 50.00.<br>3. Enter 3 and debit 25.00.<br>4. Enter 1 (View Balance). | Final balance is 1125.00. | TBD | TBD | Verifies cumulative arithmetic across multiple writes. |
| TC-011 | Session restart resets balance to default | Previous session modified balance and exited | 1. Start app, credit 300.00, exit.<br>2. Restart app.<br>3. Enter 1 (View Balance). | Balance is reset to 1000.00 in new run. | TBD | TBD | Confirms storage is in-memory only, not persistent across process restarts. |
| TC-012 | Credit amount of zero does not change balance | Fresh or known session balance | 1. Enter 2 (Credit Account).<br>2. Enter 0.00.<br>3. Enter 1 (View Balance). | Operation completes and balance is unchanged. | TBD | TBD | Boundary behavior for zero-value credit. |
| TC-013 | Debit amount of zero does not change balance | Fresh or known session balance | 1. Enter 3 (Debit Account).<br>2. Enter 0.00.<br>3. Enter 1 (View Balance). | Operation completes and balance is unchanged. | TBD | TBD | Boundary behavior for zero-value debit. |
| TC-014 | Non-numeric menu input handling | App is running at main menu | 1. Enter a non-numeric value (example: A).<br>2. Observe behavior and app state. | App should not terminate unexpectedly; outcome documented for migration parity decisions. | TBD | TBD | Current runtime behavior may depend on COBOL implementation. |
| TC-015 | Non-numeric amount input handling for credit/debit | App is running and credit/debit option selected | 1. Enter 2 or 3.<br>2. Enter non-numeric amount (example: ABC).<br>3. Observe behavior and app state. | Behavior is documented and app stability verified for migration parity decisions. | TBD | TBD | Clarifies current data-entry tolerance and error behavior. |
| TC-016 | Maximum amount boundary within numeric field size | App is running with known balance | 1. Enter 2 and input high value near field limit (example: 999999.99).<br>2. Observe result and any formatting/overflow behavior. | Behavior is documented; if accepted, balance updates according to field limits. | TBD | TBD | Important for defining future Node.js validation constraints. |

## Notes for Stakeholder Validation

- Execute tests in order where pre-conditions depend on prior cases.
- Capture Actual Result exactly as displayed by the COBOL runtime.
- Use Comments to record stakeholder decisions that affect Node.js parity (for example, whether to preserve or improve current input handling).
