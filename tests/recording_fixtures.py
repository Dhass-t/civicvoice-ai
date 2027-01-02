"""Offline synthetic speech only. Install espeakng-loader into test-results/voice/lib."""
import ctypes as c
import sys
import wave
from pathlib import Path

folder = Path("test-results/voice")
sys.path.insert(0, str(folder.resolve() / "lib"))
import espeakng_loader as loader

lib = loader.load_library()
rate = lib.espeak_Initialize(2, 0, loader.get_data_path().encode(), 0)
assert rate > 0
chunks = []


@c.CFUNCTYPE(c.c_int, c.c_void_p, c.c_int, c.c_void_p)
def receive(ptr, size, events):
    if ptr and size:
        chunks.append(c.string_at(ptr, size * 2))
    return 0


lib.espeak_SetSynthCallback(receive)


def speak(language, text):
    chunks.clear()
    assert lib.espeak_SetVoiceByName(language.encode()) == 0
    data = text.encode()
    assert lib.espeak_Synth(data, len(data)+1, 0, 1, 0, 1, None, None) == 0
    assert chunks
    return b"".join(chunks)


def write(name, data):
    with wave.open(str(folder / (name+".wav")), "wb") as f:
        f.setparams((1, 2, rate, 0, "NONE", ""))
        f.writeframes(data)
    print(name, len(data)/(rate*2), flush=True)


en = speak("en", "Please repair the broken street lights near the school.")
ta = speak("ta", "எங்கள் தெருவில் தெருவிளக்குகள் எரியவில்லை. சரி செய்யவும்.")
mixed = speak("ta", "எங்கள் தெருவில்") + speak("en", "street lights") + speak("ta", "வேலை செய்யவில்லை.")
for name, sample in [("english", en), ("tamil", ta), ("mixed", mixed)]:
    write(name, sample)
write("pauses", b"".join((sample + bytes(2*rate*gap)) for sample, gap in [(en, 5), (ta, 10), (mixed, 20)]) + en*3)

if "--step31" in sys.argv:
    import json
    example = json.loads(Path("tests/step31.json").read_text(encoding="utf-8"))["en"]
    write("step31", speak("en", example))
