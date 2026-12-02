#!/bin/sh
# Usage: tools/fp-all.sh <page.html> <adapter.js> <out.json>
# Runs every fingerprint case in its own headless Chrome, all at the same time (FP_JOBS: how many at once, default all), with
# the JIT disabled (see ARCHITECTURE.md, "Verifying a refactor"), then merges the results in the order of the cases.
set -e
DIR=$(cd "$(dirname "$0")" && pwd)
export FP_JSFLAGS="${FP_JSFLAGS---jitless}"   # V8 JIT tiers make long runs depend on code layout; the interpreter is exact
PAGE="$1"; ADAPTER="$2"; OUT="$3"; PARTS=""
shift 3
# the last two cases of each set are the save's round trip (src/world/save.js): stopped in the middle of a day, the second
# also saves, makes another world and loads the save; their snapshots must be the same (both are in the baseline)
CASES="'{seed:1,test:false,days:[0,40,120]}' '{seed:42,test:false,days:[0,60]}' '{seed:1,test:true,days:[0,100,200]}' '{seed:777,test:true,days:[0,200]}' '{seed:777,test:true,days:[0,200],splitAt:100.6}' '{seed:777,test:true,days:[0,200],splitAt:100.6,reload:true}'"
[ -n "$FP_QUICK" ] && CASES="'{seed:1,test:false,days:[0,42]}' '{seed:1,test:true,days:[0,104]}' '{seed:1,test:false,days:[0,42],splitAt:30.4}' '{seed:1,test:false,days:[0,42],splitAt:30.4,reload:true}'"   # quick check while iterating (into the first winter; two years of the test map; the round trip)
[ "$FP_BIOME" = desert ] && CASES="'{seed:1,test:false,biome:\"desert\",days:[0,2]}'"
eval "set -- $CASES"
JOBS="${FP_JOBS:-$#}"; PIDS=""; FAILED=0; RUNNING=0
for C in "$@"; do
  N=$(echo "$C" | tr -dc 'a-z0-9'); P="$OUT.$N.part"
  ( START=$(date +%s); FP_CASES="[$C]" "$DIR/run-fp.sh" "$PAGE" "$ADAPTER" "$P" >/dev/null && echo "  $C: $(( $(date +%s) - START )) s" >&2 ) &
  PIDS="$PIDS $!"; PARTS="$PARTS $P"; RUNNING=$((RUNNING + 1))
  if [ "$RUNNING" -ge "$JOBS" ]; then for PID in $PIDS; do wait "$PID" || FAILED=1; done; PIDS=""; RUNNING=0; fi
done
for PID in $PIDS; do wait "$PID" || FAILED=1; done
[ "$FAILED" = 0 ] || { echo "a fingerprint case failed" >&2; exit 1; }

node -e 'const fs=require("fs");const [out,...p]=process.argv.slice(1);const all=p.flatMap(f=>JSON.parse(fs.readFileSync(f,"utf8")));fs.writeFileSync(out,JSON.stringify(all));p.forEach(f=>fs.unlinkSync(f));console.log(all.length+" snapshots")' "$OUT" $PARTS
