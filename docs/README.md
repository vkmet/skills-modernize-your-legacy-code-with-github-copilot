# COBOL Student Account System Documentation

This document explains the COBOL programs in [src/cobol](../src/cobol), their responsibilities, and the core business rules for student account handling.

## System Overview

The application is a menu-driven account management system with three COBOL programs:

1. `MainProgram` handles user interaction.
2. `Operations` applies account operations.
3. `DataProgram` stores and returns the current balance.

Together, they implement a simple student account balance workflow: view balance, add funds, and debit funds.

## COBOL Files and Purpose

### [src/cobol/main.cob](../src/cobol/main.cob)

Purpose:
- Entry point and user interface loop.
- Displays the menu and captures user choice.
- Routes user actions to the operations layer.

Key behavior:
- Loops until user selects Exit.
- Calls `Operations` with one of these 6-character operation codes:
  - `TOTAL ` (view balance)
  - `CREDIT` (add funds)
  - `DEBIT ` (subtract funds)

### [src/cobol/operations.cob](../src/cobol/operations.cob)

Purpose:
- Business operation layer for balance inquiry, credit, and debit.
- Coordinates reads/writes with `DataProgram`.

Key behavior:
- Receives operation code through LINKAGE (`PASSED-OPERATION`).
- For `TOTAL `:
  - Calls `DataProgram` with `READ` and displays current balance.
- For `CREDIT`:
  - Accepts amount, reads current balance, adds amount, writes updated balance.
- For `DEBIT `:
  - Accepts amount, reads current balance, checks sufficient funds, subtracts and writes if allowed.

### [src/cobol/data.cob](../src/cobol/data.cob)

Purpose:
- Data access/storage layer for account balance.
- Provides read/write operations to other programs.

Key behavior:
- Maintains `STORAGE-BALANCE` in working storage.
- Supports two operation codes:
  - `READ`: returns stored balance via LINKAGE field `BALANCE`.
  - `WRITE`: updates stored balance from LINKAGE field `BALANCE`.

## Key Functions and Program Contracts

### Operation Codes

The programs depend on fixed-width operation codes (`PIC X(6)` in most cases):
- UI to `Operations`: `TOTAL `, `CREDIT`, `DEBIT `
- `Operations` to `DataProgram`: `READ`, `WRITE`

Note:
- Codes are space-sensitive because of fixed-length COBOL fields.

### Balance Data Type

Balance and transaction amounts use `PIC 9(6)V99`.
- Up to 6 whole digits and 2 decimal digits.
- Initial default balance is `1000.00`.

## Student Account Business Rules

The current implementation enforces these rules:

1. Single shared account balance
- The system tracks one in-memory balance value.
- There is no student ID or multi-account separation.

2. Initial balance
- Account starts at `1000.00`.

3. Credit behavior
- Any accepted credit amount is added to the current balance.

4. Debit behavior
- Debits are only allowed when `current balance >= debit amount`.
- If funds are insufficient, balance is unchanged and an error message is shown.

5. Persistence scope
- Balance is stored in program working storage, not in a database/file.
- Data is retained only for the active runtime session.

6. Input validation limits
- Menu input validates allowed choices (1-4).
- Amount fields rely on numeric COBOL `ACCEPT` behavior and do not include extra domain validation (for example, no explicit minimum/maximum or sign checks).

## Call Flow

1. User selects an action in `MainProgram`.
2. `MainProgram` calls `Operations` with operation code.
3. `Operations` calls `DataProgram` to read/write balance as needed.
4. Result is displayed to the user.

## Known Constraints (Current State)

- No per-student ledger; only one account balance exists.
- No persistent storage across runs.
- No audit trail of transactions.
- No explicit business rule for negative or zero transaction amounts beyond field typing.

## Sequence Diagram (Data Flow)

```mermaid
sequenceDiagram
  actor User
  participant Main as MainProgram (main.cob)
  participant Ops as Operations (operations.cob)
  participant Data as DataProgram (data.cob)

  User->>Main: Select menu option (1-4)

  alt View Balance (1 -> TOTAL)
    Main->>Ops: CALL Operations USING 'TOTAL '
    Ops->>Data: CALL DataProgram USING 'READ', FINAL-BALANCE
    Data-->>Ops: BALANCE = STORAGE-BALANCE
    Ops-->>Main: Display current balance
    Main-->>User: Current balance shown
  else Credit Account (2 -> CREDIT)
    Main->>Ops: CALL Operations USING 'CREDIT'
    Ops-->>User: Prompt for credit amount
    User->>Ops: Enter AMOUNT
    Ops->>Data: CALL DataProgram USING 'READ', FINAL-BALANCE
    Data-->>Ops: BALANCE = STORAGE-BALANCE
    Ops->>Ops: ADD AMOUNT TO FINAL-BALANCE
    Ops->>Data: CALL DataProgram USING 'WRITE', FINAL-BALANCE
    Data->>Data: STORAGE-BALANCE := FINAL-BALANCE
    Data-->>Ops: Write complete
    Ops-->>Main: Display new balance
    Main-->>User: Credit confirmation shown
  else Debit Account (3 -> DEBIT)
    Main->>Ops: CALL Operations USING 'DEBIT '
    Ops-->>User: Prompt for debit amount
    User->>Ops: Enter AMOUNT
    Ops->>Data: CALL DataProgram USING 'READ', FINAL-BALANCE
    Data-->>Ops: BALANCE = STORAGE-BALANCE

    alt Sufficient Funds (FINAL-BALANCE >= AMOUNT)
      Ops->>Ops: SUBTRACT AMOUNT FROM FINAL-BALANCE
      Ops->>Data: CALL DataProgram USING 'WRITE', FINAL-BALANCE
      Data->>Data: STORAGE-BALANCE := FINAL-BALANCE
      Data-->>Ops: Write complete
      Ops-->>Main: Display new balance
      Main-->>User: Debit confirmation shown
    else Insufficient Funds
      Ops-->>Main: Display insufficient funds message
      Main-->>User: Debit rejected
    end
  else Exit (4)
    Main-->>User: End session and exit
  end
```
