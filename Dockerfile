# VULNERABLE: imagen base obsoleta, se ejecuta como root y copia secretos
FROM node:10

ENV DB_PASSWORD=R00tP@ssw0rd2024
ENV AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYDEMOKEY12345

WORKDIR /app
COPY . .
RUN npm install

EXPOSE 3000
CMD ["node", "server/server.js"]
