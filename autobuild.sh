inotifywait --quiet --recursive --monitor --exclude '(bundle.js|bundle.js.map)' --event modify src/ \
| while read -r directory events filename; do
    echo "File changed: $filename"
    webpack
    ./gradlew build
    if [[ $? = "0" ]]; then
        notify-send "Done" "Compilation completed successfully"
    else
        notify-send "Done" "Compilation  failed"
    fi
done
