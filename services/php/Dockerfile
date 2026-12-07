FROM php:8.3-cli

RUN apt-get update \
    && apt-get install -y --no-install-recommends libsqlite3-dev \
    && docker-php-ext-install pdo_sqlite \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY . /app/services/php

# The sidecar writes reports/feedback to this SQLite file.
RUN mkdir -p /app/services/php/data && chmod 0777 /app/services/php/data

ENV EDUPATH_ALLOWED_ORIGINS=https://edupath-ai-alpha.vercel.app
EXPOSE 8080

CMD ["php", "-S", "0.0.0.0:8080", "-t", "/app/services/php/public"]
