// CONTROLLER: recebe da rota, chama o service e devolve a resposta.

const categoriaService = require("../services/categoriaService");

async function listar(req, res, next) {
    try {
        const categorias = await categoriaService.listarCategorias();
        return res.status(200).json(categorias);
    } catch (erro) {
        return next(erro);
    }
}

async function buscarPorId(req, res, next) {
    try {
        const categoria = await categoriaService.buscarCategoriaPorId(req.params.id);
        if (!categoria) {
            return res.status(404).json({ erro: "Categoria nao encontrada" });
        }
        return res.status(200).json(categoria);
    } catch (erro) {
        return next(erro);
    }
}

async function criar(req, res, next) {
    try {
        const erro = categoriaService.validarCategoria(req.body);
        if (erro) {
            return res.status(400).json({ erro: erro });
        }

        const novaCategoria = await categoriaService.criarCategoria(req.body);
        return res.status(201).json(novaCategoria);
    } catch (erro) {
        return next(erro);
    }
}

async function atualizar(req, res, next) {
    try {
        const erro = categoriaService.validarCategoria(req.body);
        if (erro) {
            return res.status(400).json({ erro: erro });
        }

        const categoria = await categoriaService.atualizarCategoria(
            req.params.id,
            req.body,
        );
        if (!categoria) {
            return res.status(404).json({ erro: "Categoria nao encontrada" });
        }

        return res.status(200).json(categoria);
    } catch (erro) {
        return next(erro);
    }
}


async function deletar(req, res, next) {
    try {
        const resultado = await categoriaService.deletarCategoria(req.params.id);

        if (resultado === "nao_encontrada") {
            return res.status(404).json({ erro: "Categoria nao encontrada" });
        }

        if (resultado === "em_uso") {
            return res.status(409).json({
                erro: "Nao e possivel excluir categoria que possui tarefas vinculadas"
            });
        }

        return res.status(204).send();
    } catch (erro) {
        return next(erro);
    }
}

module.exports = { listar, buscarPorId, criar, deletar, atualizar };
