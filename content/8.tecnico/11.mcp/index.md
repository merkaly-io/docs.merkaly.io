---
title: mcp.merkaly.io
description: El servidor MCP que deja que un LLM ejecute acciones en Merkaly con la sesión del usuario.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

mcp es el servidor [MCP](https://modelcontextprotocol.io) de Merkaly: deja que un LLM (Claude, ChatGPT o cualquier cliente MCP) actúe sobre una tienda en nombre de un usuario con sesión. No tiene lógica de negocio ni base de datos: cada tool llama a una ruta de api.merkaly.io por HTTP con el token de Auth0 del usuario, así el api aplica la tienda, los roles y sus guards igual que con el admin. El login es individual: la tienda se elige en cada consulta y el api la valida. Solo lectura por ahora. Está en construcción (no desplegado). Código: [merkaly-io/mcp.merkaly.io](https://github.com/merkaly-io/mcp.merkaly.io).

- [Architecture: tools, auth and the api](/tecnico/mcp/architecture)
- [Setup: running locally and environment](/tecnico/mcp/setup)
