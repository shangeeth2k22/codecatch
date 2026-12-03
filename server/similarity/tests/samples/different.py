import sys


def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    numbers = [int(x) for x in data[1:n + 1]]

    print(" -> ".join(str(x) for x in numbers) + " -> None")
    print(f"Count: {len(numbers)}")


if __name__ == "__main__":
    main()