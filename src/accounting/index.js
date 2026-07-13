const readline = require('node:readline/promises');
const { stdin: input, stdout: output } = require('node:process');

const INITIAL_BALANCE = 1000.0;

function normalizeOperation(code) {
  return String(code).padEnd(6, ' ').slice(0, 6);
}

function formatAmount(amount) {
  return Number(amount).toFixed(2);
}

function createAccountingApp(options = {}) {
  const prompt = options.prompt;
  const write = options.write || ((line) => output.write(`${line}\n`));
  const initialBalance = Number(options.initialBalance ?? INITIAL_BALANCE);
  let storageBalance = initialBalance;

  function dataProgram(operation, balance = null) {
    const operationType = String(operation).trim().toUpperCase();

    if (operationType === 'READ') {
      return storageBalance;
    }

    if (operationType === 'WRITE') {
      storageBalance = balance;
      return storageBalance;
    }

    return storageBalance;
  }

  async function operations(passedOperation) {
    const operationType = normalizeOperation(passedOperation);
    let amount;
    let finalBalance = initialBalance;

    if (operationType === 'TOTAL ') {
      finalBalance = dataProgram('READ', finalBalance);
      write(`Current balance: ${formatAmount(finalBalance)}`);
      return;
    }

    if (operationType === 'CREDIT') {
      const answer = await prompt('Enter credit amount: ');
      amount = Number.parseFloat(answer);

      if (Number.isNaN(amount)) {
        write('Invalid amount. Please enter a numeric value.');
        return;
      }

      finalBalance = dataProgram('READ', finalBalance);
      finalBalance += amount;
      dataProgram('WRITE', finalBalance);
      write(`Amount credited. New balance: ${formatAmount(finalBalance)}`);
      return;
    }

    if (operationType === 'DEBIT ') {
      const answer = await prompt('Enter debit amount: ');
      amount = Number.parseFloat(answer);

      if (Number.isNaN(amount)) {
        write('Invalid amount. Please enter a numeric value.');
        return;
      }

      finalBalance = dataProgram('READ', finalBalance);
      if (finalBalance >= amount) {
        finalBalance -= amount;
        dataProgram('WRITE', finalBalance);
        write(`Amount debited. New balance: ${formatAmount(finalBalance)}`);
      } else {
        write('Insufficient funds for this debit.');
      }
    }
  }

  function printMenu() {
    write('--------------------------------');
    write('Account Management System');
    write('1. View Balance');
    write('2. Credit Account');
    write('3. Debit Account');
    write('4. Exit');
    write('--------------------------------');
  }

  async function run() {
    if (typeof prompt !== 'function') {
      throw new Error('A prompt function is required to run the application.');
    }

    let continueFlag = 'YES';

    while (continueFlag !== 'NO') {
      printMenu();
      const choiceText = await prompt('Enter your choice (1-4): ');
      const userChoice = Number.parseInt(choiceText, 10);

      switch (userChoice) {
        case 1:
          await operations('TOTAL ');
          break;
        case 2:
          await operations('CREDIT');
          break;
        case 3:
          await operations('DEBIT ');
          break;
        case 4:
          continueFlag = 'NO';
          break;
        default:
          write('Invalid choice, please select 1-4.');
      }
    }

    write('Exiting the program. Goodbye!');
  }

  return {
    dataProgram,
    operations,
    printMenu,
    run,
    getBalance: () => storageBalance,
  };
}

async function main() {
  const rl = readline.createInterface({ input, output });
  const app = createAccountingApp({
    prompt: (question) => rl.question(question),
    write: (line) => output.write(`${line}\n`),
  });

  try {
    await app.run();
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Unexpected application error:', error);
    process.exitCode = 1;
  });
}

module.exports = {
  INITIAL_BALANCE,
  createAccountingApp,
  formatAmount,
  normalizeOperation,
};
