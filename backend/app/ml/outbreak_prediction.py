from app.ml.anomaly_detection import cusum, moving_average, standard_deviation
from app.models.entities import AlertLevel


def outbreak_score(case_series: list[float]) -> dict[str, float | str]:
    avg = moving_average(case_series)
    std = standard_deviation(case_series)
    cusum_score = cusum(case_series)
    current = case_series[-1] if case_series else 0.0
    normalized = current + avg + (cusum_score * 1.4) + (std * 0.8)

    if normalized >= 35:
        label = AlertLevel.red.value
    elif normalized >= 18:
        label = AlertLevel.amber.value
    else:
        label = AlertLevel.green.value

    return {
        "moving_average": round(avg, 2),
        "standard_deviation": round(std, 2),
        "cusum_score": round(cusum_score, 2),
        "outbreak_score": round(normalized, 2),
        "risk_label": label,
    }
