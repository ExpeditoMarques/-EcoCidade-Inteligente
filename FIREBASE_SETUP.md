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