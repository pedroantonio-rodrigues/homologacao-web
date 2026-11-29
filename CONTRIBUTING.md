# Como contribuir

Este repositório segue o [padrão do time da Homologação API](https://github.com/pedroantonio-rodrigues/homologacao-api/blob/develop/CONTRIBUTING.md), que é a referência para o fluxo de trabalho. Em resumo:

- Toda tarefa é uma issue. A branch `DEV-N` usa o número da issue **deste repositório** e sai de `develop` atualizada.
- Commit completo, em uma linha: `<tipo>: <o que muda>` (`feat`, `fix`, `refactor`, `test`, `docs` ou `chore`), sem assinatura (`Co-Authored-By` ou similar).
- Pull request para `develop`, com `Closes #N`. A `main` recebe código somente por pull request de `develop`.
- Antes do merge: aprovação do revisor e check `build` do CI verde.

## Verificação local

Com Node.js 22:

```
npm ci
npm run build
```
