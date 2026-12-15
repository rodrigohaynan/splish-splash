# Splish Splash
Jogo infantil responsivo de competição de natação, em português, sem bibliotecas externas, cadastro ou anúncios.

## Contra bots
Abra index.html diretamente no navegador. Personalize o nadador, selecione distância e dificuldade. Toque repetidamente em NADAR ou pressione e solte a barra de espaço. Há três adversários virtuais.

## Multiplayer
1. Instale Node.js 18 ou superior (recomenda-se a versão LTS atual).
2. Abra um terminal nesta pasta e execute `npm start` (não é necessário instalar dependências).
3. Abra http://localhost:3000. Na mesma rede Wi-Fi, outros aparelhos devem abrir http://IP_DO_COMPUTADOR:3000 (permita a porta no firewall somente na rede privada).
4. Selecione Multiplayer, crie uma sala e compartilhe o código e endereço. Os demais escolhem seus personagens e entram com o código. O organizador seleciona a distância e inicia a prova. Salas de 2 a 4 jogadores.
5. Para jogar pela internet, hospede a pasta em um serviço que execute um servidor Node.js continuamente. Comando de início: `npm start`. O servidor lê a variável PORT; configure HTTPS na hospedagem. Compartilhe o endereço público. Hospedagem estática comum funciona apenas contra bots.

## Observações
- Não há contas, chat, coleta de localização nem pesquisa pública de salas. Use apelidos, não nomes completos. Os códigos de sala não substituem autenticação.
- O servidor calcula a corrida, limita a frequência dos toques e mantém as salas em memória. Reiniciar apaga as salas. Cada cliente recebe um token aleatório de sessão. Jogadores desconectados são retirados após 30 segundos.
- Multiplayer é um protótipo para um único processo Node. Antes de lançamento público para crianças, recomenda-se revisão de segurança e privacidade, moderação de apelidos, proteção contra abuso e testes em dispositivos reais e redes externas. Não há APK ou aplicativo iOS incluído.
