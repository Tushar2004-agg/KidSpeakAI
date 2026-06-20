import wave


def get_audio_duration(file_path):
    try:
        with wave.open(file_path, "rb") as audio:
            frames = audio.getnframes()
            rate = audio.getframerate()

            duration = frames / float(rate)

        return round(duration, 2)

    except:
        return 0