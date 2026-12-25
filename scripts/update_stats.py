import datetime
import json
import os
import sys
from pathlib import Path

from youtube import YouTube

ROOT = Path(__file__).resolve().parent.parent
CHANNELS_FILE = ROOT / "data" / "channels.json"
STATS_FILE = ROOT / "stats.json"


def main():
    api_key = os.environ.get("YOUTUBE_API_KEY", "")
    if not api_key:
        sys.exit("The YOUTUBE_API_KEY secret is missing.")

    youtube = YouTube(api_key)
    links = json.loads(CHANNELS_FILE.read_text(encoding="utf-8"))
    stats = {
        "updated": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "channels": {link: youtube.channel_totals(link) for link in links},
    }

    output = json.dumps(stats, indent=2)
    STATS_FILE.write_text(output, encoding="utf-8")
    print(output)


if __name__ == "__main__":
    main()
