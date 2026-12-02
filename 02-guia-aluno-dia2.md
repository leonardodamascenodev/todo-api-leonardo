# 📘 Guia do Aluno — Dia 2: Sprint 2

**Projeto Final — API de Tarefas** | Programação Back-End + Projetos de Software

Hoje as tarefas ganham **categoria**. É a mesma coisa que vocês fizeram na Livraria, quando o Livro ganhou a Categoria: uma tabela nova, a chave estrangeira e o `JOIN`.

| História | O que é |
|---|---|
| **H07** | Categorias: listar, ver, cadastrar e apagar |
| **H08** | Tarefa com categoria: o nome da categoria aparece junto da tarefa |
| **H09** | Proteger a ligação: 400 para categoria que não existe, 409 para apagar categoria com tarefas |
| **H10** | Documentar a API: a tabela de endpoints do README |

> 💡 O molde de hoje é a **aula 31** da Livraria: abram o `categoriaService.js`, o `livroService.js` e o `tratarErros.js` do seu grupo.

---

## C0. Abrindo o Sprint 2

**O Sprint 1 já está fechado?** O placar anotado no README e o print `docs/sprint1-fim.png` no GitHub. Se não, façam o **B7 do guia do Dia 1** primeiro.

Depois:

1. No quadro, criem os cartões **H07, H08, H09 e H10** na coluna de fazer.
2. Print do quadro → `docs/sprint2-inicio.png`.

```bash
git add .
git commit -m "docs: quadro do Sprint 2"
git push
```

---

## C1. O script novo

O `todo.sql` ganha a tabela `categorias`, e a tabela `tarefas` ganha a coluna `categoria_id`, que **aponta** para uma categoria.

Abram o `src/database/todo.sql` e deixem a parte das tabelas assim (completem as lacunas):

```sql
-- A tabela categorias vem PRIMEIRO: a tabela tarefas aponta para ela.
CREATE TABLE categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL
);

CREATE TABLE tarefas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(100) NOT NULL,
  prioridade VARCHAR(10) NOT NULL,
  status VARCHAR(10) NOT NULL,
  categoria_id INT,
  FOREIGN KEY (categoria_id) REFERENCES ____________(id)
);

INSERT INTO categorias (nome) VALUES
  ('Escola'),
  ('Casa'),
  ('Pessoal');

INSERT INTO tarefas (titulo, prioridade, status, categoria_id) VALUES
  ('Estudar para a prova de PBE', 'alta', 'fazendo', 1),
  ('Lavar a louça', 'media', 'feita', ____),
  ('Arrumar o quarto', 'baixa', 'a_fazer', 2);
```

> ⚠️ O último número de cada tarefa é o `id` de uma categoria que existe. As categorias ganham os `id` na ordem: Escola é 1, Casa é 2, Pessoal é 3.

Rodem o script no Workbench (raio ⚡). O `SELECT` do fim mostra a coluna `categoria_id`.

A API continua funcionando: `npm run conferir` → **Sprint 1: 14 de 14**.

```bash
git add .
git commit -m "feat: cria a tabela de categorias e a chave estrangeira"
git push
```

---

## C2. H07 — Categorias

São três arquivos **novos**, iguais aos de Tarefa, mas menores: a categoria só tem o `nome`.

**1. O service** — criem `src/services/categoriaService.js`:

```javascript
// SERVICE: a logica de Categoria e o SQL que vai para o banco.

const { db } = require("../config/db");

async function listarCategorias() {
  const [linhas] = await db.query("SELECT * FROM ____________");
  return linhas;
}

async function buscarCategoriaPorId(id) {
  const [linhas] = await db.query("SELECT * FROM categorias WHERE id = ?", [id]);
  return linhas[0];
}

function validarCategoria(dados) {
  if (!dados || !dados.nome) return "O nome e obrigatorio";
  return null;
}

async function criarCategoria(dados) {
  const [resultado] = await db.query("INSERT INTO categorias (nome) VALUES (?)", [
    dados.________,
  ]);
  return await buscarCategoriaPorId(resultado.insertId);
}

async function deletarCategoria(id) {
  const [resultado] = await db.query("DELETE FROM categorias WHERE id = ?", [id]);
  return resultado.affectedRows > 0;
}

module.exports = {
  validarCategoria,
  listarCategorias,
  buscarCategoriaPorId,
  criarCategoria,
  deletarCategoria,
};
```

**2. O controller** — criem `src/controllers/categoriaController.js`, com 4 funções: `listar`, `buscarPorId`, `criar` e `deletar`. Elas são iguais às do `tarefaController.js`, trocando **tarefa** por **categoria**:

| Função | Chama | Responde |
|---|---|---|
| `listar` | `listarCategorias()` | 200 com a lista |
| `buscarPorId` | `buscarCategoriaPorId(req.params.id)` | 404 se não achou, 200 com a categoria |
| `criar` | `validarCategoria(req.body)`, depois `criarCategoria(req.body)` | 400 se a validação devolveu erro, 201 com a categoria nova |
| `deletar` | `deletarCategoria(req.params.id)` | 404 se devolveu `false`, 204 se apagou |

