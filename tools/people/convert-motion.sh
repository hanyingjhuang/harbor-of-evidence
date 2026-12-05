#!/bin/zsh
# Build models/motion/m.json and f.json from Microsoft Rocketbox motion clips (MIT).
# Fetches each clip and one reference avatar per set from GitHub, bakes them with bake-clips.py in Blender,
# and drops the raw files. Clip names in the game: idle, look, walk_slow, walk, walk_fast, jog, run, sprint, sit,
# talk, listen, crouch, work.
#   tools/people/convert-motion.sh
# Needs Blender (set BLENDER if it is not in /Applications) and curl.
HERE=${0:A:h}; ROOT=${HERE:h:h}; OUT=$ROOT/models/motion
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
RAW=https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets
WORK=$(mktemp -d); trap '/bin/rm -rf "$WORK"' EXIT
mkdir -p $OUT
typeset -A SRC
SRC=(idle static/idle_neutral_01 look static/idle_look_around_01 walk_slow xy/walk_slow_01 walk xy/walk_neutral_01
     walk_fast xy/walk_fast_01 jog xy/run_slow_01 run xy/run_neutral_01 sprint xy/run_fast_01
     sit static/sit_chair_idle_neutral_01 talk static/gestic_talk_neutral_01 listen static/gestic_listen_neutral_01
     crouch static/crouch_idle work static/work_mid)
for g ref in m Male_Adult_01 f Female_Adult_01; do
  curl -sSfL --retry 4 -o $WORK/$ref.fbx "$RAW/Avatars/Adults/$ref/Export/$ref.fbx" || { echo "fetch failed $ref"; exit 2; }
  args=()
  for name in ${(k)SRC}; do
    src=${SRC[$name]}; dir=all_animations_max_motextr_${src%%/*}; file=${g}_${src#*/}
    curl -sSfL --retry 4 -o $WORK/$file.fbx "$RAW/Animations/$dir/$file.max.fbx" || { echo "fetch failed $file"; exit 2; }
    args+=("$name=$WORK/$file.fbx")
  done
  $B -b -P $HERE/bake-clips.py -- $WORK/$ref.fbx $OUT/$g.json.tmp $args 2>&1 | grep -E "^CLIP|^BAKED|rror|Traceback" | cut -c1-160
  [ -s $OUT/$g.json.tmp ] || { echo "bake failed $g"; exit 2; }
  mv $OUT/$g.json.tmp $OUT/$g.json
  /bin/rm -f $WORK/*.fbx
done
cp $ROOT/models/people/LICENSE $OUT/LICENSE
echo "ALL DONE $(du -sk $OUT | cut -f1) KB"
