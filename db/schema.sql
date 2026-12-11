-- OPCIONAL: o programa cria o banco "lanchonete" e estas tabelas sozinho.
-- Este arquivo existe só para você ver (e mostrar ao professor) a estrutura.
-- CREATE DATABASE lanchonete;

CREATE TABLE IF NOT EXISTS pedido (
    id              SERIAL PRIMARY KEY,
    cliente         TEXT NOT NULL,
    forma_pagamento TEXT NOT NULL,
    subtotal        NUMERIC(10,2) NOT NULL,
    total           NUMERIC(10,2) NOT NULL,
    modalidade      TEXT NOT NULL DEFAULT 'retirada',
    endereco        TEXT,
    taxa_entrega    NUMERIC(10,2) NOT NULL DEFAULT 0,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS item_pedido (
    id         SERIAL PRIMARY KEY,
    pedido_id  INTEGER NOT NULL REFERENCES pedido(id) ON DELETE CASCADE,
    descricao  TEXT NOT NULL,
    preco      NUMERIC(10,2) NOT NULL
);