Não esqueçam o `module.exports` com as 4 funções.

**3. A rota** — criem `src/routes/categoriaRoutes.js`:

```javascript
// ROTA: recebe a requisicao HTTP e chama o controller.

const express = require("express");
const categoriaController = require("../controllers/categoriaController");
const validarId = require("../middlewares/validarId");

const router = express.Router();

router.get("/", categoriaController.listar);
router.get("/:id", validarId, categoriaController.buscarPorId);
router.________("/", categoriaController.criar);
router.________("/:id", validarId, categoriaController.deletar);

module.exports = router;
```

**4. Ligar a rota** — no `src/routes/index.js`, no lugar do comentário do Sprint 2:

```javascript
const categoriaRoutes = require("./categoriaRoutes");
```

(junto dos outros `require`, lá em cima) e:

```javascript
router.use("/categorias", categoriaRoutes);
```

**Testem:** `GET /categorias` → 200, com as 3 categorias · `GET /categorias/1` → 200 · `GET /categorias/99999` → 404 · `POST /categorias` com `{ "nome": "Trabalho" }` → 201 · `POST /categorias` com `{}` → 400 · `DELETE` da categoria que vocês criaram → 204.

Commit: `feat: H07 categorias`.

---

## C3. H08 — Tarefa com categoria

Agora o `tarefaService.js` passa a usar a coluna nova. São **cinco** mudanças pequenas. Confiram cada uma:

**1. O `JOIN` no `listarTarefas`:** troquem o `"SELECT * FROM tarefas"` por:

```javascript
    "SELECT tarefas.*, categorias.nome AS categoria FROM tarefas LEFT JOIN categorias ON tarefas.categoria_id = ____________.id",
```

**2. O `JOIN` no `buscarTarefaPorId`:** o mesmo SQL, com o `WHERE` no fim:

```javascript
    "SELECT tarefas.*, categorias.nome AS categoria FROM tarefas LEFT JOIN categorias ON tarefas.categoria_id = categorias.id WHERE ________.id = ?",
```

> ⚠️ **`WHERE tarefas.id`, e não só `WHERE id`.** Agora as duas tabelas têm uma coluna `id`, e o banco não sabe qual usar: o terminal mostra `ER_NON_UNIQ_ERROR` e **metade do Sprint 1 quebra**.

**3. O `INSERT` no `criarTarefa`:** 4 colunas, 4 `?`, 4 valores:

```javascript
    "INSERT INTO tarefas (titulo, prioridade, status, categoria_id) VALUES (?, ?, ?, ____)",
    [dados.titulo, dados.prioridade, dados.status, dados.____________],
```

**4. O `UPDATE` no `atualizarTarefa`:** a coluna nova antes do `WHERE`, e o valor antes do `id`:

```javascript
    "UPDATE tarefas SET titulo = ?, prioridade = ?, status = ?, categoria_id = ? WHERE id = ?",
    [dados.titulo, dados.prioridade, dados.status, dados.categoria_id, ____],
```

**5. O `PATCH`** no `atualizarParcialTarefa`, junto dos outros `if`:

```javascript
  if (dados.categoria_id !== undefined) tarefa.categoria_id = dados.categoria_id;
```

**Testem:** `GET /tarefas/1` → 200, com `"categoria": "Escola"` · `POST /tarefas` com `"categoria_id": 2` → 201, com `"categoria": "Casa"` · `POST` sem `categoria_id` → 201, com `"categoria": null` · `GET /tarefas` → todas, cada uma com o nome da categoria.

E o `npm run conferir`: o **Sprint 1 precisa continuar em 14 de 14**.

Commit: `feat: H08 tarefa com categoria`.

---

## C4. H09 — Proteger a ligação

**Antes de mexer no código**, provoquem os dois erros e leiam o código que aparece no terminal depois de `ERRO:`:

| Requisição | Status hoje | Código no terminal |
|---|:---:|---|
| `POST /tarefas` com `"categoria_id": 99999` | | |
| `DELETE /categorias/1` (a Escola tem tarefas) | | |

Os dois dão **500**, mas a culpa não é do servidor: no primeiro, o cliente mandou uma categoria que não existe (**400**); no segundo, ele tentou apagar uma categoria que ainda tem tarefas (**409**, conflito).

No `src/middlewares/tratarErros.js`, no lugar do comentário do Sprint 2 (**antes** do 500):

```javascript
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    res.status(____).json({ erro: "A categoria informada nao existe" });
    return;
  }

  if (err.code === "ER_ROW_IS_REFERENCED_2") {
    res.status(____).json({ erro: "A categoria tem tarefas e nao pode ser apagada" });
    return;
  }
```

**Testem** as duas requisições de novo: 400 e 409.

