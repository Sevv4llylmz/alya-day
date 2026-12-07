"""Pre-record every line with neural voices (edge-tts) into public/audio.  Usage: npm run voices

  en       en-GB-LibbyNeural   teacher, normal
  slow     en-GB-LibbyNeural   teacher, slow (dictation)
  alya     en-GB-MaisieNeural  child voice (About Me)
  alyaslow en-GB-MaisieNeural  child voice, slow
  tr       tr-TR-EmelNeural    Turkish
Clips that already exist are reused.
"""
import asyncio, hashlib, json, sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
VOICES = {
    "en": ("en-GB-LibbyNeural", "-10%"),
    "slow": ("en-GB-LibbyNeural", "-38%"),
    "alya": ("en-GB-MaisieNeural", "-8%"),
    "alyaslow": ("en-GB-MaisieNeural", "-35%"),
    "tr": ("tr-TR-EmelNeural", "-5%"),
}


async def gen(sem, voice, text, path):
    async with sem:
        name, rate = VOICES[voice]
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, name, rate=rate).save(str(path))
                return True
            except Exception as e:
                if attempt == 3:
                    print("FAILED", voice, text, e, file=sys.stderr)
                    return False
                await asyncio.sleep(1.5)


async def main():
    lines = json.loads((ROOT / "tools" / "voice-lines.json").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    manifest, jobs = {}, []
    sem = asyncio.Semaphore(6)
    for ln in lines:
        v, t = ln["voice"], ln["text"].strip()
        fn = f"{v}_{hashlib.sha1(f'{v}|{t}'.encode()).hexdigest()[:12]}.mp3"
        manifest[f"{v}|{t}"] = fn
        p = OUT / fn
        if not p.exists() or p.stat().st_size < 800:
            jobs.append(gen(sem, v, t, p))
    print(f"{len(lines)} lines, {len(jobs)} to record")
    res = await asyncio.gather(*jobs)
    manifest = {k: f for k, f in manifest.items() if (OUT / f).exists()}
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=0), encoding="utf-8")
    print("recorded", sum(1 for r in res if r), "failed", sum(1 for r in res if not r))


asyncio.run(main())
