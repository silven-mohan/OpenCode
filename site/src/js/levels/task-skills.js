import { challenges } from '../services/challenges.js';

// Estimates from the local What to test contracts, independent of availability.
const skills={
  1:['Armstrong.c','Digits and powers','Intermediate'],
  2:['Palindrome.c','Reversing digits','Beginner'],
  3:['StrPalindrome.c','Strings and letter case','Beginner'],
  4:['Date2Day.c','Date validation and leap years','Advanced'],
  5:['LuhnAlgorithm.c','Checksums and digit validation','Intermediate'],
  6:['TemperatureConverter.c','Menus and conversion formulas','Intermediate'],
  7:['AsciiValues.c','Loops and character codes','Beginner'],
  8:['PrimeNumberDetector.c','Loops and divisibility','Beginner'],
  9:['EvenNOddFinder.c','Remainders and conditions','Beginner'],
  11:['CombinationsCalculator.c','Combinations and edge cases','Intermediate'],
  12:['AsciiSort.py','Lists and sorting','Beginner'],
  13:['PrimeSeries.py','Nested loops and primality','Intermediate'],
  14:['CombinationsCalc.py','Combinations and edge cases','Intermediate'],
  15:['EvenOddChecker.py','Input validation and parity','Beginner'],
  16:['FactorsCalculator.py','Divisors and perfect squares','Intermediate']
};
export function taskSkills({number,file}){
  const entry=skills[number];
  if(!entry||file!==challenges[number]?.file||!file?.endsWith('/'+entry[0]))return 'Difficulty not rated';
  return entry[1]+' · Estimated '+entry[2];
}
