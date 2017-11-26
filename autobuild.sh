# SQL="truncate resources cascade; truncate texts cascade; truncate optiongroups cascade; truncate optiongroup_options cascade; truncate options cascade"
inotifywait --quiet --recursive --monitor --event modify --format "%w%f" src/ \
| while read change; do
    #PGPASSWORD=postgres psql -hlocalhost -U postgres -w -c "$SQL"
    ./gradlew build
done
