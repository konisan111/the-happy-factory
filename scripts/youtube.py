import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

API_URL = "https://www.googleapis.com/youtube/v3"
PAGE_SIZE = 50


class YouTube:
    def __init__(self, api_key):
        self.api_key = api_key

    def channel_totals(self, link):
        channel = self._find_channel(link)
        statistics = channel["statistics"]
        uploads = channel["contentDetails"]["relatedPlaylists"]["uploads"]
        likes, comments = self._count_reactions(uploads) if int(statistics["videoCount"]) else (0, 0)

        return {
            "comments": comments,
            "likes": likes,
            "videos": int(statistics["videoCount"]),
            "subscribers": int(statistics["subscriberCount"]),
            "views": int(statistics["viewCount"]),
        }

    def _get(self, path, **params):
        query = urllib.parse.urlencode({**params, "key": self.api_key})
        try:
            with urllib.request.urlopen(f"{API_URL}/{path}?{query}", timeout=30) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            sys.exit(f"YouTube API {path}: {error.code} {error.read().decode()[:300]}")

    def _find_channel(self, link):
        by_id = re.search(r"/channel/(UC[\w-]+)", link)
        lookup = {"id": by_id[1]} if by_id else {"forHandle": re.search(r"@[^/?#]+", link)[0]}
        items = self._get("channels", part="statistics,contentDetails", **lookup).get("items")

        if not items:
            sys.exit(f"Channel not found: {link}")
        return items[0]

    def _video_id_pages(self, playlist_id):
        token = ""
        while True:
            page = self._get(
                "playlistItems",
                part="contentDetails",
                maxResults=PAGE_SIZE,
                playlistId=playlist_id,
                pageToken=token,
            )
            yield [item["contentDetails"]["videoId"] for item in page["items"]]

            token = page.get("nextPageToken", "")
            if not token:
                return

    def _count_reactions(self, playlist_id):
        likes = comments = 0

        for video_ids in self._video_id_pages(playlist_id):
            if not video_ids:
                continue

            for video in self._get("videos", part="statistics", id=",".join(video_ids))["items"]:
                likes += int(video["statistics"].get("likeCount", 0))
                comments += int(video["statistics"].get("commentCount", 0))

        return likes, comments
