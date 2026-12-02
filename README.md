# API de Tarefas

**Aluno(a):** Leonardo Correia Damasecno

API de gestão de tarefas feita com Node.js, Express e MySQL, no padrão MVC.

## Como rodar

1. `npm install`
2. Copie o arquivo `.env.example` para `.env` e coloque a senha do seu MySQL.
3. No MySQL Workbench, abra e rode o arquivo `src/database/todo.sql` (raio ⚡).
4. `npm run dev` → o terminal mostra `Conectado ao MySQL!`.
5. Para conferir a API, em outro terminal: `npm run conferir`.

## Endpoints

_(Sprint 2: uma linha para cada rota da API)_

| Método | Rota | O que faz | Status de sucesso |
|---|---|---|:---:|
| GET | /tarefas | Lista todas as tarefas | 200 |
| GET | /tarefas/:id | Responde com a tarefa | 200 |
| POST | /tarefas | Cadastra tarefa | 201 |
| PUT | /tarefas/:id | Substitui tarefa | 200 |
| PATCH | /tarefas/:id | Muda só status | 200 |
| DELETE | /tarefas/:id | Tarefa some | 204 |
| GET | /categorias | Lista todas as categorias | 200 |
| GET | /categorias/:id | Responde com a categoria | 200 |
| POST | /categorias | Cadastra categoria | 201 |
| DELETE | /categorias/:id | Categoria some | 204 |

## Diagrama de classes

![Diagrama de classes](docs/diagrama-classes.png)

---

# Acompanhamento do projeto

**Quadro usado:** GitHub Projects

## Sprint 1 — Tarefas

**Quadro no início:**

![Quadro no início do Sprint 1](docs/sprint1-inicio.png)

**Quadro no fim:**

![Quadro no fim do Sprint 1](docs/sprint1-fim.png)

**Placar do `npm run conferir`:** Sprint 1: 14 de 14 · Bônus realizados: 2 de 5

## Sprint 2 — Categorias e relacionamento

**Quadro no início:**

![Quadro no início do Sprint 2](docs/sprint2-inicio.png)

**Quadro no fim:**

![Quadro no fim do Sprint 2](docs/sprint2-fim.png)

**Placar do `npm run conferir`:** Sprint 1: 14 de 14 · Sprint 2: 8 de 8 · Bônus: 5 de 5

## Reflexão final

- **O que aprendi:** Aprendi a estruturar e desenvolver uma API RESTful completa utilizando Node.js, Express e MySQL seguindo o padrão MVC. Na prática, consolidei o uso dos principais métodos HTTP (GET, POST, PUT, PATCH e DELETE), o retorno semântico dos códigos de status (200, 201 e 204), a modelagem e o relacionamento entre tabelas no banco de dados (Tarefas e Categorias) e a organização ágil de entregas por meio de Sprints no GitHub Projects.
- **O que foi mais difícil:** O maior desafio foi garantir o correto relacionamento entre as tabelas de tarefas e categorias no MySQL, tratando os casos de chave estrangeira e validando os dados enviados nas requisições para que todos os testes automatizados (npm run conferir) e os requisitos bônus passassem sem erros.
- **O que eu faria diferente:** • Eu planejaria a modelagem do banco de dados e os tratamentos de erro (middlewares de validação e respostas padronizadas para status 400 e 404) desde o início da Sprint 1, o que evitaria refatorações na transição para a Sprint 2 e deixaria a manutenção das rotas ainda mais rápida.

