# 🌿 EcoCidade Inteligente

**Tecnologia que cuida do planeta.**

O EcoCidade Inteligente é um protótipo de plataforma web comunitária para educação ambiental, registro de ocorrências e acompanhamento de informações por município.

## Funcionalidades atuais
- Central do cidadão e seleção de município.
- Registro de ocorrências ambientais no Cloud Firestore.
- Consulta de ocorrências do município selecionado para usuários com e-mail confirmado.
- Mapa ambiental com coordenadas opcionais.
- Filtros por categoria e situação.
- Guia sustentável e ações comunitárias.
- Perfil do cidadão.
- Painel administrativo geral e municipal.
- Conteúdo público publicado por município.
- Interface responsiva e recursos de acessibilidade.

## Tecnologias
- HTML5, CSS3 e JavaScript.
- Firebase Authentication e Cloud Firestore.
- Firebase Storage (regras preparadas para fotos de perfil).
- Leaflet e OpenStreetMap.
- GitHub Pages.

## Endereço de demonstração
https://expeditomarques.github.io/-EcoCidade-Inteligente/

## Configuração necessária no Firebase
1. Ativar E-mail/senha em Firebase Authentication.
2. Ativar e exigir verificação de e-mail.
3. Criar documentos municipais em `municipios`, com `nome`, `uf` e `ativo`.
4. Publicar `firestore.rules` em Firestore Database → Regras.
5. Publicar `storage.rules` em Storage → Regras.
6. Conferir permissões da conta administrativa e convites municipais.
7. Testar com contas distintas antes de qualquer piloto.

**Importante:** atualizar arquivos de regras no GitHub não publica automaticamente as regras no Firebase Console. Depois de integrar uma alteração em `firestore.rules`, publique o conteúdo no Console e teste o acesso com contas de cada município.

## Política atual de acesso
- O cidadão precisa entrar com e-mail confirmado e ter perfil associado a município ativo para consultar e registrar ocorrências compartilhadas.
- O cidadão consulta somente ocorrências cujo `municipioId` corresponde ao município do próprio perfil.
- O administrador municipal consulta e gerencia somente ocorrências do município atribuído.
- O administrador geral pode consultar os dados administrativos de todos os municípios.
- O envio de uma ocorrência não significa encaminhamento oficial à prefeitura ou órgão de fiscalização.
- Fotos anexadas ao formulário de ocorrência ainda não são armazenadas; o relato é salvo sem a imagem.
- Pontos e conquistas são demonstrativos e ficam no armazenamento local. Não devem ser usados como classificação oficial até a validação migrar para um serviço confiável no servidor.

## Testes antes de um piloto
- Criar contas de teste distintas para Matões e Parnarama.
- Confirmar os e-mails e selecionar municípios ativos.
- Verificar que cada conta só consulta ocorrências do município do próprio perfil.
- Tentar enviar ocorrência com município diferente e confirmar o bloqueio do Firestore.
- Testar o acesso do administrador municipal e do administrador geral.
- Verificar regras de fotos, convites, conteúdo público e perfil.
- Não utilizar dados pessoais sensíveis nem coordenadas que exponham pessoas ou propriedades privadas.

## Limitações e avisos
Este projeto continua sendo um protótipo em validação técnica. Não é um canal oficial de denúncia, emergência ou fiscalização. Em situações urgentes, procure os serviços públicos competentes.

Não coloque senhas, chaves privadas ou credenciais de serviço nos arquivos públicos do repositório. A configuração web do Firebase não substitui as regras de segurança.

## Licença
Nenhuma licença específica foi definida. Consulte o responsável pelo projeto antes de reutilizar ou redistribuir o código.