// CONTROLLER: recebe da rota, chama o service e devolve a resposta.

const tarefaService = require("../services/tarefaService");

async function listar(req, res, next) {
    try {
        const tarefas = await tarefaService.listarTarefas(req.query);
        return res.status(200).json(tarefas);
    } catch (erro) {
        return next(erro);
    }
}

async function buscarPorId(req, res, next) {
    try {
        const tarefa = await tarefaService.buscarTarefaPorId(req.params.id);
        if (!tarefa) {
            return res.status(404).json({ erro: "Tarefa nao encontrada" });
        }
        return res.status(200).json(tarefa);
    } catch (erro) {
        return next(erro);
    }
}

async function criar(req, res, next) {
    try {
        const erro = tarefaService.validarTarefa(req.body, true);
        if (erro) {
            return res.status(400).json({ erro: erro });
        }

        const novaTarefa = await tarefaService.criarTarefa(req.body);
        if (novaTarefa.erroValidacao) {
            return res.status(400).json({ erro: novaTarefa.erroValidacao });
        }

        return res.status(201).json(novaTarefa);
    } catch (erro) {
        return next(erro);
    }
}

async function atualizar(req, res, next) {
    try {
        const erro = tarefaService.validarTarefa(req.body, true);
        if (erro) {
            return res.status(400).json({ erro: erro });
        }

        const tarefa = await tarefaService.atualizarTarefa(
            req.params.id,
            req.body
        );

        if (!tarefa) {
            return res.status(404).json({ erro: "Tarefa nao encontrada" });
        }

        if (tarefa.erroValidacao) {
            return res.status(400).json({ erro: tarefa.erroValidacao });
        }

        return res.status(200).json(tarefa);
    } catch (erro) {
        return next(erro);
    }
}

async function atualizarParcial(req, res, next) {
    try {
        const erro = tarefaService.validarTarefa(req.body, false);
        if (erro) {
            return res.status(400).json({ erro: erro });
        }

        const tarefa = await tarefaService.atualizarParcialTarefa(
            req.params.id,
            req.body
        );

        if (!tarefa) {
            return res.status(404).json({ erro: "Tarefa nao encontrada" });
        }

        if (tarefa.erroValidacao) {
            return res.status(400).json({ erro: tarefa.erroValidacao });
        }

        return res.status(200).json(tarefa);
    } catch (erro) {
        return next(erro);
    }
}

async function deletar(req, res, next) {
    try {
        const deletado = await tarefaService.deletarTarefa(req.params.id);

        if (!deletado) {
            return res.status(404).json({ erro: "Tarefa nao encontrada" });
        }

        return res.status(204).send();
    } catch (erro) {
        return next(erro);
    }
}

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    atualizarParcial,
    deletar,
};
