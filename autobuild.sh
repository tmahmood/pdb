inotifywait --quiet --recursive --monitor --exclude '(bundle.js|bundle.js.map)' --event modify src/ \
| while read -r directory events filename; do
    echo "File changed: $filename"
    webpack
    ./gradlew build
done
