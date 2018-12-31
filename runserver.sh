#!/usr/bin/env bash

VERSION=$1
echo "running: ${VERSION} ..."
tmux -vv start-server
tmux killw -t "PDB"
sleep 8
tmux -vv new-session -d -n "PDB" "java -jar run/pdb-${VERSION}.jar -XX:MaxHeapFreeRatio=50 -XX:+AggressiveOpts; sleep 10"
