inotifywait --quiet --recursive --monitor --exclude bundle.js  --event modify --format "%w%f" src/ \
| while read change; do
    webpack
    ./gradlew build
    PGPASSWORD=postgres psql -hlocalhost -U postgres -w < populate_data.sql
    python populate_test_data.py
done
