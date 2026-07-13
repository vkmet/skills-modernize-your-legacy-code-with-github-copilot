const { createAccountingApp } = require('../index');

async function runSession(inputs, options = {}) {
  const outputs = [];
  const prompts = [];
  let index = 0;

  const app = createAccountingApp({
    initialBalance: options.initialBalance,
    write: (line) => outputs.push(line),
    prompt: async (question) => {
      prompts.push(question);
      if (index >= inputs.length) {
        throw new Error(`Missing test input for prompt: ${question}`);
      }
      const value = inputs[index];
      index += 1;
      return String(value);
    },
  });

  await app.run();

  return { outputs, prompts, app };
}

describe('COBOL parity test plan coverage', () => {
  test('TC-001: app start displays full menu', async () => {
    const { outputs } = await runSession([4]);

    expect(outputs).toContain('Account Management System');
    expect(outputs).toContain('1. View Balance');
    expect(outputs).toContain('2. Credit Account');
    expect(outputs).toContain('3. Debit Account');
    expect(outputs).toContain('4. Exit');
  });

  test('TC-002: exit flow ends session cleanly', async () => {
    const { outputs } = await runSession([4]);

    expect(outputs[outputs.length - 1]).toBe('Exiting the program. Goodbye!');
  });

  test('TC-003: initial balance inquiry returns default value', async () => {
    const { outputs } = await runSession([1, 4]);

    expect(outputs).toContain('Current balance: 1000.00');
  });

  test('TC-004: credit operation increases balance', async () => {
    const { outputs } = await runSession([2, 250, 4]);

    expect(outputs).toContain('Amount credited. New balance: 1250.00');
  });

  test('TC-005: balance reflects prior credit in same session', async () => {
    const { outputs } = await runSession([2, 250, 1, 4]);

    expect(outputs).toContain('Amount credited. New balance: 1250.00');
    expect(outputs).toContain('Current balance: 1250.00');
  });

  test('TC-006: debit with sufficient funds reduces balance', async () => {
    const { outputs } = await runSession([2, 250, 3, 200, 1, 4]);

    expect(outputs).toContain('Amount debited. New balance: 1050.00');
    expect(outputs).toContain('Current balance: 1050.00');
  });

  test('TC-007: debit with insufficient funds is rejected and balance stays same', async () => {
    const { outputs } = await runSession([3, 1200, 1, 4]);

    expect(outputs).toContain('Insufficient funds for this debit.');
    expect(outputs).toContain('Current balance: 1000.00');
  });

  test('TC-008: debit exact remaining balance to zero', async () => {
    const { outputs } = await runSession([3, 1000, 1, 4]);

    expect(outputs).toContain('Amount debited. New balance: 0.00');
    expect(outputs).toContain('Current balance: 0.00');
  });

  test('TC-009: invalid menu choice shows validation and returns to loop', async () => {
    const { outputs, prompts } = await runSession([9, 4]);

    expect(outputs).toContain('Invalid choice, please select 1-4.');
    expect(prompts.filter((p) => p === 'Enter your choice (1-4): ').length).toBe(2);
  });

  test('TC-010: sequential operations maintain cumulative balance', async () => {
    const { outputs } = await runSession([2, 100, 2, 50, 3, 25, 1, 4]);

    expect(outputs).toContain('Current balance: 1125.00');
  });

  test('TC-011: new session resets to initial balance', async () => {
    const first = await runSession([2, 300, 1, 4]);
    const second = await runSession([1, 4]);

    expect(first.outputs).toContain('Current balance: 1300.00');
    expect(second.outputs).toContain('Current balance: 1000.00');
  });

  test('TC-012: credit amount zero leaves balance unchanged', async () => {
    const { outputs } = await runSession([2, 0, 1, 4]);

    expect(outputs).toContain('Amount credited. New balance: 1000.00');
    expect(outputs).toContain('Current balance: 1000.00');
  });

  test('TC-013: debit amount zero leaves balance unchanged', async () => {
    const { outputs } = await runSession([3, 0, 1, 4]);

    expect(outputs).toContain('Amount debited. New balance: 1000.00');
    expect(outputs).toContain('Current balance: 1000.00');
  });

  test('TC-014: non-numeric menu input does not crash session', async () => {
    const { outputs } = await runSession(['A', 4]);

    expect(outputs).toContain('Invalid choice, please select 1-4.');
    expect(outputs[outputs.length - 1]).toBe('Exiting the program. Goodbye!');
  });

  test('TC-015: non-numeric credit/debit amount input is rejected', async () => {
    const { outputs } = await runSession([2, 'ABC', 3, 'XYZ', 1, 4]);

    expect(outputs.filter((line) => line === 'Invalid amount. Please enter a numeric value.').length).toBe(2);
    expect(outputs).toContain('Current balance: 1000.00');
  });

  test('TC-016: high credit amount behavior is deterministic and documented', async () => {
    const { outputs } = await runSession([2, 999999.99, 1, 4]);

    expect(outputs).toContain('Amount credited. New balance: 1000999.99');
    expect(outputs).toContain('Current balance: 1000999.99');
  });
});
