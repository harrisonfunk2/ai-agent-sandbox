import math
import subprocess
import sys
import unittest
from pathlib import Path

from descriptive_statistics import describe


class DescribeTests(unittest.TestCase):
    def test_summary_of_even_sized_data(self):
        self.assertEqual(describe([1, 2, 3, 4]), {
            "count": 4, "mean": 2.5, "median": 2.5,
            "min": 1, "max": 4, "population_stddev": math.sqrt(1.25),
        })

    def test_single_value_and_generator(self):
        self.assertEqual(describe(iter([-3])), {
            "count": 1, "mean": -3, "median": -3,
            "min": -3, "max": -3, "population_stddev": 0,
        })

    def test_odd_median_and_repeated_values(self):
        result = describe([5, 1, 1])
        self.assertEqual(result["median"], 1)
        self.assertAlmostEqual(result["mean"], 7 / 3)
        self.assertAlmostEqual(result["population_stddev"], math.sqrt(32 / 9))

    def test_empty_and_nonfinite_values_are_rejected(self):
        for values in ([], [float("nan")], [float("inf")], [-float("inf")]):
            with self.subTest(values=values), self.assertRaises(ValueError):
                describe(values)

    def test_command_line(self):
        script = Path(__file__).with_name("descriptive_statistics.py")
        result = subprocess.run([sys.executable, str(script), "1", "2", "3"],
                                capture_output=True, text=True, check=True)
        self.assertIn("mean: 2.0\n", result.stdout)
        self.assertIn("population_stddev:", result.stdout)
        invalid = subprocess.run([sys.executable, str(script), "nan"],
                                 capture_output=True, text=True)
        self.assertNotEqual(invalid.returncode, 0)
        self.assertIn("all numbers must be finite", invalid.stderr)


if __name__ == "__main__":
    unittest.main()
