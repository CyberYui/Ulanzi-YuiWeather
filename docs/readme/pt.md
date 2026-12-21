<div align="center">

<img src="../../resources/readme/pt/cover.png" width="100%" alt="Yui Weather — o tempo em cada tecla do Ulanzi Deck, v0.4.0" />

<p><a href="../../README.md"><img alt="简体中文" src="https://img.shields.io/badge/简体中文-ZH-2E3B50?style=flat-square"></a> <a href="../../docs/readme/zh-HK.md"><img alt="繁體中文" src="https://img.shields.io/badge/繁體中文-HK-2E3B50?style=flat-square"></a> <a href="../../docs/readme/en.md"><img alt="English" src="https://img.shields.io/badge/English-EN-2E3B50?style=flat-square"></a> <a href="../../docs/readme/de.md"><img alt="Deutsch" src="https://img.shields.io/badge/Deutsch-DE-2E3B50?style=flat-square"></a> <a href="../../docs/readme/es.md"><img alt="Español" src="https://img.shields.io/badge/Español-ES-2E3B50?style=flat-square"></a> <a href="../../docs/readme/pt.md"><img alt="Português" src="https://img.shields.io/badge/Português-PT-D99A3D?style=flat-square"></a> <a href="../../docs/readme/ja.md"><img alt="日本語" src="https://img.shields.io/badge/日本語-JA-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ko.md"><img alt="한국어" src="https://img.shields.io/badge/한국어-KO-2E3B50?style=flat-square"></a></p>

