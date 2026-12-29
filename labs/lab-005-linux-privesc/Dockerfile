FROM ubuntu:22.04

RUN useradd -m -s /bin/bash student && \
    echo "FLAG{linux_privesc_005}" > /root/flag.txt && \
    chmod 400 /root/flag.txt && \
    chmod u+s /usr/bin/find

USER student
WORKDIR /home/student

CMD ["sleep", "infinity"]

