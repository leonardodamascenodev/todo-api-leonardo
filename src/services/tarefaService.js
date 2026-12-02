// SERVICE: a logica de Tarefa e o SQL que vai para o banco.

const { db } = require("../config/db");

const PRIORIDADES = ["baixa", "media", "alta"];
const STATUS = ["a_fazer", "fazendo", "feita"];

const SQL_BASE = `
    SELECT tarefas.*, categorias.nome AS categoria
    FROM tarefas
    LEFT JOIN categorias ON tarefas.categoria_id = categorias.id
`;

async function listarTarefas(filtros) {
    const [linhas] = await db.query(SQL_BASE);
    let resultado = linhas;

    if (filtros.status) {
        resultado = resultado.filter((tarefa) => tarefa.status === filtros.status);
    }
    if (filtros.prioridade) {
        resultado = resultado.filter(
            (tarefa) => tarefa.prioridade === filtros.prioridade,
        );
    }

    return resultado;
}

async function buscarTarefaPorId(id) {
    const [linhas] = await db.query(`${SQL_BASE} WHERE tarefas.id = ?`, [id]);
    return linhas[0];
}

async function categoriaExiste(categoriaId) {
    const [linhas] = await db.query("SELECT id FROM categorias WHERE id = ?", [
        categoriaId,
    ]);
    return linhas.length > 0;
}

async function criarTarefa(dados) {
    const categoriaId = dados.categoria_id ?? null;

    if (categoriaId !== null) {
        const existe = await categoriaExiste(categoriaId);
        if (!existe) return { erroValidacao: "Categoria nao encontrada" };
    }

    const [resultado] = await db.query(
        "INSERT INTO tarefas (titulo, prioridade, status, categoria_id) VALUES (?, ?, ?, ?)",
        [dados.titulo, dados.prioridade, dados.status, categoriaId],
    );
    return await buscarTarefaPorId(resultado.insertId);
}

async function atualizarTarefa(id, dados) {
    const categoriaId = dados.categoria_id ?? null;

    if (categoriaId !== null) {
        const existe = await categoriaExiste(categoriaId);
        if (!existe) return { erroValidacao: "Categoria nao encontrada" };
    }

    const [resultado] = await db.query(
        "UPDATE tarefas SET titulo = ?, prioridade = ?, status = ?, categoria_id = ? WHERE id = ?",
        [dados.titulo, dados.prioridade, dados.status, categoriaId, id],
    );
    if (resultado.affectedRows === 0) return null;
    return await buscarTarefaPorId(id);
}

async function atualizarParcialTarefa(id, dados) {
    const tarefa = await buscarTarefaPorId(id);
    if (!tarefa) return null;
    if (dados.titulo !== undefined) tarefa.titulo = dados.titulo;
    if (dados.prioridade !== undefined) tarefa.prioridade = dados.prioridade;
    if (dados.status !== undefined) tarefa.status = dados.status;
    if (dados.categoria_id !== undefined) tarefa.categoria_id = dados.categoria_id;
    return await atualizarTarefa(id, tarefa);
}

async function deletarTarefa(id) {
    const [resultado] = await db.query("DELETE FROM tarefas WHERE id = ?", [id]);
    return resultado.affectedRows > 0;
}

function validarTarefa(dados, completo) {
    if (!dados) return "Envie os dados da tarefa em JSON";
    if (completo && !dados.titulo) return "O titulo e obrigatorio";
    if (completo && !dados.prioridade) return "A prioridade e obrigatoria";
    if (completo && !dados.status) return "O status e obrigatorio";
    if (
        dados.prioridade !== undefined &&
        !PRIORIDADES.includes(dados.prioridade)
    ) {
        return "A prioridade deve ser baixa, media ou alta";
    }
    if (dados.status !== undefined && !STATUS.includes(dados.status)) {
        return "O status deve ser a_fazer, fazendo ou feita";
    }
    return null;
}

module.exports = {
    listarTarefas,
    buscarTarefaPorId,
    criarTarefa,
    atualizarTarefa,
    atualizarParcialTarefa,
    deletarTarefa,
    validarTarefa,
};
