# Integração de reposição

A tela Reposição implementa a especificação local `Gerenciar Reposição` (versão 1.0) e consome os endpoints abaixo, disponíveis no backend.

Todos os endpoints exigem autenticação e acesso de ADMINISTRADOR e COLABORADOR. Listas são compartilhadas com todos os usuários autenticados, independentemente do criador.

| Método | Rota | Dados / retorno |
| --- | --- | --- |
| GET | `/replenishments` | Todas as listas não excluídas, incluindo finalizadas, com itens |
| GET | `/replenishments/{id}` | Lista atual com itens |
| POST | `/replenishments` | Cria lista; retorna lista completa |
| PUT | `/replenishments/{id}` | Atualiza observação e lista completa de itens; retorna lista completa |
| PATCH | `/replenishments/{id}/items/{itemId}` | `{ replenished: boolean, version: number }`; retorna lista completa atualizada |
| DELETE | `/replenishments/{id}?version={version}` | Exclusão lógica: inativa a lista (`active = false`, `deleted_at` preenchido), que some das consultas mas permanece no banco com os itens; retorna 204 |

Resposta de lista:

```json
{
  "id": 1,
  "creatorId": 2,
  "creatorName": "Colaborador",
  "createdAt": "2026-10-31T15:00:00-03:00",
  "observation": null,
  "version": 0,
  "items": [{
    "id": 10,
    "productId": 5,
    "productName": "Pão",
    "barcode": "123456",
    "productActive": true,
    "quantity": null,
    "replenished": false
  }]
}
```

Corpo POST/PUT:

```json
{
  "version": 0,
  "observation": "Conferir vitrine",
  "items": [{ "id": 10, "productId": 5, "quantity": 3 }]
}
```

POST omite `version` e IDs de itens. PUT preserva IDs existentes; novos itens não têm ID; itens omitidos são removidos. O backend preserva as marcações dos itens existentes e inicia novos itens desmarcados. Responsável e data são definidos pelo servidor, usando a sessão autenticada.

Regras: pelo menos um item; quantidade opcional (`null`) ou número positivo finito; novos itens aceitam somente produtos ativos, e produto inativo retorna 400; itens já salvos continuam na lista depois que o produto é inativado, com `productActive: false`; itens existentes devem pertencer à lista. Quantidades não têm unidade definida pela especificação; a interface aceita valores positivos decimais. Produto não pode ser adicionado duas vezes pelo seletor. Nenhuma operação movimenta estoque.

Status e progresso derivam dos itens: todos marcados significa Finalizada; qualquer item desmarcado significa Pendente. Desmarcar ou adicionar produto reabre automaticamente. O frontend só aplica marcações após confirmação de persistência pela API.

Atualizações, marcações e exclusões devem verificar `version` em transação, incrementando-a a cada alteração. Conflitos retornam 409 com mensagem orientando atualizar a lista. Preservar integridade e atomicidade em falhas; nunca aceitar remoção de todos os itens. Exclusão oculta a lista para toda a equipe; o registro permanece no banco como inativo.

Atualizar na listagem ou nos detalhes busca os dados compartilhados atuais. Não há sincronização em tempo real. Cancelar formulário descarta apenas alterações locais; marcações nos detalhes já são persistidas individualmente.
