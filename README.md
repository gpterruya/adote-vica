# Adote Vi.Ca

Código do site [adotevica.com.br](https://adotevica.com.br): um site estático em [Astro](https://astro.build), na pasta `site/`, hospedado no **Firebase Hosting** (Google Cloud), com DNS na **Cloudflare**. Cada mudança juntada na `main` passa pelas verificações e é publicada automaticamente.

> **Histórico:** até 22/11/2026, o site era um WordPress com Elementor na Hostinger. Ele continua parado lá como reserva até o cancelamento do plano (seção 1.5, "Para voltar ao WordPress"). Em 6/12/2026, o código que era só do WordPress saiu deste repositório: o plugin `vica-custom`, os scripts de SVG, os arquivos do Docker e as instruções do ambiente local. Tudo continua no histórico do Git; o último commit que ainda tem esse código é o `39b8697`.

---

## Como o projeto está organizado

```text
~/adote-vica/                  ← dentro do Ubuntu (WSL2)
├── site/                      ← o site (seção 1)
├── .github/workflows/site.yml ← verifica e publica o site a cada push/pull request (seção 1.4)
├── .claude/launch.json        ← servidor de desenvolvimento para o painel de navegador do Claude
└── README.md
```

### Requisitos

- Windows com **WSL2** e a distro **Ubuntu** (`wsl --install -d Ubuntu`). O projeto fica **dentro do Ubuntu** (`~/adote-vica`), e não numa pasta do Windows (`C:\`, `D:\`), onde tudo fica bem mais lento.
- **Node 22**, instalado no Ubuntu em `~/.local/node`, sem sudo (seção 1.2).
- [VS Code](https://code.visualstudio.com/) com a extensão **WSL** (`ms-vscode-remote.remote-wsl`), para abrir a pasta `~/adote-vica` direto do Ubuntu.

> Os comandos deste README são rodados no **terminal do Ubuntu**, a partir de `~/adote-vica`, e não no PowerShell.

### Credenciais do GitHub no Ubuntu

Para o `git push` funcionar de dentro do Ubuntu, reaproveite o gerenciador de credenciais do Git for Windows:

```bash
git config --global credential.helper "/mnt/c/Program\ Files/Git/mingw64/bin/git-credential-manager.exe"
```

---

## 1. O site (Astro)

A página inicial foi reconstruída em código na pasta `site/`, com o mesmo visual, os mesmos textos e as mesmas regras do site em WordPress. Assim o site deixou de depender do Elementor (edição visual), do Duplicator (trazer a produção para a máquina) e do upload de zip, e passou a ser publicado automaticamente.

**Situação:** no ar em `https://adotevica.com.br` desde **22/11/2026**, servido pelo Firebase Hosting. O `www` redireciona para o endereço sem `www`.

### 1.1 Como está organizado

```text
site/
├── src/
│   ├── pages/index.astro         ← página inicial (só monta as seções na ordem)
│   ├── pages/404.astro           ← página "não encontrada"
│   ├── pages/sitemap_index.xml.ts← sitemap no mesmo endereço do Yoast
│   ├── components/*.astro        ← uma seção por arquivo: Hero, QuemAdota, Diferenciais,
│   │                               Processo, ImportanteSaber, Protocolos, Custos,
│   │                               Compromissos, Parceiros, NaMidia, Faq,
│   │                               ProntoParaAdotar, Rodape
│   ├── layouts/Base.astro        ← <head> (SEO, Tag Manager, ícones) e botão de telefone
│   ├── data/site.ts              ← título, descrição, telefone, endereço, IDs do Google
│   ├── data/fotos.mjs            ← fotos com várias larguras (srcset), ver 7.3
│   └── styles/global.css         ← fontes, cores, botões e regras comuns
├── originais/                    ← fotos e fontes em tamanho original (NÃO publicadas)
├── public/                       ← arquivos copiados como estão
│   ├── img/                      ← imagens; as fotos grandes em várias larguras (*-400.webp…)
│   ├── fonts/                    ← TT Hazelnuts e Intro Script em WOFF2, só com os caracteres usados
│   └── robots.txt
├── firebase.json                 ← Firebase Hosting: cache, redirecionamentos, cabeçalhos
└── scripts/
    ├── verificar.mjs             ← regras que bloqueiam a publicação (7.4)
    ├── capturas.mjs              ← capturas de tela em 6 tamanhos de tela
    ├── otimizar-midia.mjs        ← gera as fotos leves e as fontes WOFF2 (`npm run midia`)
    ├── converter-webp.mjs        ← converte PNG/JPG para WebP
    └── comparar.js               ← compara medidas com o site antigo (migração)
```

Cada seção tem o texto no próprio arquivo, em HTML simples, e o CSS logo abaixo, no bloco `<style>` (vale só para aquela seção). Os breakpoints são os mesmos do Elementor: celular até 767px, tablet de 768 a 1024px, computador a partir de 1025px.

As seções que no Elementor existiam duas vezes (uma para computador e outra para tablet/celular: "Quem adota muda vidas" e "ONGs e protetores parceiros") agora são **uma só**, e o CSS reorganiza a ordem dos blocos. Um texto não pode mais ficar diferente entre os aparelhos.

Os atributos `data-ref="…"` são os IDs dos elementos do Elementor equivalentes. Servem para comparar medidas com o site antigo durante a migração e podem ser removidos depois.

### 1.2 Rodar localmente

O Node 22 está instalado no Ubuntu, em `~/.local/node` (sem sudo). Para usar no terminal:

```bash
export PATH="$HOME/.local/node/bin:$PATH"
```

```bash
cd ~/adote-vica/site && npm install
```

```bash
npm run dev
```

O site abre em `http://localhost:4321` e se atualiza sozinho a cada arquivo salvo. Não precisa de Docker nem de banco de dados.

Para gerar a versão final e rodar as verificações (o mesmo que o GitHub faz):

```bash
npm run build && npm run check
```

### 1.3 Mudar um texto, uma imagem ou o telefone

| O que | Onde |
|---|---|
| Texto de uma seção | `site/src/components/<Seção>.astro` |
| Telefone, endereço, título e descrição do Google | `site/src/data/site.ts` (vale para o site inteiro) |
| Perguntas frequentes | `site/src/components/Faq.astro` (lista no topo do arquivo) |
| Reportagens "Na mídia" | `site/src/components/NaMidia.astro` (lista no topo do arquivo) |
| Imagem pequena (ícone, logo, enfeite) | coloque em `site/public/img/` e use `/img/nome.webp` |
| Foto grande, ou trocar uma das fotos atuais | ver "Fotos e fontes leves", logo abaixo |

#### Fotos e fontes leves

O Firebase Hosting tem uma cota gratuita de transferência de **360 MB por dia**. Desde 29/11/2026, o projeto está no plano Blaze (seção 1.5, "Plano e custos"): o que passar da cota é cobrado, mas o site não sai mais do ar. Manter o site leve faz o gasto ficar em zero ou perto disso. Por isso:

- **Fotos grandes** são publicadas em várias larguras, e cada aparelho baixa só a de que precisa (`srcset`). O original fica em `site/originais/img/`, que não é publicado. As larguras de cada foto estão em `site/src/data/fotos.mjs`, e no componente a foto é usada assim:

  ```astro
  <img {...foto('2.webp')} sizes="(max-width: 767px) calc(100vw - 80px), 390px" alt="…" width="800" height="534" loading="lazy" />
  ```

  `sizes` diz ao navegador a largura em que a foto aparece em cada tamanho de tela.
- **Fontes** são publicadas em WOFF2, só com os caracteres do português (letras acentuadas, aspas e travessões tipográficos, ª/º). Os originais `.ttf` ficam em `site/originais/fonts/`.

Para trocar ou incluir uma foto grande:

1. Coloque o original em `site/originais/img/`, com o mesmo nome para substituir uma foto.
2. Se for uma foto nova, acrescente o nome e as larguras em `site/src/data/fotos.mjs`.
3. Rode `npm run midia`. Ele gera `site/public/img/<nome>-<largura>.webp` e mostra o peso de cada versão.
4. No componente, use `{...foto('<nome>.webp')}` com um `sizes` adequado.

A verificação (`npm run check`) confere que todas as versões citadas nos `srcset` existem. Em 29/11/2026, depois desta otimização, uma primeira visita completa pesava cerca de 660 KB no celular e 735 KB no computador; antes, eram cerca de 1,5 MB.

Ao colar texto vindo de e-mail ou documento, confira que não vieram aspas curvas ou espaços estranhos. Não use `R$`: a verificação bloqueia a publicação (ver "Valores de serviços", seção 1.3).

#### Vocabulário: "transferência de guarda", não "adoção"

Desde dez./2026, o texto do site não usa "adoção", "adotar" nem "adotante". O nome **Adote Vi.Ca** continua como está. Ao escrever um texto novo, use:

| Em vez de | Use |
|---|---|
| adoção (processo, documento, taxa) | **transferência de guarda** |
| adoção (sentido afetivo) | **novo lar** / **acolhimento** |
| adotar | **acolher** / **levar para casa** |
| adotante(s) | **tutor(es)** |
| Termo de Adoção | **Termo de Transferência de Guarda Responsável** |
| Quem adota muda vidas | **Quem acolhe muda vidas** |

Exceções: o nome **Adote Vi.Ca** e os títulos das reportagens em "Na mídia", que são de outros veículos e ficam como foram publicados.

#### ⚠️ Valores de serviços: proibido divulgar

Por orientação do jurídico (Ferraz de Camargo Advogados, outubro de 2026), em atendimento ao **Código de Ética Veterinária**, o site **não pode mostrar valores** de consultas, castrações, taxa de transferência de guarda ou outros procedimentos médico-veterinários. Isso vale também para texto oculto, porque o Google e qualquer pessoa leem o código da página. Antes da mudança, o jurídico registrou o site como estava no **Verifact** (relatório `registro_6ac93ce86336dcf9.pdf`), que deve ficar arquivado pela empresa.

Onde isso aparece no site:

| Onde | Texto | Arquivo |
|---|---|---|
| "Importante saber", 3º aviso | Em atendimento ao Código de Ética Veterinária, não divulgamos os valores de consultas, castrações ou outros procedimentos médico veterinários. | `site/src/components/ImportanteSaber.astro` |
| "Custos e transparência", cartão da esquerda | **Custos Diretos – Responsabilidade do Tutor**: *Taxa de Transferência de Guarda* (só a lista do que inclui) e *Custos da Castração* ("Entre em contato conosco para informações sobre valores: (11) 3885-0749.") | `site/src/components/Custos.astro` |
| Faixa azul | "Valores refletem protocolos clínicos reais…" (sem valor nenhum) | `site/src/components/Compromissos.astro` |

O antigo bloco "Valores de referência", com R$ 855, R$ 2.750 e um cartão oculto de R$ 780, foi excluído e não existe no site novo.

**A verificação automática bloqueia a publicação** se aparecer `R$` seguido de número em qualquer arquivo do site (`site/scripts/verificar.mjs`, regra 1). Se algum dia valores voltarem a ser permitidos, essa regra precisa ser revista junto.

#### Telefones de contato

O site tem um único telefone, o fixo **(11) 3885-0749**, definido em `site/src/data/site.ts` (`telefone`). Trocar ali muda todos os lugares de uma vez:

- rodapé (`Rodape.astro`);
- botão flutuante de telefone (`layouts/Base.astro`);
- cartão "Custos da Castração" (`Custos.astro`);
- página 404 (`pages/404.astro`);
- dados estruturados que o Google lê.

A verificação automática bloqueia a publicação se o link `tel:+551138850749` sumir da página; ao trocar o número, atualize também essa regra em `site/scripts/verificar.mjs`.

Em novembro de 2026, um WhatsApp ((11) 95808-3658) entrou no rodapé do site antigo e foi removido dias depois. O domínio não tem e-mail: nunca houve endereço `@adotevica.com.br`.

### 1.4 Verificações automáticas (GitHub Actions)

A cada push na `main` e a cada pull request que mexa em `site/`, o GitHub roda `.github/workflows/site.yml`:

1. **Gera o site** (`npm run build`).
2. **Verifica** (`scripts/verificar.mjs`). Qualquer erro bloqueia:
   - valor em reais (`R$ 123`) em qualquer arquivo — exigência do jurídico;
   - página sem exatamente um `<h1>`, sem `<title>`, sem descrição ou sem `canonical`;
   - Google Tag Manager (`GTM-5QDXJBK2`) ou verificação do Search Console ausentes;
   - link de telefone `(11) 3885-0749` ausente;
   - imagem sem `alt`, link interno quebrado ou âncora (`#contato`, `#compromissos`) inexistente.
3. **Tira capturas de tela** da página inteira em celular (375 e 740 deitado), tablet (768 e 1024 deitado), notebook (1366) e computador (1440), e falha se aparecer **rolagem horizontal** em algum deles. As capturas ficam para download por 14 dias na execução (aba *Actions* → execução → *Artifacts* → `capturas`).
4. **Publica no Firebase Hosting**, só se os passos anteriores passarem:
   - **pull request:** uma prévia num endereço temporário (válido por 7 dias), que o GitHub comenta no próprio pull request;
   - **push na `main`:** o site oficial.

   A autenticação no Google Cloud é sem chave (Workload Identity Federation, seção 1.5 B). Enquanto as variáveis `FIREBASE_PROJECT_ID`, `GCP_WIF_PROVIDER` e `GCP_SERVICE_ACCOUNT` não existirem no repositório, este passo é pulado e só as verificações rodam.

Localmente, as capturas precisam de bibliotecas do sistema que pedem senha de administrador, uma vez só: `sudo npx playwright install-deps chromium` dentro de `site/`. Depois: `npm run preview` em um terminal e `node scripts/capturas.mjs` em outro.

### 1.5 Hospedagem (Firebase Hosting, Google Cloud) — como está configurada

Os passos A a D abaixo já foram feitos em 22/11/2026. Ficam registrados aqui para consulta, ou para refazer tudo num projeto novo.

| Item | Valor |
|---|---|
| Projeto Firebase / Google Cloud | `adote-vica`, plano **Blaze** (pago por uso) desde 29/11/2026 |
| Orçamento | R$ 50/mês, **somente alertas** por e-mail em 50%, 90% e 100% (ver "Plano e custos") |
| Endereço do Firebase | `https://adote-vica.web.app` |
| Conta de serviço que publica | `github-deploy@adote-vica.iam.gserviceaccount.com` (sem chave, passo B) |
| Variáveis no GitHub (*Settings → Secrets and variables → Actions → Variables*) | `FIREBASE_PROJECT_ID`, `GCP_SERVICE_ACCOUNT`, `GCP_WIF_PROVIDER` |

O site é hospedado no **Firebase Hosting**, o serviço de sites estáticos do Google Cloud. Todo projeto Firebase é um projeto do Google Cloud, aparece no mesmo console e na mesma conta de cobrança. O HTTPS do domínio é emitido automaticamente.

#### Plano e custos

- **Por que o Blaze:** em 29/11/2026, o Firebase avisou que o projeto estava perto de um limite do plano gratuito (Spark). No Spark, ao atingir a cota de transferência (360 MB por dia), o site **sai do ar até o dia seguinte**. No Blaze, a cota gratuita é a mesma (10 GB de armazenamento e 360 MB de transferência por dia). Só o que passar dela é cobrado, cerca de US$ 0,15 por GB, e o site continua no ar.
- **Orçamento:** em **Google Cloud Console → Faturamento → Orçamentos e alertas**, há um orçamento mensal de **R$ 50** só para o projeto `adote-vica`, do tipo **"Somente alertas"**. Ele manda e-mail aos administradores do faturamento quando o gasto real passa de 50%, 90% e 100% (R$ 25, R$ 45 e R$ 50).
- **Não use "Aplicação do limite de gastos"** nesse orçamento. Essa opção pausa os serviços ao atingir o valor e tiraria o site do ar, que é o que o Blaze evita.
- **Gasto esperado:** zero ou perto disso. Depois da otimização das fotos e fontes (seção 1.3), uma primeira visita pesa cerca de 700 KB, e a cota gratuita comporta cerca de 500 visitas novas por dia; visitas repetidas pesam bem menos. Um alerta indica um mês fora do normal, por exemplo uma campanha de anúncios.
- **Onde acompanhar:** no Firebase, **Hosting → Uso** mostra o armazenamento e a transferência por dia.

Feitos uma vez:

**A. Criar o projeto**

1. Em [console.firebase.google.com](https://console.firebase.google.com) → **Criar um projeto**. Pode ser um projeto novo ou um projeto do Google Cloud que já exista.
2. Desligue o Google Analytics: o site já usa o Tag Manager.
3. Anote o **ID do projeto**, que aparece abaixo do nome (por exemplo, `adote-vica-1a2b3`).
4. No menu **Hosting** → **Vamos começar** → avance as telas sem rodar os comandos: a publicação é feita pelo GitHub.

**B. Dar ao GitHub permissão para publicar (sem chave)**

O GitHub não usa chave de conta de serviço. Organizações novas no Google Cloud bloqueiam a criação de chaves (política `iam.disableServiceAccountKeyCreation`), e é melhor que continue assim. Em vez de chave, o site usa **Workload Identity Federation**: a cada execução, o GitHub prova ao Google que é o repositório `gpterruya/adote-vica` e recebe um acesso temporário à conta de serviço `github-deploy`. Não há chave para vazar nem segredo guardado no GitHub.

1. No [Google Cloud Console](https://console.cloud.google.com), com o projeto do passo A selecionado, abra o **Cloud Shell**: o ícone `>_` no canto superior direito. É um terminal no navegador, já autenticado na sua conta.
2. Cole o bloco abaixo, trocando só o ID do projeto na primeira linha. Ele pode ser rodado de novo sem problema: o que já existir é mantido.

   ```bash
   PROJETO=adote-vica-1a2b3            # ← o ID do projeto (passo A.3)
   REPO=gpterruya/adote-vica
   NUMERO=$(gcloud projects describe "$PROJETO" --format='value(projectNumber)')
   CONTA="github-deploy@$PROJETO.iam.gserviceaccount.com"

   gcloud services enable iamcredentials.googleapis.com sts.googleapis.com \
     firebasehosting.googleapis.com --project "$PROJETO"

   # conta de serviço que publica o site, com só os papéis necessários
   gcloud iam service-accounts create github-deploy --project "$PROJETO" \
     --display-name "GitHub: publica o site" 2>/dev/null || true
   for PAPEL in roles/firebasehosting.admin roles/serviceusage.apiKeysViewer \
                roles/run.viewer roles/serviceusage.serviceUsageConsumer; do
     gcloud projects add-iam-policy-binding "$PROJETO" --condition=None \
       --member "serviceAccount:$CONTA" --role "$PAPEL" >/dev/null
   done

   # "pool" de identidades do GitHub, aceitando só este repositório
   gcloud iam workload-identity-pools create github --project "$PROJETO" \
     --location global --display-name "GitHub" 2>/dev/null || true
   gcloud iam workload-identity-pools providers create-oidc adote-vica \
     --project "$PROJETO" --location global --workload-identity-pool github \
     --display-name "adote-vica" \
     --issuer-uri "https://token.actions.githubusercontent.com" \
     --attribute-mapping "google.subject=assertion.sub,attribute.repository=assertion.repository" \
     --attribute-condition "assertion.repository == '$REPO'" 2>/dev/null || true

   # o repositório pode agir como a conta de serviço
   gcloud iam service-accounts add-iam-policy-binding "$CONTA" --project "$PROJETO" \
     --role roles/iam.workloadIdentityUser \
     --member "principalSet://iam.googleapis.com/projects/$NUMERO/locations/global/workloadIdentityPools/github/attribute.repository/$REPO" >/dev/null

   echo "FIREBASE_PROJECT_ID = $PROJETO"
   echo "GCP_SERVICE_ACCOUNT = $CONTA"
   echo "GCP_WIF_PROVIDER    = projects/$NUMERO/locations/global/workloadIdentityPools/github/providers/adote-vica"
   ```

3. No GitHub, em **Settings** → **Secrets and variables** → **Actions** → aba **Variables** → **New repository variable**, crie as três variáveis com os valores impressos no fim do bloco: `FIREBASE_PROJECT_ID`, `GCP_SERVICE_ACCOUNT` e `GCP_WIF_PROVIDER`. São identificadores, não senhas: sozinhos não dão acesso a nada. Por isso ficam em *Variables*, não em *Secrets*.

Se você chegou a criar a conta `github-deploy` pelo console antes, o bloco aproveita a conta existente. Nenhuma chave foi criada, porque a política bloqueou.

**C. Conferir e publicar**

1. Abra um pull request que mexa em `site/`, ou rode de novo as verificações de um pull request aberto (**Actions** → execução → **Re-run all jobs**). O GitHub comenta no pull request um endereço de prévia (`…--pr-N-….web.app`).
2. Confira a prévia em celular, tablet e computador.
3. Junte o pull request na `main`. O site oficial vai para `https://<ID-do-projeto>.web.app`, ainda sem o domínio.

**D. Domínio e DNS**

Configuração em vigor no **DNS da Cloudflare**, com o proxy **desligado** (nuvem cinza, "DNS only") em todos os registros. Com a nuvem laranja, o Firebase não consegue emitir nem renovar o certificado HTTPS.

| Tipo | Nome | Valor | Para quê |
|---|---|---|---|
| A | `adotevica.com.br` | `199.36.158.100` | servidor do Firebase Hosting |
| TXT | `adotevica.com.br` | `hosting-site=adote-vica` | prova ao Firebase que o domínio é nosso; **não apagar** |
| CNAME | `www` | `adote-vica.web.app` | o Firebase redireciona o `www` para `adotevica.com.br` |

O domínio não tem registros de e-mail (MX): nunca houve e-mail `@adotevica.com.br`.

No Firebase (**Hosting** → **Domínios**):

| Domínio | Modo |
|---|---|
| `adotevica.com.br` | **Veicular tráfego a partir deste domínio** (mostra o site) |
| `www.adotevica.com.br` | **Redirecionar** para `adotevica.com.br` |

Cuidados que ficaram da troca:

- **Não marque o domínio principal para redirecionar para o `www`.** O endereço oficial do site, inclusive para o Google (`canonical`, sitemap e Search Console), é **sem** `www`.
- **O `www` precisa ser CNAME para `adote-vica.web.app`**, e não para `adotevica.com.br`. Senão o Firebase não reconhece o `www` e não emite o certificado dele.
- Depois de criar ou mudar o TXT, o Firebase pode levar **até 30 minutos** para enxergar a mudança: a Cloudflare manda guardar um "não existe" por esse tempo. Espere e clique em **Verificar** de novo.
- Na troca, o certificado do domínio principal saiu em 3 minutos e o do `www` em 7. Até o certificado sair, o endereço mostra erro de certificado.

**Para voltar ao WordPress** (enquanto a Hostinger não for cancelada): na Cloudflare, troque o registro **A** de `adotevica.com.br` para `45.132.157.101` (Hostinger) e mantenha o TXT. O WordPress volta a responder em poucos minutos.

**Google Search Console:** nada mudou com a troca (mesmo domínio, mesma meta tag, mesmo `sitemap_index.xml`). Depois de mudanças importantes, peça a indexação da página inicial (seção 2).

Publicar é só juntar na `main`: o GitHub gera, verifica e publica em cerca de 1 minuto. Se alguma verificação falhar, nada é publicado e o site continua na versão anterior.

**Para desfazer uma publicação:** Firebase → **Hosting** → **Histórico de versões** → versão anterior → **Reverter**.

### 1.6 Migração do WordPress (histórico)

- Até 22/11/2026, o site era um WordPress com Elementor na Hostinger, com uma cópia local em Docker (restaurada pelo Duplicator) e um plugin próprio, o `vica-custom`, com ajustes de CSS, SVGs otimizados e a página 404. A página foi reconstruída em Astro com o mesmo visual. As medidas de cada bloco foram comparadas com as do Elementor (`site/scripts/comparar.js` e atributos `data-ref`, que guardam os IDs dos elementos do Elementor).
- **Não há mais editor visual.** Textos e layout são alterados nos arquivos (seção 1.3) e publicados com push. O Git é a fonte da verdade, então não é preciso trazer nada da produção para a máquina.
- Em 6/12/2026, o código que era só do WordPress saiu do repositório: `plugins/vica-custom/`, `tools/svg/`, `Dockerfile`, `docker-compose.yml` e as seções de instalação e uso do WordPress neste README. Para consultar, use o histórico do Git, por exemplo `git show 39b8697:README.md` ou `git checkout 39b8697 -- plugins/`.
- **Formulários, blog ou área de login** não existem hoje no site. Se um dia forem necessários, dá para acrescentá-los ao Astro, ou usar um editor simples que grava no Git (Decap CMS, Pages CMS).

---

## 2. Google Search Console

O site está cadastrado no [Google Search Console](https://search.google.com/search-console), onde dá para ver como ele aparece na busca do Google e pedir que o Google leia uma página de novo.

| Item | Configuração |
|---|---|
| Propriedade | Prefixo de URL: `https://adotevica.com.br/` |
| Verificação | Meta tag `google-site-verification`. No site atual, o código fica em `site/src/data/site.ts` (`googleSiteVerification`). No WordPress, era inserida pelo Yoast. |
| Sitemap enviado | `sitemap_index.xml`, no mesmo endereço do Yoast. Hoje é gerado por `site/src/pages/sitemap_index.xml.ts` e lista só a página inicial. |

> ⚠️ **Não apague o código de verificação.** O Google confere a tag de tempos em tempos; se ela sumir, a propriedade deixa de estar verificada e os relatórios param de ser atualizados. A verificação automática do GitHub (seção 1.4) bloqueia a publicação se a tag faltar.

Para conferir se a tag está no ar:

```bash
curl -s https://adotevica.com.br/ | grep -o '<meta name="google-site-verification"[^>]*>'
```

### Título da página inicial no Google

O título que aparece na aba do navegador, no Google e na prévia de links (WhatsApp, redes) **não é** o título do topo da página.

| Onde aparece | Valor atual | Onde editar (site atual) |
|---|---|---|
| `<title>`, `og:title` e dados estruturados | Adote Vi.Ca - Centro de Reabilitação e Transferência de Guarda Responsável | `site/src/data/site.ts`, campo `titulo` |
| Meta descrição (texto cinza no Google) | Somos uma empresa privada com o objetivo de conectar animais resgatados… | `site/src/data/site.ts`, campo `descricao` |
| H1 (título visível no topo) | Adote Vi.Ca — Centro de REABILITAÇÃO e Transferência de Guarda | `site/src/components/Hero.astro` |

No WordPress (legado), o título vinha do quadro **Yoast SEO** da página inicial, e o H1, do Elementor. Depois de publicar uma mudança, confira:

```bash
curl -s https://adotevica.com.br/ | grep -o '<title>[^<]*</title>'
```

Prévias de links já compartilhados podem continuar antigas por um tempo (o WhatsApp guarda a prévia em cache).

### Depois de mudar um conteúdo importante

O Google pode continuar mostrando o texto antigo nos resultados por dias. Para acelerar:

1. No Search Console, use **Inspecionar URL** (barra do topo) com `https://adotevica.com.br/`.
2. Clique em **Solicitar indexação** e espere a confirmação.
3. Para acompanhar, veja o campo **Último rastreamento** na mesma inspeção, ou pesquise no Google por `site:adotevica.com.br <trecho removido>`.

Se depois de uma semana o resultado ainda mostrar o texto antigo, peça a remoção em **Remoções → Remoções de conteúdo desatualizado**.

**Como saber se o Google já leu a versão nova:** na mesma inspeção, abra **Indexação das páginas** e compare a data e a hora do **Último rastreamento** com a hora em que a mudança foi publicada. O horário da publicação está na execução do workflow, em *Actions*, na `main`. Se o rastreamento for anterior, o Google ainda guarda a versão antiga. Para ter certeza, clique em **Ver a página rastreada** e confira o `<title>` no HTML que o Google guardou. Não peça a indexação de novo enquanto espera: o Google limita os pedidos por dia, e repetir não acelera.

Exemplo (5/12/2026): o texto com "transferência de guarda" (seção 1.3) foi publicado no início da tarde, e a indexação foi pedida logo depois. A inspeção mostrava "O URL está no Google", mas o último rastreamento era das 13:08, anterior à publicação, e a página rastreada ainda tinha o título "…Centro de Reabilitação e Adoção Responsável". Era só esperar o próximo rastreamento. Numa nova conferência no mesmo dia, horas depois do pedido, o rastreamento continuava o das 13:08, o que é normal: o pedido fica numa fila que leva de algumas horas a poucos dias.

**"Erro temporário de processamento" no campo Sitemaps da Inspeção de URL:** na conferência de 5/12/2026, esse campo, que antes mostrava `https://adotevica.com.br/sitemap_index.xml`, passou a mostrar essa mensagem. No relatório **Sitemaps** (menu lateral), o sitemap continuava **Processado**, com 1 página encontrada e última leitura em 3/12. Era só uma falha momentânea na tela de inspeção, sem nada a corrigir. Só investigue se o próprio relatório **Sitemaps** mostrar erro.

### Conferência pelo Claude (navegador do app)

O Search Console não tem conector para o Claude. Para o Claude conferir os relatórios, o Search Console é aberto no **painel de navegador do app do Claude** e **o próprio Gabriel faz o login**, com a conta Google dele que tem acesso à propriedade. O Claude não digita senha nem código.

- Com o login feito, o Claude consegue ler a **Visão geral**, a **Inspeção de URL**, as **Páginas** e os **Sitemaps**. Ele só lê.
- O login fica salvo nesse painel e dá acesso à conta Google inteira naquele navegador, não só ao Search Console. **Para tirar o acesso**, saia da conta nesse painel (ícone da conta → *Sair*).
- Alternativa, se um dia o Search Console for acompanhado com frequência: dar à conta de serviço `github-deploy@adote-vica.iam.gserviceaccount.com` permissão **Restrita**, que só permite ler, e consultar a API do Search Console por um workflow do GitHub, sem senha. Ainda não foi feito.

Situação em 5/12/2026: 7.427 cliques vindos da busca nos 3 meses anteriores; 2 páginas indexadas (a página inicial e uma variação dela) e 14 não indexadas, todas endereços antigos do WordPress (ver "E-mail 'Novos motivos impedem…'", mais abaixo).

### Para mudar a verificação ou o sitemap

- **Outra conta precisa de acesso:** em **Configurações → Usuários e permissões**, adicione o e-mail. Não é preciso verificar de novo.
- **Trocar para uma propriedade de domínio** (cobre `http`, `https` e `www` de uma vez): crie uma propriedade do tipo **Domínio** (`adotevica.com.br`) e verifique com o registro **TXT** que o Google indicar, adicionado no **DNS da Cloudflare**.
- **O site ganhar páginas novas:** acrescente o endereço à lista `paginas` em `site/src/pages/sitemap_index.xml.ts`. Não é preciso reenviar o sitemap.

### E-mail "Novos motivos impedem que as páginas sejam indexadas"

Esse e-mail chegou em 30/11/2026, uma semana depois da troca do WordPress pelo site estático. Em **Indexação → Páginas → "Por que as páginas não foram indexadas"**, havia:

| Motivo | Endereços | Situação |
|---|---|---|
| Não encontrado (404) | `/wp-login.php?action=lostpassword`, `/wp-*.php`, `/e-floating-buttons/telefone/`, `/wp-includes/js/wp-emoji-release.min.js`, `/wp-content/uploads/sb-instagram-feed-images/` | Partes internas do WordPress, do Elementor e do plugin do Instagram, que não existem no site novo. O 404 é a resposta correta. |
| Excluída pela tag "noindex" | `/wp-admin/admin.php?page=sbi-feed-builder` e `/wp-login.php?redirect_to=…` | Painel do WordPress, já marcado para não indexar desde set./2026. |
| Página com redirecionamento | `www` e/ou `http://` | Redirecionam para `https://adotevica.com.br/`, que é o comportamento certo (seção 1.5). |
| Página alternativa com tag canônica adequada, Rastreada mas não indexada, Bloqueada por outro 4xx | poucos endereços antigos ou com parâmetros (`/?…`) | Decisão do Google ou herança do WordPress, sem efeito no site. |

A página inicial continuava indexada: em **Inspeção de URL**, com `https://adotevica.com.br/`, aparecia "O URL está no Google". **Nada precisou ser corrigido.**

Se o e-mail voltar:

1. Confira a **Inspeção de URL** da página inicial. Se não aparecer "O URL está no Google", o problema é real.
2. Em **Indexação → Páginas**, abra os motivos cuja **Tendência** subiu e veja os **Exemplos**.
3. Endereços com `wp-` ou `/e-floating-buttons/`, ou de plugins do WordPress: **deixe como estão**. O Google os remove do relatório sozinho em algumas semanas, sem precisar clicar em "Validar correção".
4. **Não redirecione esses endereços para a página inicial.** O Google trata esse redirecionamento como um "404 disfarçado" (soft 404), e o 404 deixa claro que eles não existem mais. Só vale criar redirecionamento (em `site/firebase.json`, `redirects`) para um endereço antigo que tenha um equivalente real no site novo, por exemplo uma imagem que ainda recebe visitas.
5. Motivos que indicam **problema real** e precisam de correção: "Erro de servidor (5xx)", "Bloqueada pelo robots.txt", ou "Excluída pela tag noindex" em um endereço do site novo.

---

## Problemas comuns

| Sintoma | Causa provável / solução |
|---|---|
| `npm: command not found` ou `node: command not found` no Ubuntu | O Node está em `~/.local/node`. Rode `export PATH="$HOME/.local/node/bin:$PATH"` (seção 1.2). |
| Tudo muito lento (`npm install`, `npm run dev`) | O projeto está numa pasta do Windows (`/mnt/c`, `/mnt/d`). Ele precisa ficar em `~/adote-vica`, dentro do Ubuntu. |
| `npm run check` falha com "valor em reais encontrado" | Algum texto tem `R$` seguido de número. É proibido pelo jurídico; ver "Valores de serviços" (seção 1.3). |
| `npm run check` falha com "imagem do srcset não existe" | Uma foto foi incluída em `src/data/fotos.mjs` sem rodar `npm run midia` (seção 1.3, "Fotos e fontes leves"). |
| `node scripts/capturas.mjs` falha no Ubuntu pedindo bibliotecas | Falta instalar as dependências do navegador, uma vez só: `sudo npx playwright install-deps chromium` dentro de `site/` (seção 1.4). No GitHub isso é automático. |
| A prévia de um pull request não aparece | A publicação depende das variáveis `FIREBASE_PROJECT_ID`, `GCP_WIF_PROVIDER` e `GCP_SERVICE_ACCOUNT` no repositório (seção 1.5 B). Veja a execução em *Actions*. |
| O site mudou, mas o navegador mostra a versão antiga | Cache: páginas por 5 minutos, imagens e fontes por 30 dias. Recarregue com `Ctrl+F5`. Para forçar uma imagem nova para todos, troque o nome do arquivo. |
| `adotevica.com.br` com erro de certificado ou "Site Not Found" | DNS ou domínio no Firebase. Confira a seção 1.5 D: proxy da Cloudflare desligado, `www` como CNAME para `adote-vica.web.app` e o domínio principal em "Veicular tráfego". |
| Search Console diz que a propriedade não está mais verificada | O código de verificação saiu da página. Ele fica em `site/src/data/site.ts` (`googleSiteVerification`), e a verificação automática bloqueia a publicação se ele faltar (seção 2). |
