# Descriptive statistics

This script summarizes one or more finite numbers with their count, mean, median,
minimum, maximum, and population standard deviation (dividing by the count).
It uses only the Python standard library.

From the repository root, run:

```sh
python3 github-integration-test/descriptive_statistics.py 1 2 3 4
```

Run the tests with:

```sh
python3 -m unittest discover -s github-integration-test -v
```

The script rejects empty input, non-numeric values, and non-finite values such as
`nan` and `inf`.
