export function isValidTurkishNationalId(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!/^[1-9]\d{10}$/.test(digits)) return false;
  const digit = (index: number) => Number(digits[index]);
  const tenth = ((digit(0) + digit(2) + digit(4) + digit(6) + digit(8)) * 7 - (digit(1) + digit(3) + digit(5) + digit(7))) % 10;
  return tenth === digit(9) && [...digits.slice(0, 10)].reduce((sum, value) => sum + Number(value), 0) % 10 === digit(10);
}
