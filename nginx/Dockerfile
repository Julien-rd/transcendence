FROM debian:bookworm

ARG CRS_VERSION=4.31.0

RUN apt-get update \
 && apt-get install -y nginx openssl curl ca-certificates libnginx-mod-http-modsecurity \
 && curl -fsSL https://github.com/coreruleset/coreruleset/archive/refs/tags/v${CRS_VERSION}.tar.gz \
    | tar -xz -C /etc/nginx \
 && mv /etc/nginx/coreruleset-${CRS_VERSION} /etc/nginx/crs \
 && apt-get purge -y curl && apt-get autoremove -y \
 && rm -rf /var/lib/apt/lists/* /var/www/html/*

RUN mkdir -p /etc/nginx/ssl \
 && openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
      -keyout /etc/nginx/ssl/transcendence.key \
      -out /etc/nginx/ssl/transcendence.crt \
      -subj "/CN=localhost" 

COPY conf/nginx.conf                 /etc/nginx/nginx.conf
COPY conf/modsecurity.conf           /etc/nginx/
COPY conf/unicode.mapping            /etc/nginx/
COPY conf/modsecurity_includes.conf  /etc/nginx/
COPY conf/crs-setup.conf             /etc/nginx/crs/crs-setup.conf

EXPOSE 443

ENTRYPOINT ["nginx", "-g", "daemon off;"]