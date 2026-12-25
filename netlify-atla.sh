# Çıkış kodu 0: yayın atlanır. 1: yayın yapılır.
onceki="$CACHED_COMMIT_REF"
if [ -z "$onceki" ] || [ "$onceki" = "$COMMIT_REF" ]; then onceki="HEAD^"; fi
git diff --quiet "$onceki" HEAD -- . ':(exclude)*.csv' ':(exclude)gorseller' ':(exclude)*.md' ':(exclude).github' ':(exclude)kontrol.mjs' || exit 1
