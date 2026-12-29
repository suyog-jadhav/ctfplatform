FROM kalilinux/kali-rolling

RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      nmap curl python3 iproute2 iputils-ping netcat-traditional ca-certificates && \
    rm -rf /var/lib/apt/lists/* && \
    mkdir -p /workspace

WORKDIR /workspace
CMD ["sleep", "infinity"]

