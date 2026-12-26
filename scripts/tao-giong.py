"""Đọc danh sách câu (JSON) và sinh WAV bằng VieNeu-TTS.

python tao-giong.py viec.json                       dùng gói vieneu đã cài trong .venv
python tao-giong.py viec.json <VieNeu-TTS> <cache>  dùng bản có sẵn trên máy, không cần mạng
"""
import json
import os
import sys

job, *rieng = sys.argv[1:]
if rieng:
    os.environ.setdefault("HF_HOME", rieng[1])
    os.environ["HF_HUB_OFFLINE"] = "1"
    sys.path.insert(0, os.path.join(rieng[0], "src"))
for s in (sys.stdout, sys.stderr):
    s.reconfigure(encoding="utf-8")

from vieneu import Vieneu  # noqa: E402

tts = Vieneu(mode="v3turbo")
with open(job, encoding="utf-8") as f:
    viec = json.load(f)
for x in viec:
    tam = x["out"] + ".tmp.wav"
    tts.save(tts.infer(text=x["text"], voice=x["voice"], temperature=x.get("temp", 0.7)), tam)
    os.replace(tam, x["out"])
    print("  ✓", x["text"][:70], flush=True)
