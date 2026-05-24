# Projeto MAIS

Landing page com backend Java/Spark, frontend estático servido pelo próprio backend e rotas de API para WhatsApp, status e leads.

## Tecnologias

- Java 17
- Maven
- Spark Java
- HTML/CSS/JavaScript
- Docker
- Docker Compose

## Como rodar localmente sem Docker

```bash
mvn clean compile exec:java
```

Abrir:

```text
http://localhost:8080
```

## Como rodar com Docker

```bash
docker build -t projeto-mais .
docker run -p 8080:8080 projeto-mais
```

Abrir:

```text
http://localhost:8080
```

## Como rodar com Docker Compose

```bash
docker compose up --build
```

Para parar:

```bash
docker compose down
```

## Rotas principais

- GET /
- GET /termos-privacidade
- GET /api/status
- GET /api/whatsapp-link
- POST /api/leads
- GET /api/leads
