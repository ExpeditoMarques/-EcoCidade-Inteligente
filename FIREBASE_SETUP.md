# Configuração e segurança do Firebase — EcoCidade Inteligente

O site utiliza Firebase Authentication e Cloud Firestore. Siga os passos abaixo para aplicar a política de segurança.

## 1. Authentication
1. Abra Firebase Console → Authentication → Sign-in method.
2. Habilite E-mail/senha.
3. Mantenha a verificação de e-mail obrigatória para envio e consulta de ocorrências compartilhadas.
4. Cadastre contas de teste e confirme os endereços de e-mail.

## 2. Municípios
A coleção `municipios` deve conter documentos com IDs estáveis e os campos `nome`, `uf` e `ativo` (booleano). O site lista apenas municípios ativos. O documento escolhido é salvo como `municipioId` no perfil do cidadão.

## 3. Publicar regras do Firestore
1. Abra Firebase Console → Firestore Database → Regras.
2. Copie integralmente o conteúdo de `firestore.rules`.
3. Confira se está no projeto `ecocidade-inteligente` e clique em Publicar.
4. Fazer commit do arquivo no GitHub não publica as regras no Firebase.

### Política de ocorrências
- Exige conta autenticada e e-mail confirmado para criar ocorrências.
- O perfil precisa ter `municipioId` válido e ativo.
- A ocorrência só pode ser criada para o município vinculado ao perfil.
- A leitura de cidadãos é limitada ao município do próprio perfil.
- Administradores municipais ficam limitados à atribuição em `adminAssignments/{uid}`.
- O administrador geral pode consultar todos os municípios.
- O autor pode excluir a própria ocorrência; administradores podem excluir conforme seu escopo.
- A administração só pode alterar o status e a data de atualização, sem reescrever o relato original.

### Perfil
O documento `perfis/{uid}` contém `nome`, `cidade`, `municipioId`, `email`, `fotoURL` e `atualizadoEm`. O cidadão pode ler e editar apenas o próprio perfil. O município precisa existir e estar ativo.

### Pontuação
A coleção `userStats` não aceita gravações do navegador. Os pontos atuais são demonstrativos e ficam no armazenamento local. Para ranking confiável, será necessário implementar validação em Cloud Functions ou outro backend confiável usando Firebase Admin SDK.

## 4. Publicar regras do Storage
1. Abra Firebase Console → Storage → Regras.
2. Copie integralmente o conteúdo de `storage.rules`.
3. Clique em Publicar.

As regras de `profile-photos/{uid}/{fileName}` limitam leitura e escrita ao dono da conta e ao administrador geral; uploads permitidos têm até 2 MB e tipos JPEG, PNG ou WebP. O formulário de ocorrência ainda não faz upload de fotos.

## 5. Administração municipal
- A atribuição fica em `adminAssignments/{uid}`.
- Convites ficam em `adminInvites/{token}`, expiram em 48 horas e são de uso único.
- Convites direcionados por e-mail só podem ser resgatados pela conta correspondente.
- Nunca compartilhe tokens de convite publicamente.

## 6. Checklist de validação após publicar as regras
1. Conta confirmada de Matões: selecionar Matões, consultar ocorrências e registrar uma ocorrência.
2. Conta confirmada de Parnarama: selecionar Parnarama e confirmar que não recebe relatos de Matões.
3. Tentar enviar ocorrência para município diferente do perfil: deve ser recusada pelo Firestore.
4. Conta não confirmada: não deve consultar nem criar ocorrências compartilhadas.
5. Administrador municipal: deve consultar e alterar status somente no município atribuído.
6. Administrador geral: deve consultar os dois municípios.
7. Tentar gravar `userStats` diretamente pelo navegador: deve ser recusado.
8. Tentar ler ou gravar foto de perfil de outra conta: deve ser recusado.

## 7. Cuidados
- Não publicar senhas, service-account JSON ou chaves privadas no GitHub.
- A chave pública de configuração Firebase não substitui as regras de segurança.
- Não usar o protótipo como canal oficial de emergência ou fiscalização.
- Fazer backup dos dados antes de mudanças estruturais.
- Regras no GitHub e regras efetivamente publicadas no Firebase são operações separadas.

## 8. Notificações push no celular (Firebase Cloud Messaging)

O site usa o Service Worker principal para o modo PWA/offline e um Service Worker separado em `fcm/firebase-messaging-sw.js` para receber push. A chave pública VAPID fica no código do site; ela não é uma chave privada.

### Preparar o Firebase
1. No Firebase Console, abra o projeto `ecocidade-inteligente` e acesse **Configurações do projeto → Cloud Messaging**.
2. Confira se a configuração de Web Push possui um par de chaves VAPID e se a chave pública corresponde à configurada no `index.html`. Se regenerar a chave, atualize somente a chave pública no site.
3. Confirme que o Cloud Messaging está habilitado para o projeto.
4. As Cloud Functions exigem que o projeto esteja no plano **Blaze (cobrança por uso)**. A ativação pode exigir cadastrar uma forma de pagamento; acompanhe os limites e custos no Console. Não publique credenciais de conta de serviço no GitHub.

### Implantar o envio seguro
1. Instale Node.js 20 e Firebase CLI em um computador com acesso ao projeto.
2. Na pasta do repositório, execute `firebase login` e selecione `ecocidade-inteligente` com `firebase use ecocidade-inteligente`.
3. Execute `cd functions`, depois `npm install`, e volte à raiz do projeto.
4. Execute `firebase deploy --only functions:sendOccurrencePush`.
5. Publique também as regras atualizadas de `firestore.rules` em Firestore Database → Regras (ou use `firebase deploy --only firestore:rules` se a CLI estiver configurada).

A função observa a criação de documentos em `notificacoes`, lê os tokens privados do destinatário e envia o push pelo Firebase Admin SDK. O navegador nunca recebe credenciais administrativas. Tokens inválidos são removidos automaticamente.

### Testar
1. Abra o site em HTTPS num Android com Chrome e entre com uma conta de cidadão verificada.
2. Na aba **Ocorrências**, toque em **Ativar avisos no celular** e permita notificações.
3. Instale/abra o PWA e confirme que o navegador mostra a permissão como permitida.
4. Feche o EcoCidade e, usando uma conta administrativa, altere o status de uma ocorrência vinculada à conta de teste.
5. O aparelho deve receber a notificação. Teste também com o site aberto.

**Limitações:** a entrega depende de conexão, permissão do sistema, suporte do navegador e configuração correta do Firebase. iPhone/iPad exigem versão e instalação de web app compatíveis com Web Push. A criação do código no GitHub não implanta a Cloud Function nem publica regras automaticamente.
