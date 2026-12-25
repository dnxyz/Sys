# Sys

Aplicativo desktop para Windows x64, feito com Electron.

## Executar

```powershell
npm install
npm start
```

Para criar o instalador localmente:

```powershell
npm run dist
```

## Publicar uma atualização

As versões publicadas em `dnxyz/Sys` são verificadas pelo aplicativo. Para
publicar uma nova versão:

1. Altere `version` em `package.json`, por exemplo, para `1.0.1`.
2. Envie o código atualizado para o GitHub.
3. Crie e envie uma tag com a mesma versão:

   ```powershell
   git tag v1.0.1
   git push origin v1.0.1
   ```

O GitHub Actions compila o instalador x64 e o anexa a uma Release. Quando o
aplicativo encontrar uma versão posterior à instalada, mostrará o botão para
baixar o instalador. O repositório ainda precisa receber o código e a primeira
Release antes de haver atualizações disponíveis.

Para permitir que a automação publique Releases, confirme em
**Settings > Actions > General > Workflow permissions** que o token do workflow
tem permissão de escrita no conteúdo do repositório.
