FROM ubuntu:22.04

RUN useradd -m -s /bin/bash student && \
    echo "Welcome to LAB-001: Hello Container! Find the hidden flag in your home directory." > /home/student/README.txt && \
    echo "FLAG{hello_container_001}" > /home/student/.hidden_flag && \
    chown -R student:student /home/student && \
    chmod 400 /home/student/.hidden_flag

USER student
WORKDIR /home/student

HEALTHCHECK --interval=10s --timeout=3s --retries=3 CMD test -f /home/student/.hidden_flag || exit 1

CMD ["sleep", "infinity"]

