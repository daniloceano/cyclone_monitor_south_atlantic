# CM-02 — Questions to the MASTER administrator

Draft prepared for Danilo to send himself (agents send nothing). Message in Portuguese.
Based on the December 2026 package checklist (historical) and on
[FINDINGS.md](FINDINGS.md). Status: **draft, not sent**.

---

Olá! Mantenho o South Atlantic Cyclone Monitor, um site científico de monitoramento de
ciclones (mapa interativo e gráficos). Hoje ele está na Vercel e gostaria de hospedá-lo
no MASTER. Testamos que ele pode ser publicado como **site estático** (só arquivos HTML,
JS e JSON, sem servidor de aplicação). São cerca de 5 MB de site mais uns 580 MB de
dados JSON públicos, que eu geraria na Swell. Algumas perguntas:

1. Qual servidor web vocês usam (Apache, Nginx)? Ele pode servir um site estático? Se um
   dia precisar, Node.js ou Docker seriam possíveis?
2. Seria um subdomínio (ex.: ciclones.xxx.usp.br) ou uma subpasta (ex.:
   master.xxx.usp.br/ciclones)? Quem cuida do DNS e do HTTPS?
3. Como o MASTER enxerga a Swell (montagem, caminho, usuário, permissões,
   disponibilidade)? Daria para o servidor web publicar em `/data/` só uma pasta da
   Swell com os produtos públicos, sem expor o resto?
4. Os JSONs são grandes (até ~11 MB cada): o servidor pode comprimi-los (gzip) e há
   limite de tráfego ou de cache?
5. Existe um endereço de teste antes do definitivo? Como funcionam publicação,
   reversão, backup e logs, e quem faz cada etapa?
6. Há restrição a serviços externos, como o mapa de fundo (hoje do OpenStreetMap)? O
   IAG ou a USP têm um servidor de mapas próprio?

Obrigado!

---

Notes for whoever processes the answers: the preferred architecture to evaluate is the
static export (F1); Next.js with Node is the alternative. Record the answers here,
summarised, and mark the front `waiting` in the Atlas file while they are pending.
