#!/bin/zsh
set -eu
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export NEXT_TELEMETRY_DISABLED=1
cd "${0:A:h}"
if [[ ! -f scripts/dna.mjs ]]; then
  cd "$HOME/Documents/Codex/DesignDNA"
fi
url="http://127.0.0.1:4377"
ready() {
  curl -fsS --max-time 2 "$url/api" 2>/dev/null | grep -q '"fields"'
}
if ready; then
  open "$url"
  exit 0
fi
if [[ ! -f node_modules/next/dist/bin/next ]]; then
  pnpm install --frozen-lockfile
fi
node scripts/dna.mjs init
if [[ ! -s .next/BUILD_ID ]] || [[ -n "$(find app collector next.config.mjs -newer .next/BUILD_ID -print -quit)" ]]; then
  node node_modules/next/dist/bin/next build --webpack
fi
echo '正在打开 DesignDNA。使用期间请保留此窗口，按 Control+C 结束本次服务。'
(
 for i in {1..60}; do
   if ready; then open "$url"; exit 0; fi
   sleep .4
 done
) &
exec node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 4377
