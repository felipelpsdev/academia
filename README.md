# FitControl - Sistema de Gestão de Academia
**Aluno:** Luiz Felipe Lopes da Silva

Gerencia planos, alunos, exercícios e treinos. Perfis: **admin** (gerencia tudo) e **aluno** (vê planos, exercícios e os próprios treinos).

## Tecnologias
- Back-end: Node.js, Express 5, mysql2, JWT, bcryptjs
- Front-end: HTML, CSS e JavaScript puro
- Banco: MariaDB

## Pré-requisitos
Node.js 18 ou superior e MariaDB 10.6 ou superior.

## Como executar
```bash
git clone https://github.com/felipelpsdev/academia/)
cd academia
```
No MariaDB (como root, ex.: `sudo mariadb`):
```sql
CREATE DATABASE academia CHARACTER SET utf8mb4;
CREATE USER 'academia'@'localhost' IDENTIFIED BY 'troque_esta_senha';
GRANT ALL ON academia.* TO 'academia'@'localhost';
```
Back-end:
```bash
cd backend
npm install
cp .env.example .env    # no Windows: copy .env.example .env
npm run db              # cria tabelas e seed (apaga dados anteriores)
npm start
```
Front-end (outro terminal):
```bash
cd frontend
npm install
npm start
```
API: http://localhost:3001/api e front-end: http://localhost:5173

## Usuários de teste
| E-mail | Senha | Perfil |
|---|---|---|
| admin@academia.com | admin123 | admin |
| maria@academia.com | aluno123 | aluno |

## Rotas (prefixo /api)
| Método | Caminho | Acesso |
|---|---|---|
| POST | /auth/registrar, /auth/login | público |
| GET | /planos, /exercicios | logado |
| POST | /planos, /exercicios, /alunos, /treinos | admin |
| PUT, DELETE | /planos/:id, /exercicios/:id, /alunos/:id, /treinos/:id | admin |
| GET | /alunos | admin |
| GET | /treinos, /treinos/:id/exercicios | logado (aluno: só os seus) |
| POST | /treinos/:id/exercicios | admin |
| DELETE | /treinos/:id/exercicios/:exercicioId | admin |

O logout descarta o token no navegador; o token expira em 2 horas.

## DER
![DER](docs/der.png)
