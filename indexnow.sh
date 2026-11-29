#!/bin/bash
# Tell Bing (and other IndexNow search engines) that the site changed.
# Run AFTER "npx wrangler deploy":   bash indexnow.sh
# It sends every URL in sitemap.xml. Not published (".sh" is in .assetsignore).
KEY="b3822e9c106021a703acc387f182306b"
URLS=$(grep -o '<loc>[^<]*</loc>' sitemap.xml | sed 's#</*loc>##g' | grep -v '\.\(mp4\|jpg\|webm\)$' | sed 's/.*/"&"/' | paste -sd, -)
curl -s -o /dev/null -w "IndexNow response: %{http_code} (200 or 202 = accepted)\n" \
  -X POST "https://api.indexnow.org/indexnow" -H "Content-Type: application/json; charset=utf-8" \
  -d "{\"host\":\"semantinote.com\",\"key\":\"$KEY\",\"keyLocation\":\"https://semantinote.com/$KEY.txt\",\"urlList\":[$URLS]}"
