"""Calculate descriptive statistics for a sequence of numbers."""

import argparse
import math
import statistics


def describe(values):
    """Return count, mean, median, minimum, maximum and population deviation."""
    values = list(values)
    if not values:
        raise ValueError("at least one number is required")
    if not all(math.isfinite(value) for value in values):
        raise ValueError("all numbers must be finite")
    return {
        "count": len(values),
        "mean": statistics.mean(values),
        "median": statistics.median(values),
        "min": min(values),
        "max": max(values),
        "population_stddev": statistics.pstdev(values),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("numbers", nargs="+", type=float, help="numbers to summarize")
    args = parser.parse_args()
    try:
        result = describe(args.numbers)
    except ValueError as error:
        parser.error(str(error))
    for name, value in result.items():
        print(f"{name}: {value}")


if __name__ == "__main__":
    main()