Commit: `feat: H09 responde 400 e 409 para erros da categoria`.

---

## C5. H10 — Documentar a API

No README, completem a tabela **Endpoints** com **uma linha para cada rota** que a sua API tem. São 10 (e mais as dos bônus, se fizerem):

| Método | Rota | O que faz | Status de sucesso |
|---|---|---|:---:|
| GET | /tarefas | Lista todas as tarefas | 200 |
| GET | /tarefas/:id | _(vocês completam)_ | 200 |

Dica: a lista de rotas está nos arquivos `tarefaRoutes.js` e `categoriaRoutes.js`.

Commit: `docs: H10 endpoints no README`.

---

## C6. Fechando o Sprint 2

1. Rodem o `todo.sql` de novo (banco limpo), reiniciem a API e rodem o `npm run conferir`.
2. No README, em **Sprint 2**, anotem o placar: Sprint 1, Sprint 2 e Bônus.
3. Print do quadro → `docs/sprint2-fim.png`.

```bash
git add .
git commit -m "docs: fim do Sprint 2"
git push
```

> 💡 A **reflexão final** do README fica para o Dia 3.

---

## 🚀 Se sobrar tempo: os bônus

Cada bônus aumenta a nota. Façam na ordem que quiserem.

**B1 — Filtros:** o "se sobrar tempo" do guia do Dia 1.

**B2 — Alterar categoria (`PUT` e `PATCH`).** Como a categoria só tem o `nome`, os dois fazem a mesma coisa. No service:

```javascript
async function atualizarCategoria(id, dados) {
  const [resultado] = await db.query("UPDATE categorias SET nome = ? WHERE id = ?", [
    dados.nome,
    id,
  ]);
  if (resultado.affectedRows === 0) return null;
  return await buscarCategoriaPorId(id);
}
```

No controller, uma função `atualizar`: valida com `validarCategoria(req.body)` (400), chama `atualizarCategoria(req.params.id, req.body)`, responde 404 se voltar `null` e 200 com a categoria. Nas rotas, **as duas** apontam para ela:

```javascript
router.put("/:id", validarId, categoriaController.atualizar);
router.patch("/:id", validarId, categoriaController.atualizar);
```

Não esqueçam os dois `module.exports`. Commit: `feat: B2 altera categoria`.

**B3 — JSON mal escrito.** Mandem um `POST /tarefas` com uma vírgula sobrando: `{ "titulo": "X", }`. Hoje dá 500, mas a culpa é do cliente. No `tratarErros.js`, antes do 500:

```javascript
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ erro: "O JSON enviado esta mal escrito" });
    return;
  }
```

(Aqui é `err.type`, e não `err.code`: esse erro não vem do banco.) Commit: `feat: B3 responde 400 para JSON mal escrito`.

Depois de cada bônus, atualizem o placar no README.

---

## ✅ Checklist do Dia 2

- [ ] Sprint 1 fechado (placar e `docs/sprint1-fim.png`)
- [ ] Cartões do Sprint 2 e o print `docs/sprint2-inicio.png`
- [ ] `todo.sql` com a tabela `categorias`, rodado de novo
- [ ] `npm run conferir` → Sprint 1: 14 de 14 e Sprint 2: 8 de 8 (ou o mais perto possível)
- [ ] Tabela de endpoints no README
- [ ] Placar do Sprint 2 e o print `docs/sprint2-fim.png`
- [ ] Tudo no GitHub (`git push`)

---

## 💥 Erros comuns

| Sintoma | Solução |
|---|---|
| O script dá `Failed to open the referenced table 'categorias'` | A tabela `categorias` vem **antes** da `tarefas` |
| O script dá `Cannot add or update a child row` | Uma tarefa da carga inicial aponta para uma categoria que não existe |
| Tudo dá 500, terminal com `ER_NO_SUCH_TABLE` ou `Unknown column 'categoria_id'` | O código é novo e o banco é o antigo: rodem o script de novo |
| Metade do Sprint 1 quebrou, terminal com `ER_NON_UNIQ_ERROR` | `WHERE tarefas.id = ?` no `buscarTarefaPorId` |
| `conferir` diz "404 de rota que não existe" em `/categorias` | Faltou ligar a rota no `routes/index.js` |
| `argument handler must be a function` | Uma função da rota não está no `module.exports` do controller |
| `GET /categorias` devolve `{}` | Falta o `await` no controller |
| Tarefa criada com `"categoria": null`, mesmo mandando `categoria_id` | O `INSERT` ficou sem a quarta coluna |
| `Column count doesn't match value count` | 4 colunas, 4 `?` |
| Não aparece o campo `"categoria"` | O `SELECT` ainda é o `SELECT * FROM tarefas`: falta o `JOIN` |
| Categoria inexistente ou `DELETE /categorias/1` ainda dá 500 | O código no `if` está diferente do terminal: copiem letra por letra |
| Os `if` não funcionam | Eles precisam vir **antes** do `res.status(500)` |
