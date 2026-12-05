#!/bin/zsh
# Build models/people from the Microsoft Rocketbox avatars (MIT) that models/people/cast.json names.
# One person at a time: fetch the FBX and its color textures from GitHub, fit it to the game's skeleton
# in Blender, pack it, and drop the raw files. A name ending in _gray is a gray-haired copy of that person.
# Resumable: a person already in models/people is skipped. Sorted order converts a plain person before
# its gray copy.
#   tools/people/convert-people.sh [most people this run]
# Needs Blender (set BLENDER if it is not in /Applications), gh, curl, and Python with Pillow and NumPy.
HERE=${0:A:h}; ROOT=${HERE:h:h}; OUT=$ROOT/models/people
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
REPO=microsoft/Microsoft-Rocketbox; RAW=https://raw.githubusercontent.com/$REPO/master/Assets/Avatars
WORK=$(mktemp -d); trap '/bin/rm -rf "$WORK"' EXIT
MAX=${1:-100}; done_now=0
for g in Adults Children Professions; do
  gh api "repos/$REPO/contents/Assets/Avatars/$g" --jq '.[].name' | sed "s|^|$g/|" >> $WORK/index.txt || exit 2
done
people=($(python3 -I -c "import json,sys;print(' '.join(sorted(set(json.load(open(sys.argv[1])).values()))))" $OUT/cast.json))
for id in $people; do
  base=${id%_gray}
  [ -f $OUT/$id/mesh.json ] && continue
  if [ ! -f $OUT/$base/mesh.json ]; then
    [ $done_now -ge $MAX ] && { echo "INCOMPLETE: stopped after $MAX this run; rerun to continue"; exit 3; }
    grp=$(grep "/$base\$" $WORK/index.txt | head -1); [ -z "$grp" ] && { echo "no such avatar $base"; exit 1; }
    R=$WORK/raw/$base; mkdir -p $R/Export $R/Textures
    curl -sSfL --retry 4 -o $R/Export/$base.fbx "$RAW/$grp/Export/$base.fbx" || { echo "fetch failed $base"; exit 2; }
    for t in $(gh api "repos/$REPO/contents/Assets/Avatars/$grp/Textures" --jq '.[].name' | grep -E "_color[^.]*\.tga$"); do
      curl -sSfL --retry 4 -o $R/Textures/$t "$RAW/$grp/Textures/$t" || { echo "fetch failed $base $t"; exit 2; }
    done
    $B -b -P $HERE/export-avatar.py -- $R/Export/$base.fbx $WORK/fit/$base 2.2 2>&1 | grep -E "AVATAR_OK|rror|Traceback" | cut -c1-150
    python3 -I $HERE/pack-avatar.py $WORK/fit/$base $OUT/$base.tmp >/dev/null || { echo "pack failed $base"; exit 2; }
    /bin/rm -rf $OUT/$base; mv $OUT/$base.tmp $OUT/$base
    /bin/rm -rf $R $WORK/fit/$base; done_now=$((done_now+1))
    echo "DONE $base $(du -sk $OUT/$base | cut -f1) KB"
  fi
  if [ $id != $base ]; then
    python3 -I $HERE/gray-variant.py $OUT/$base $OUT/$id.tmp 0.85 >/dev/null || { echo "gray failed $id"; exit 2; }
    /bin/rm -rf $OUT/$id; mv $OUT/$id.tmp $OUT/$id; echo "DONE $id"
    # A person used only gray-haired is not shipped plain.
    (( ${people[(Ie)$base]} )) || /bin/rm -rf $OUT/$base
  fi
done
echo "ALL DONE"