[![Versão](https://img.shields.io/badge/versão-0.4.0-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](../../LICENSE)
[![Plataforma](https://img.shields.io/badge/plataforma-Windows%2010%2B%20%2F%20macOS%2010.11%2B-9AA3C4)](#-instalação)
[![Idiomas](https://img.shields.io/badge/interface-8%20idiomas-E3B063?style=flat-square)](#-oito-idiomas)

**Português** · [English](en.md) · [简体中文（documentação principal）](../../README.md) · [繁體中文](zh-HK.md) · [Deutsch](de.md) · [Español](es.md) · [日本語](ja.md) · [한국어](ko.md)

</div>

> O **Yui Weather** põe o tempo real diretamente nas teclas do teu Ulanzi Deck: ícone, temperatura, estado do céu e cidade num só olhar. Ao selecionar uma tecla, o painel mostra sensação térmica, humidade, vento, precipitação, local, fonte e hora de atualização. Os dados vêm do **Open-Meteo**, gratuito e sem chave API. Uma tabela offline integrada cobre 352 cidades e as oito línguas de interface do Studio estão localizadas.

## 📸 Teclas

<img src="../../resources/readme/pt/showcase.png" width="100%" alt="Yui Weather v0.4.0 — apresentação em português com seis teclas de meteorologia e cache independente por tecla" />

| Limpo · Lisbon | Parcialmente nublado · Lisbon | Chuva forte · São Paulo | Aguaceiros de neve fortes · Toronto |
|---|---|---|---|
| ![](../../resources/screenshots/pt/sunny.png) | ![](../../resources/screenshots/pt/partly.png) | ![](../../resources/screenshots/pt/rain.png) | ![](../../resources/screenshots/pt/snow.png) |

| Trovoada · Rio de Janeiro (noite) | Encoberto · London | Parcialmente nublado · Lisbon (SEM LIGAÇÃO) | SEM DADOS |
|---|---|---|---|
| ![](../../resources/screenshots/pt/storm.png) | ![](../../resources/screenshots/pt/cloudy.png) | ![](../../resources/screenshots/pt/offline.png) | ![](../../resources/screenshots/pt/nodata.png) |

Cada tecla é um cartão meteorológico escuro de 256×256 píxeis. O fundo acompanha o estado do tempo e escurece à noite para manter a legibilidade do texto branco. As etiquetas curtas ficam numa linha; os avisos longos, como «Aguaceiros de neve fortes», passam naturalmente para duas linhas com letra grande e legível, em vez de encolherem até serem ilegíveis.

## ✨ Funcionalidades

- **Tecla de duas linhas com tipografia adaptativa** — ícone, temperatura (°C ou °F), estado do céu e cidade. Textos demasiado longos quebram por palavras, não diminuem sem limite.
- **Painel completo do tempo** — estado atual, temperatura, sensação térmica, máxima e mínima, humidade, vento, precipitação, local, fonte e atualização.
- **Índice offline de 352 cidades** — 269 cidades da China e 83 internacionais. Pesquisa por nome chinês, pinyin, iniciais ou alias inglês mesmo sem ligação.
- **Definições independentes por tecla** — cidade, intervalo, unidade, mostrar cidade e fundo são guardados em separado. Alterar uma tecla não afeta as outras.
- **Cache persistente por tecla** — cada obtenção bem-sucedida guarda a fotografia dessa tecla em <code>cache.json</code> (v2), independente da língua. Depois de reiniciar, mudar de língua ou acordar da suspensão, a tecla desenha primeiro a sua própria fotografia.
- **Rede poupada e recuperação automática** — teclas da mesma cidade partilham um pedido em curso. As falhas esperam cada vez mais; HTTP 429 respeita <code>Retry-After</code> (cinco minutos por defeito). A atualização retoma sozinha.
- **Oito línguas de interface** — 简体中文, 繁體中文, English, Deutsch, Español, Português, 日本語 e 한국어. Teclas, frases do tempo, definições e formatos de hora seguem o Studio.
- **Fundos temáticos** — motivos escuros para céu limpo, pouco nublado, encoberto, chuva, neve, trovoada e nevoeiro. Escolhe <code>auto</code>, <code>plain</code> ou <code>off</code>.
- **Sem chave API nem relatórios de utilização** — o Open-Meteo é gratuito e dispensa chave; o plugin não envia dados de utilização.

## 🌍 Oito idiomas

| Língua do Studio | README | Interface, frases do tempo, hora | Cidade na tecla |
|---|---|---|---|
| 简体中文 | [Documentação principal](../../README.md) | 简体中文 | Nome chinês canónico |
| 繁體中文 | [繁體中文](zh-HK.md) | 繁體中文 | Nome chinês canónico |
| English | [English](en.md) | English | Nome internacional em inglês |
| Deutsch | [Deutsch](de.md) | Deutsch | Nome internacional em inglês |
| Español | [Español](es.md) | Español | Nome internacional em inglês |
| Português (europeu) | esta página | Português | Nome internacional em inglês |
| 日本語 | [日本語](ja.md) | 日本語 | Nome internacional em inglês |
| 한국어 | [한국어](ko.md) | 한국어 | Nome internacional em inglês |

Cada língua tem capa, imagem de apresentação, oito amostras de teclas e README próprios. Os emblemas no topo ligam entre si e todos conduzem à documentação principal em chinês.

Os nomes de cidade seguem uma regra consistente: as interfaces chinesas mostram o nome chinês; as outras seis usam o alias internacional inglês já guardado na tabela offline. Rótulos, frases meteorológicas, formatos de hora e metadados do Studio estão localizados nas oito línguas. Os valores das amostras servem apenas para demonstrar a apresentação, não são leituras em tempo real.

## 🚀 Instalação

### Ulanzi Community Store

Depois de esta versão ser enviada e aprovada, procura **Yui Weather** no Ulanzi Deck Studio. Os textos e materiais da loja estão em [STORE-SUBMISSION.md](../../resources/STORE-SUBMISSION.md).

### Instalação manual a partir de um GitHub Release

~~~bash
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# Windows (Git Bash)
unzip -o "$ZIP" -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
# macOS
unzip -o "$ZIP" -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"
~~~

Também podes extrair o zip para a pasta de plugins do teu sistema e, em seguida, fechar totalmente o Ulanzi Deck Studio e voltar a abri-lo:

| Sistema | Pasta de plugins |
|---|---|
| Windows | <code>%APPDATA%\Ulanzi\UlanziDeck\Plugins\</code> |
| macOS | <code>~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/</code> |

> Requer **Windows 10+ / macOS 10.11+** e **Ulanzi Deck Studio ≥ 3.4.16**. Fecha o Studio antes de substituir os ficheiros. O pacote contém apenas ficheiros de execução e não substitui os teus <code>settings.json</code> nem <code>cache.json</code>; guarda-os ao atualizar manualmente.

## ⚙️ Definições

| Opção | Valores | Predefinição | Notas |
|---|---|---|---|
| Cidade | Pesquisa por nome chinês, pinyin, iniciais ou alias inglês | Beijing (uma tecla nova herda-o) | Sem resultado, podes escrever uma cidade personalizada. Guarda-se o nome canónico; a etiqueta segue a língua da interface. |
| Intervalo de atualização | 5 / 10 / 15 / 30 / 60 minutos | 15 minutos | Cada tecla tem o seu próprio temporizador. Intervalos curtos geram mais pedidos. |
| Unidade | °C / °F | °C | Conversão automática, mostrada em graus inteiros. |
| Mostrar cidade | Sim / Não | Sim | Quando oculta, a segunda linha mostra só o estado do tempo; a quebra de linhas continua ativa. |
| Fundo da tecla | Automático / Simples / Desligado | Automático | Automático escolhe a ilustração escura adequada ao tempo. |

As alterações aplicam-se imediatamente e são gravadas em <code>settings.json</code>. Não é preciso reiniciar o Studio.

### Isolamento entre teclas

- <code>settings.json</code> guarda cada tecla em <code>uuid___key___actionid</code>. A configuração global antiga fica como reserva <code>legacy</code>, pelo que atualizar não perde cidades. Só se escreve no disco quando um valor muda de facto.
- <code>cache.json</code> v2 usa <code>{ version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy? }</code>. A fotografia não depende da língua: contém números, código WMO, fuso horário, indicação dia/noite e hora de observação. Cada desenho traduz a frase, a cidade e a hora.
- Ao adicionar, reiniciar, voltar a selecionar, mudar de língua, restabelecer a ligação ou acordar da suspensão, a tecla pinta de imediato a sua própria fotografia, se existir. Se precisa de pedir dados decide-o o seu próprio intervalo. Uma resposta atrasada da cidade anterior é descartada e nunca contamina a cache da nova cidade.
- Se o pedido falhar, só se usa a fotografia dessa tecla e o painel marca-a como offline. A nova tentativa é automática com espera crescente; ao conseguir, a marca desaparece e grava-se uma fotografia nova. Uma tecla nova sem dados mostra «a carregar / sem dados» e nunca apresenta o tempo de outra cidade.
- A fotografia global antiga só é oferecida a teclas cuja cidade coincide. Ao remover uma tecla limpam-se temporizador, espera, estado em memória e cache.

## 🛠️ Desenvolvimento

~~~bash
npm install
npm run build          # gera índices e fundos e empacota dist/app.js
npm test               # bateria automática completa
npm run install:studio # instala no Ulanzi Deck Studio preservando os dados do utilizador
npm run screenshots    # 8 línguas × 8 cenas = 64 amostras SVG localizadas
npm run package        # empacota apenas os ficheiros de execução em dist/
~~~

A bateria tem **1.064 verificações**: smoke 113, configuração 40, cache 44, auditoria i18n 679, auditoria do pacote 19 e protocolo 169. Os testes de protocolo usam um servidor WebSocket que simula o Studio e um Open-Meteo falso: mudança a quente das oito línguas, cache por tecla, corrida ao mudar de cidade, falha de rede, espera crescente, 429, despertar, reconexão, reinício do processo e clear.

Os textos vivem nos oito dicionários de <code>src/i18n.mjs</code> e nas oito tabelas <code>S_*</code> de <code>inspector.js</code>. Os metadados do Studio são <code>en.json</code>, <code>zh_CN.json</code>, <code>zh_HK.json</code>, <code>de_DE.json</code>, <code>es_ES.json</code>, <code>pt_PT.json</code>, <code>ja_JP.json</code> e <code>ko_KR.json</code>. A árvore de pastas, a referência técnica e a tabela de protocolo estão na [documentação principal em chinês](../../README.md#-二次开发).

## ❓ Perguntas frequentes

<details>
<summary><b>Depois de mudar a língua do Studio, algumas teclas ou o painel ficam vazios</b></summary>

O Studio reinicia para aplicar a língua. Em algumas versões esse reinício automático corre contra a limpeza do processo antigo: os workers de plugins acabados de arrancar — tempo, moeda e outros — podem terminar todos ao mesmo tempo. Um processo não pode recuperar depois de ser encerrado. Fecha o Studio por completo (verifica a bandeja e que não resta nenhum <code>UlanziDeck</code>) e volta a abri-lo manualmente. Enquanto o nosso worker estiver vivo, esta versão repinta todas as teclas com a respetiva fotografia, sem cliques. O problema foi comunicado à Ulanzi para correção no controlador.

</details>

<details>
<summary><b>Uma tecla mostra «Sem dados» ou fica a carregar</b></summary>

Uma tecla nova ainda não tem fotografia e precisa de uma obtenção bem-sucedida ao Open-Meteo. Confirma que o Studio arrancou o worker do plugin e que há rede até ao Open-Meteo. O marcador é intencional: nunca se inventa o tempo de outra cidade.

</details>

<details>
<summary><b>O painel diz «Cache offline»</b></summary>

A última obtenção falhou ou está em pausa por HTTP 429, pelo que a tecla mostra a sua própria fotografia anterior. A nova tentativa é automática. As outras teclas mantêm o seu estado.

</details>

<details>
<summary><b>Porque alguns textos ocupam duas linhas e as cidades fora do chinês surgem em inglês?</b></summary>

A tecla mede apenas 256×256 píxeis. Se um texto não cabe de forma legível numa linha, é repartido por palavras em duas linhas, mantendo um tamanho confortável. A tabela offline guarda o nome chinês canónico, o pinyin e um alias internacional inglês: as interfaces chinesas usam chinês; as outras seis usam coerentemente o nome inglês. Rótulos, frases meteorológicas, formatos de hora e metadados do Studio estão nas oito línguas.

</details>

## 📄 Licença

[MIT](../../LICENSE) © 2026 Hirasawa_Yui
