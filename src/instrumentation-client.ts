import { initBotId } from "botid/client/core";

// O verificador de robôs da Vercel só existe no site publicado: no computador, esperar por ele travaria o envio.
// O endereço é o da página, e não o da ação, porque é para ela que o Next manda o formulário.
if (!/^(localhost|[\d.]+)$/.test(location.hostname)) initBotId({ protect: [{ path: "/", method: "POST" }] });
