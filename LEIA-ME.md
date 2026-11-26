# CarlitoOS: como ligar tudo

O sistema tem 4 partes:

| Parte | O que faz | Onde fica | Custo |
|---|---|---|---|
| **Painel** (pasta `docs`) | O app que a equipe usa no celular ou no PC | GitHub Pages | Grátis |
| **Banco** (pasta `supabase`) | Login, lista de conteúdos e arquivos | Supabase | Grátis |
| **Gerador** (pasta `servidor`) | Transforma cada conteúdo em vídeo animado | Servidor Oracle, o mesmo do robô | Grátis |
| **Box** (pasta `box`) | Baixa os vídeos e toca na TV, até sem internet | Box da TV | — |

Dá pra abrir o painel antes de configurar qualquer coisa: abra `docs/index.html` e ele entra em **modo demonstração**.

---

## 1. Supabase (uns 10 minutos)

1. Em **supabase.com**, crie um projeto novo com o nome `carlitoos` e a região **South America (São Paulo)**. Guarde a senha do banco.
2. Abra **SQL Editor** → **New query**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Vá em **Authentication** → **Sign In / Providers** e **desligue** "Allow new users to sign up". Assim, só entra quem você cadastrar.
4. Em **Authentication** → **Users** → **Add user**, crie o login de cada pessoa da equipe com e-mail e senha, marcando "Auto Confirm User".
5. Em **Project Settings** → **API**, anote três coisas:
   - **Project URL**: vai no painel, no box e no servidor;
   - **anon public**: vai no painel e no box. Essa pode aparecer, não tem problema;
   - **service_role**: vai **só** no servidor. É secreta, não mande pra ninguém.

## 2. Painel no GitHub Pages (uns 5 minutos)

1. No GitHub, crie um repositório **público** chamado `carlitoos` e suba esta pasta inteira. O repositório não tem nenhuma senha: as chaves secretas ficam só no servidor.
2. Edite `docs/config.js` e cole a **Project URL** e a **anon public**.
3. Vá em **Settings** → **Pages** → **Deploy from a branch**, escolha a branch `main`, a pasta `/docs` e clique em **Save**.
4. Em 1 ou 2 minutos o painel fica no ar em `https://SEU-USUARIO.github.io/carlitoos/`. Salve esse endereço na tela inicial do celular.

## 3. Gerador no servidor Oracle (uns 15 minutos)

Conectado no servidor por SSH:

```bash
git clone https://github.com/SEU-USUARIO/carlitoos.git ~/carlitoos
bash ~/carlitoos/servidor/install.sh
nano ~/carlitoos/servidor/.env
sudo systemctl restart carlitoos-gerador
journalctl -u carlitoos-gerador -f
```

- O `install.sh` gera um vídeo de teste no final. Se aparecer "Vídeo de teste", está tudo certo.
- No `.env`, cole a URL, a **service_role** e a chave do Claude.
- O último comando mostra o gerador trabalhando. Pra sair, aperte Ctrl+C.

**Convivência com o robô:** o gerador roda com prioridade mais baixa e fecha o navegador quando não tem nada pra fazer. Os dois cabem juntos na VM de 2 OCPU e 12 GB.

Pra atualizar depois: `cd ~/carlitoos && git pull && sudo systemctl restart carlitoos-gerador`

## 4. Chave do Claude (opcional)

Só é necessária pro botão **Pedir pra IA**. Os outros modelos funcionam sem ela.

1. Em **console.anthropic.com**, crie uma chave em **API Keys**.
2. Em **Billing**, coloque um crédito pequeno e **defina um limite de gasto mensal**.
3. Cole a chave no `.env` do servidor, em `ANTHROPIC_API_KEY`.

## 5. Box da TV (uns 5 minutos)

**No PC**, dentro da pasta do projeto:
```
scp -r box carlito@192.168.0.197:~/carlitoos-box
```

**No box** (`carlito@rk322x-box`):
```
bash ~/carlitoos-box/instalar.sh
```

Ele pergunta a URL do Supabase, a chave **anon public** e o nome da TV (`balcao` ou `expedicao`, conforme a tela **TVs** do painel). Depois disso:

- a TV confere o painel a cada 2 minutos e baixa só o que mudou;
- sem internet, a TV continua tocando o que já baixou;
- os vídeos que já estão rodando (vitrine, metas, almoço) continuam no fim de cada modo. Pra tirar, troque `VIDEOS_BASE=sim` por `nao` em `~/carlitoos-tv/tv.conf`;
- pra forçar um modo, roda `echo equipe > ~/carlitoos-tv/modo.txt`. Pra voltar ao automático, troca por `auto`;
- pra ver o que a TV está fazendo: `tail -f ~/carlitoos-tv/log.txt`.

---

## Como a equipe usa

- **Colocar na TV:** escolhe o modelo, sobe a foto, escreve duas linhas e escolhe o modo e as TVs. A prévia mostra exatamente como vai ficar. Em 2 a 5 minutos aparece na TV.
- **Pedir pra IA:** escreve o pedido, por exemplo "oferta do kit motor Scania por 4.990 até sexta", e a IA monta o slide.
- **Tocar num conteúdo** abre a edição: dá pra mudar os textos, desligar, definir até quando fica no ar ou apagar.
- **TVs:** mostra se cada TV está ligada e permite ajustar o horário do almoço.

## Se algo der errado

| Sintoma | O que fazer |
|---|---|
| Conteúdo fica muito tempo "Na fila" | O gerador está parado. No servidor: `sudo systemctl status carlitoos-gerador` |
| Aparece "Deu erro" | Toca no conteúdo pra ler o motivo, corrige e salva de novo |
| TV aparece "sem sinal" no painel | Box desligado ou sem internet. A TV continua tocando o que já tinha |
| Esqueceu a senha | No Supabase, em Authentication → Users, redefina |
