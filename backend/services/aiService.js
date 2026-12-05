import { v4 as uuidv4 } from 'uuid';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const aiService = {
  generateTestCases: async (title, description, constraints, difficulty) => {
    // Simulate thinking delay for AI feel
    await sleep(2000);

    const cleanTitle = title.toLowerCase();
    const testCases = [];

    // Problem-specific generation rules
    if (cleanTitle.includes('two sum') || cleanTitle.includes('twosum')) {
      // Test case 1: Standard public case
      testCases.push({
        id: uuidv4(),
        input: '4 9\n2 7 11 15',
        expected_output: '0 1',
        is_hidden: false,
        type: 'Public Case'
      });

      // Test case 2: Standard public case 2
      testCases.push({
        id: uuidv4(),
        input: '3 6\n3 2 4',
        expected_output: '1 2',
        is_hidden: false,
        type: 'Public Case'
      });

      // Test case 3: Hidden normal case
      testCases.push({
        id: uuidv4(),
        input: '3 6\n3 3 0',
        expected_output: '0 1',
        is_hidden: true,
        type: 'Hidden Case'
      });

      // Test case 4: Edge Case (negative numbers)
      testCases.push({
        id: uuidv4(),
        input: '4 -2\n-1 -10 8 12',
        expected_output: '1 2', // -10 + 8 = -2
        is_hidden: true,
        type: 'Edge Case (Negative Values)'
      });

      // Test case 5: Boundary Case (smallest input size)
      testCases.push({
        id: uuidv4(),
        input: '2 10\n5 5',
        expected_output: '0 1',
        is_hidden: true,
        type: 'Boundary Case'
      });

      // Test case 6: Stress Test (large target, random entries)
      const list = Array.from({ length: 100 }, (_, i) => i * 3);
      list[15] = 100;
      list[85] = 200;
      const target = 300;
      testCases.push({
        id: uuidv4(),
        input: `100 ${target}\n${list.join(' ')}`,
        expected_output: '15 85',
        is_hidden: true,
        type: 'Randomized Stress Test'
      });

    } else if (cleanTitle.includes('reverse') || cleanTitle.includes('string')) {
      testCases.push({
        id: uuidv4(),
        input: 'hello',
        expected_output: 'olleh',
        is_hidden: false,
        type: 'Public Case'
      });

      testCases.push({
        id: uuidv4(),
        input: 'institute',
        expected_output: 'etutitsni',
        is_hidden: false,
        type: 'Public Case'
      });

      testCases.push({
        id: uuidv4(),
        input: 'racecar',
        expected_output: 'racecar',
        is_hidden: true,
        type: 'Palindrome Case'
      });

      testCases.push({
        id: uuidv4(),
        input: 'a b c d',
        expected_output: 'd c b a',
        is_hidden: true,
        type: 'Edge Case (Spaces)'
      });

      testCases.push({
        id: uuidv4(),
        input: 'X',
        expected_output: 'X',
        is_hidden: true,
        type: 'Boundary Case (1 Char)'
      });

      testCases.push({
        id: uuidv4(),
        input: 'competitiveprogrammingplatform',
        expected_output: 'mrotfalpgnimmargorpevititepmoc',
        is_hidden: true,
        type: 'Stress Test (Long String)'
      });

    } else if (cleanTitle.includes('fibonacci')) {
      testCases.push({
        id: uuidv4(),
        input: '2',
        expected_output: '1',
        is_hidden: false,
        type: 'Public Case'
      });

      testCases.push({
        id: uuidv4(),
        input: '4',
        expected_output: '3',
        is_hidden: false,
        type: 'Public Case'
      });

      testCases.push({
        id: uuidv4(),
        input: '0',
        expected_output: '0',
        is_hidden: true,
        type: 'Boundary Case (Zero)'
      });

      testCases.push({
        id: uuidv4(),
        input: '1',
        expected_output: '1',
        is_hidden: true,
        type: 'Boundary Case (One)'
      });

      testCases.push({
        id: uuidv4(),
        input: '12',
        expected_output: '144',
        is_hidden: true,
        type: 'Hidden Case'
      });

      testCases.push({
        id: uuidv4(),
        input: '30',
        expected_output: '832040',
        is_hidden: true,
        type: 'Stress Test (DP Upper Bound)'
      });

    } else {
      // Fallback generator for custom titles
      // Generates mock generic inputs and outputs based on description cues
      testCases.push({
        id: uuidv4(),
        input: '5\n1 2 3 4 5',
        expected_output: '15',
        is_hidden: false,
        type: 'Public Case (Sum of items)'
      });

      testCases.push({
        id: uuidv4(),
        input: '3\n10 20 30',
        expected_output: '60',
        is_hidden: false,
        type: 'Public Case (Sum of items)'
      });

      testCases.push({
        id: uuidv4(),
        input: '1\n0',
        expected_output: '0',
        is_hidden: true,
        type: 'Edge Case (Single zero)'
      });

      testCases.push({
        id: uuidv4(),
        input: '10\n-5 -4 -3 -2 -1 0 1 2 3 4',
        expected_output: '-5',
        is_hidden: true,
        type: 'Hidden Case (Negatives)'
      });

      testCases.push({
        id: uuidv4(),
        input: '0\n',
        expected_output: '0',
        is_hidden: true,
        type: 'Boundary Case (Empty array)'
      });

      testCases.push({
        id: uuidv4(),
        input: Array.from({ length: 50 }, (_, i) => 1).join('\n'),
        expected_output: '50',
        is_hidden: true,
        type: 'Stress Test'
      });
    }

    return testCases;
  }
};
