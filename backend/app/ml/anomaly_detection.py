from math import sqrt


def moving_average(values: list[float]) -> float:
    return sum(values) / len(values) if values else 0.0


def standard_deviation(values: list[float]) -> float:
    if len(values) < 2:
        return 0.0
    mean = moving_average(values)
    variance = sum((value - mean) ** 2 for value in values) / (len(values) - 1)
    return sqrt(variance)


def cusum(values: list[float], drift: float = 0.3) -> float:
    if not values:
        return 0.0
    baseline = moving_average(values)
    running = 0.0
    peak = 0.0
    for value in values:
        running = max(0.0, running + value - baseline - drift)
        peak = max(peak, running)
    return peak
