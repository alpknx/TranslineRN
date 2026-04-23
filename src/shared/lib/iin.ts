const WEIGHTS_PASS_1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const WEIGHTS_PASS_2 = [3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2];

function weightedSum(digits: number[], weights: number[]): number {
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    sum += digits[i] * weights[i];
  }
  return sum;
}

export function isValidIin(iin: string): boolean {
  if (!/^\d{12}$/.test(iin)) {
    return false;
  }
  const digits = iin.split('').map(Number);
  const control = digits[11];

  let remainder = weightedSum(digits, WEIGHTS_PASS_1) % 11;
  if (remainder === 10) {
    remainder = weightedSum(digits, WEIGHTS_PASS_2) % 11;
    if (remainder === 10) {
      return false;
    }
  }
  return remainder === control;
}
