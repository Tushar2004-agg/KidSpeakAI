def calculate_speech_quality(
    word_count,
    character_count
):
    score = 50

    if word_count > 30:
        score += 20

    if character_count > 150:
        score += 20

    if word_count > 60:
        score += 10

    if score >= 80:
        quality = "Good"
    elif score >= 60:
        quality = "Average"
    else:
        quality = "Poor"

    return {
        "quality": quality,
        "score": score
    }