# 📦 subs-api

Bot pessoal no WhatsApp que te avisa **1 dia antes** de qualquer cobrança de assinatura.

## Como funciona

Você envia comandos para você mesmo no WhatsApp, o bot salva as assinaturas e todo dia às 8h verifica se tem alguma cobrança no dia seguinte — se tiver, te manda um lembrete.

---

## Setup no VPS

### 1. Pré-requisitos

- Docker + Docker Compose instalados
- Porta `8080` (Evolution API) e `3000` (subs-api) abertas no firewall

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
nano .env
```

Preencha:

| Variável | Descrição |
|---|---|
| `EVOLUTION_API_KEY` | Chave secreta que você define (qualquer string forte) |
| `EVOLUTION_INSTANCE` | Nome da instância (ex: `meu-whatsapp`) |
| `MY_WHATSAPP_NUMBER` | Seu número completo sem `+` (ex: `5511999998888`) |
| `REMINDER_HOUR` | Hora do lembrete (padrão: `8`) |
| `REMINDER_MINUTE` | Minuto do lembrete (padrão: `0`) |

### 3. Subir os containers

```bash
docker compose up -d
```

### 4. Conectar seu WhatsApp

1. Acesse `http://<IP-DO-SEU-VPS>:8080`
2. Clique em **Manager** e depois **Create Instance**
3. Use o mesmo nome que colocou em `EVOLUTION_INSTANCE`
4. Escaneie o QR code com seu WhatsApp

### 5. Configurar webhook

Na interface do Evolution API Manager, configure o webhook da instância:

- **URL**: `http://subs-api:3000/webhook`
- **Events**: marque `messages.upsert`

---

## Comandos

| Comando | Exemplo |
|---|---|
| `/help` | Lista todos os comandos |
| `/add <nome> mensal <dia> [valor]` | `/add Netflix mensal 15 29.90` |
| `/add <nome> anual <DD/MM> [valor]` | `/add Adobe anual 15/03 649.00` |
| `/list` | Lista todas as assinaturas |
| `/del <nome>` | `/del Netflix` |

---

## Exemplo de lembrete

```
⚠️ Lembrete de cobrança amanhã!

📦 Netflix
🔄 Mensal — dia 15 de cada mês
💰 Valor: R$ 29,90
📅 Data: 15/04/2026
```

---

## Dev local

```bash
npm install
npx prisma migrate dev
npm run dev
```

## Testes

```bash
npm test
```
