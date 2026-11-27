export function calculateAge(
  birthDate: Date | string,
  referenceDate: Date = new Date()
): number {
  const birth = new Date(birthDate);
  const now = new Date(referenceDate);

  if (isNaN(birth.getTime()) || isNaN(now.getTime())) {
    return 0;
  }

  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }

  return age;
}

export function isAtLeast18(
  birthDate: Date | string,
  referenceDate: Date = new Date()
): boolean {
  return calculateAge(birthDate, referenceDate) >= 18;
}
