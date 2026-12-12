const express = require('express');
const cors = require('cors');
const dns = require('node:dns');

dns.setDefaultResultOrder('verbatim');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// CONFIGURAÇÃO: URL base dos microsserviços (SEM /api/login no final)
const SERVICO_LOGIN_BASE = process.env.URL_LOGIN || 'http://localhost:3002';
const SERVICO_FILMES_BASE = process.env.URL_FILMES || 'http://localhost:3003';

// ==========================================
// ROTAS DE LOGIN E USUÁRIOS (Repassadas ao back-login)
// ==========================================

// 1. Login
app.post('/api/login', async (req, res) => {
    try {
        const resposta = await fetch(`${SERVICO_LOGIN_BASE}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });

        const dados = await resposta.json();
        res.status(resposta.status).json(dados);
    } catch (error) {
        console.error('Erro no serviço de login:', error);
        res.status(502).json({ erro: 'Serviço de Login indisponível' });
    }
});

// 2. Recuperar senha
app.post('/api/login/recuperar-senha', async (req, res) => {
    try {
        const resposta = await fetch(`${SERVICO_LOGIN_BASE}/api/login/recuperar-senha`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });

        const dados = await resposta.json();
        res.status(resposta.status).json(dados);
    } catch (error) {
        console.error('Erro ao recuperar senha:', error);
        res.status(502).json({ erro: 'Serviço de Login indisponível' });
    }
});

// 3. Cadastrar usuário
app.post('/api/usuarios', async (req, res) => {
    try {
        const resposta = await fetch(`${SERVICO_LOGIN_BASE}/api/usuarios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });

        const dados = await resposta.json();
        res.status(resposta.status).json(dados);
    } catch (error) {
        console.error('Erro ao cadastrar usuário:', error);
        res.status(502).json({ erro: 'Serviço de Usuários indisponível' });
    }
});

// 4. Deletar usuário
app.delete('/api/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const resposta = await fetch(`${SERVICO_LOGIN_BASE}/api/usuarios/${id}`, {
            method: 'DELETE'
        });

        const dados = await resposta.json();
        res.status(resposta.status).json(dados);
    } catch (error) {
        console.error('Erro ao deletar usuário:', error);
        res.status(502).json({ erro: 'Serviço de Usuários indisponível' });
    }
});

// ==========================================
// ROTAS DE FILMES (repassadas ao CRUDFilmes)
// ==========================================

// 1. Cadastrar filme
app.post("/api/v1/filmes/cadastrarFilmes", async (req, res) => {
  const { titulo, diretor, anoLancamento, genero, duracaoMinutos, sinopse } = req.body;
  if (!(!titulo || !diretor || !anoLancamento || !genero || !duracaoMinutos || !sinopse)) {
    try {
      const resposta = await fetch(`${SERVICO_FILMES_BASE}/api/v1/filmes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body),
      });

      const dadosFilmes = await resposta.json();
      res.status(resposta.status).json(dadosFilmes);
    } catch (error) {
      console.error("Erro ao cadastrar filme:", error);
      res.status(502).json({ erro: "Serviço de cadastro de filmes indisponível." });
    }
  } else {
    res.status(400).json({ erro: "Todos os campos devem ser preenchidos!" });
  }
});

// 2. Listar todos os filmes
app.post("/api/v1/filmes/listarFilmes", async (req, res) => {
  try {
    const resposta = await fetch(`${SERVICO_FILMES_BASE}/api/v1/filmes`, {
      method: "GET"
    });

    const dadosFilmes = await resposta.json();
    res.status(resposta.status).json(dadosFilmes);
  } catch (error) {
    console.error("Erro ao listar filmes:", error);
    res.status(502).json({ erro: "Serviço de listagem de filmes indisponível." });
  }
});

// 3. Listar filme por ID
app.post("/api/v1/filmes/buscarFilme/:id", async (req, res) => {
  if (!(!req.params.id)) {
    try {
      const resposta = await fetch(`${SERVICO_FILMES_BASE}/api/v1/filmes/${req.params}`, {
        method: "GET"
      });

      const dadosFilme = await resposta.json();
      res.status(resposta.status).json(dadosFilme);
    } catch (error) {
      console.error("Erro ao listar filme:", error);
      res.status(502).json({ erro: "Serviço de listagem de filmes indisponível." });
    }
  } else {
    res.status(400).json({ erro: "Todos os campos devem ser preenchidos!" });
  }
});

// 4. Atualizar informações do filme
app.post("/api/v1/filmes/atualizarFilme/:id", async (req, res) => {
  const { titulo, diretor, anoLancamento, genero, duracaoMinutos, sinopse } = req.body;
  if (!(!req.params.id || !titulo || !diretor || !anoLancamento || !genero || !duracaoMinutos || !sinopse)) {
    try {
      const resposta = await fetch(`${SERVICO_FILMES_BASE}/api/v1/filmes/${req.params}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body),
      });

      const dadosFilme = await resposta.json();
      res.status(resposta.status).json(dadosFilme);
    } catch (error) {
      console.error("Erro ao atualizar filme:", error);
      res.status(502).json({ erro: "Serviço de atualização de dados indisponível." });
    }
  } else {
    res.status(400).json({ erro: "Todos os campos devem ser preenchidos!" });
  }
});

// 5. Excluir filme
app.post("/api/v1/filmes/excluirFilme/:id", async (req, res) => {
  if (req.params.id) {
    try {
      const resposta = await fetch(`${SERVICO_FILMES_BASE}/api/v1/filmes/${req.params}`, {
        method: "DELETE"
      });

      const dadosFilme = await resposta.json();
      res.status(resposta.status).json(dadosFilme);
    } catch (error) {
      console.error("Erro ao excluir filme:", error);
      res.status(502).json({ erro: "Serviço de exclusão de filmes indisponível." });
    }
  } else {
    res.status(400).json({ erro: "Todos os campos devem ser preenchidos!" });
  }
});

// Inicialização do Servidor
app.listen(PORT, '0.0.0.0', () => {
    console.log(`API Gateway rodando na porta ${PORT}`);
    console.log(`Apontando para o serviço de usuários em: ${SERVICO_LOGIN_BASE}`);
});
