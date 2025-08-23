_このドキュメントは 生成AIアシスト によって作成されました_

# Azure App Service - Next.js 15 & Fastify Example

このリポジトリは、Next.js 15 アプリケーションを Azure App Service にデプロイするためのサンプルプロジェクトです。GitHub Actions による CI/CD パイプラインを使用して、自動デプロイを実現します。

## 目次

- [Azure App Service - Next.js 15 \& Fastify Example](#azure-app-service---nextjs-15--fastify-example)
  - [目次](#目次)
  - [📁 プロジェクト構成（最新）](#-プロジェクト構成最新)
  - [🚀 技術スタック](#-技術スタック)
  - [⚙️ 主要な設定](#️-主要な設定)
    - [Next.js（example-app）](#nextjsexample-app)
    - [Fastify（example-api）](#fastifyexample-api)
  - [🌐 Azure App Service へのデプロイ](#-azure-app-service-へのデプロイ)
    - [自動デプロイ](#自動デプロイ)
      - [必要な設定](#必要な設定)
      - [デプロイトリガー](#デプロイトリガー)
      - [デプロイ時間](#デプロイ時間)
  - [📝 備忘録: Azure App Service向け設定](#-備忘録-azure-app-service向け設定)
    - [Next.js（example-app）](#nextjsexample-app-1)
    - [🧩 Fastify（example-api）](#-fastifyexample-api)
    - [Azure App Service へのデプロイのポイント](#azure-app-service-へのデプロイのポイント)
  - [🔍 トラブルシューティング](#-トラブルシューティング)
    - [よくある問題](#よくある問題)
    - [ログの確認方法](#ログの確認方法)
  - [📚 参考リンク](#-参考リンク)
  - [付録: Entra ID + GitHub OIDC セットアップ（PowerShell）](#付録-entra-id--github-oidc-セットアップpowershell)

## 📁 プロジェクト構成（最新）

```shell
nextjs-app-service-example-public/
├── .github/
│   └── workflows/
│       ├── develop_example-app.yml.example  # Next.js 用（有効化時は .example を外す）
│       └── develop_example-api.yml.example  # Fastify API 用（有効化時は .example を外す）
├── example-app/                              # Next.js アプリケーション
│   ├── src/app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── public/
│   ├── package.json
│   ├── next.config.ts                  # Standalone 出力設定
│   └── tsconfig.json
├── example-api/                              # Fastify v5 サンプル API
│   ├── src/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   └── routes/
│   │       ├── root.ts
│   │       └── example/index.ts
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## 🚀 技術スタック

- **フレームワーク**: Next.js 15.5.0
- **ランタイム**: React 19.1.0
- **言語**: TypeScript 5
- **スタイリング**: Tailwind CSS 4
- **デプロイ先**: Azure App Service
- **CI/CD**: GitHub Actions
- **Node.js**: 22.x
- **API**: Fastify 5

## ⚙️ 主要な設定

### Next.js（example-app）

設定（`next.config.ts`）

```typescript
const nextConfig: NextConfig = {
  output: "standalone",
};
```

主要スクリプト（`example-app/package.json`）

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build && cp -r .next/static .next/standalone/.next/ && cp -r public .next/standalone/",
    "start": "node .next/standalone/server.js"
  }
}
```

ポイント
- `output: "standalone"` により App Service での起動がシンプルに
- `npm start` は `node .next/standalone/server.js` を呼び出し
- `PORT` は App Service が割り当て（追加設定不要）

### Fastify（example-api）

主要スクリプト（`example-api/package.json`）

```json
{
  "scripts": {
    "test": "npm run build:ts && tsc -p test/tsconfig.json && c8 node --test -r ts-node/register \"test/**/*.ts\"",
    "start": "node dist/server.js",
    "build": "tsc",
    "build:ts": "tsc",
    "watch:ts": "tsc -w",
    "dev": "npm run build:ts && concurrently -k -p \"[{name}]\" -n \"TypeScript,App\" -c \"yellow.bold,cyan.bold\" \"npm:watch:ts\" \"npm:dev:start\"",
    "dev:start": "fastify start --ignore-watch=.ts$ -w -l info -P dist/app.js"
  }
}
```

サーバ設定（`example-api/src/server.ts` 抜粋）

```ts
server.get("/health", () => ({ ok: true }));
const PORT = Number(process.env.PORT ?? 8080);
server.listen({ port: PORT, host: "0.0.0.0" });
```

ポイント
- `npm start` は `node dist/server.js` を起動
- `GET /health` でヘルスチェック（App Service 側の正常性確認に利用可）
- `PORT` は App Service が割り当て（未設定時は 8080）


## 🌐 Azure App Service へのデプロイ

### 自動デプロイ

GitHub Actions による自動デプロイが設定されています。

#### 必要な設定

1. **ワークフローファイルの有効化**
   ワークフローのサンプルを有効化します。

   - Next.js アプリ用（example-app）
     - `.github/workflows/develop_example-app.yml`
     - 既定トリガー: `develop` ブランチ、パス: `example-app/**`
   - Fastify API 用（example-api）
     - `.github/workflows/develop_example-api.yml`
     - 既定トリガー: `develop` ブランチ、パス: `example-api/**`

   どちらのワークフローもリポジトリ運用に合わせてブランチやパスを調整してください。

2. **Azure App Service の作成**

   - Node.js 22.x ランタイムで作成
   - Linux App Service を推奨

3. **Entra ID + GitHub OIDC のセットアップ（概要）**

   - 目的: GitHub Actions から OIDC で Azure にログインし、App Service へデプロイするための最小構成を作成
   - 概要: アプリ登録 → サービスプリンシパル作成 → フェデレーション資格情報追加（subject は `repo:$ORG/$REPO:ref:refs/heads/$BRANCH`）→ RBAC 付与（RG 推奨）→ Secrets 登録
   - 詳細手順（PowerShell スクリプト）は「付録: Entra ID + GitHub OIDC セットアップ」を参照

4. **GitHub Secrets の設定**
   手動で登録する場合は、以下のシークレットを GitHub リポジトリに設定します：

   ```
   AZUREAPPSERVICE_CLIENTID
   AZUREAPPSERVICE_TENANTID
   AZUREAPPSERVICE_SUBSCRIPTIONID
   ```

5. **ワークフロー設定の更新**
   それぞれのワークフローで App Service 名を設定します。

   - Next.js: `.github/workflows/develop_example-app.yml`
   - Fastify API: `.github/workflows/develop_example-api.yml`

   設定例:

   ```yaml
   env:
     APP_SERVICE_NAME: "YOUR_APP_SERVICE_NAME" # 実際の App Service 名に変更
   ```

   備考: Fastify API 側のワークフローは `dist/`, `package.json`, `node_modules` を含む `release.zip` をデプロイします。

#### デプロイトリガー

- Next.js（example-app）: `develop` ブランチへのプッシュ、`example-app/**` の変更
- Fastify API（example-api）: `develop` ブランチへのプッシュ、`example-api/**` の変更
- 手動実行（workflow_dispatch）

#### デプロイ時間

通常、デプロイには**約 5 分程度**かかります。この時間には以下の処理が含まれます：

- 依存関係のインストール
- Next.js アプリケーションのビルド
- アーティファクトの作成とアップロード
- Azure App Service へのデプロイと起動

デプロイの進行状況は、GitHub の「Actions」タブで確認できます。

<!-- ### 手動デプロイ（PowerShell）

Azure CLI を使用して手動デプロイできます。プロジェクトごとに zip 内容が異なります。

#### Next.js（example-app）

```powershell
Set-Location ./example-app
npm ci
npm run build

# キャッシュ除去（任意）
if (Test-Path '.next/cache') { Remove-Item -Recurse -Force '.next/cache' }

# アーティファクト作成（package.json 等のルートファイル + .next を含める）
if (Test-Path 'release.zip') { Remove-Item 'release.zip' }
$items = Get-ChildItem -Force | Where-Object { $_.Name -notin @('.git', 'node_modules') }
Compress-Archive -Path $items.FullName -DestinationPath 'release.zip'

# デプロイ
az webapp deployment source config-zip `
   --resource-group <resource-group> `
   --name <app-service-name> `
   --src release.zip
```

#### Fastify API（example-api）

```powershell
Set-Location ./example-api
npm ci
npm run build

# dist, package.json, node_modules を含める
if (Test-Path 'release.zip') { Remove-Item 'release.zip' }
Compress-Archive -Path @('dist','package.json','node_modules') -DestinationPath 'release.zip'

az webapp deployment source config-zip `
   --resource-group <resource-group> `
   --name <app-service-name> `
   --src release.zip
``` -->

## 📝 備忘録: Azure App Service向け設定

### Next.js（example-app）

- Standalone ビルド
  - `next.config.ts` で `output: "standalone"` を有効化。
  - ビルド後に `.next/static` と `public` を `.next/standalone/` 配下へコピー（`package.json` の `build` スクリプトで対応済み）。
- 起動コマンド
  - `npm start` → `node .next/standalone/server.js` を実行。
  - App Service の「起動コマンド」に `npm start` を設定しておくと安全（Linux プラン）。
- 環境変数
  - App Service が割り当てる `PORT` を自動使用（追加設定不要）。
- CI/CD の Zip 内容
  - アプリ直下のファイルと `.next` を含めて `release.zip` を作成・デプロイ。
  - ビルドキャッシュ削除（`.next/cache`）は CI 内で実施。
- ログ
  - `console` 出力は App Service のログストリームで確認可能。

### 🧩 Fastify（example-api）

Fastify v5 を使用したサンプル API（`example-api/`）。ルーティングやプラグインは Fastify-CLI の標準構成で、`src/app.ts` で `plugins/` と `routes/` 配下を自動ロード。エントリポイントは `src/server.ts` 。

- 主な依存: `fastify`, `@fastify/autoload`, `@fastify/sensible`
- ログ: `pino` 経由で標準出力に出力（App Service のログストリームで閲覧可）
- ヘルスチェック: `GET /health` が `{"ok": true}` を返却
- ポート: `process.env.PORT`（未設定時は 8080）で待受


### Azure App Service へのデプロイのポイント

- スタートアップ コマンド（App Service 側）は設定不要
  - ビルド済み成果物を前提に `npm start`（`node dist/server.js`）が実行される想定です。
- 環境変数
  - `PORT` は App Service が割り当てます。アプリは `process.env.PORT` を利用するため追加設定不要です。
- CI/CD の Zip 内容
  - ワークフローでは `dist/`, `package.json`, `node_modules` を `release.zip` に含めてデプロイします。

API 単体を別の App Service にホストする場合は、`develop_example-api.yml` 側の `APP_SERVICE_NAME` を API 用の App Service 名に設定してください。

## 🔍 トラブルシューティング

### よくある問題

1. **ビルドエラー**

   - Node.js バージョンが 22.x であることを確認
   - 依存関係の再インストールを試行

2. **デプロイエラー**

   - GitHub Secrets が正しく設定されているか確認
   - App Service 名が正しいか確認

3. **Windows で npm run dev を停止するとエラー表示**

   - `concurrently` 実行中に Ctrl+C で停止すると「バッチ ジョブを終了しますか (Y/N)?」が表示され、終了コード 1 で落ちることがあります。挙動としては正常です（開発サーバーを停止しただけ）。

4. **起動エラー**
   - App Service のログを Azure Portal で確認
   - 起動コマンドが正しく設定されているか確認

### ログの確認方法

Azure Portal > App Service > ログストリーム でリアルタイムログを確認できます。

## 📚 参考リンク

- [Next.js Documentation](https://nextjs.org/docs)
- [Azure App Service Documentation](https://learn.microsoft.com/azure/app-service/)
- [GitHub Actions Documentation](https://docs.github.com/actions)
- [Azure CLI Documentation](https://learn.microsoft.com/cli/azure/)

## 付録: Entra ID + GitHub OIDC セットアップ（PowerShell）

- 前提: Azure CLI (az), GitHub CLI (gh) がインストール済みで、`az login` と `gh auth login` 済み
- 必要権限: テナントでのアプリ登録作成、対象リソースグループへの RBAC 付与

```powershell
# 変数（必要に応じて置き換え）
$ORG = "USERNAME OR ORGANIZATION_NAME"
# リポジトリ名に合わせる（例: nextjs-app-service-example-public）
$REPO = "nextjs-app-service-example-public"
$BRANCH = "develop"
# Entra ID アプリ名
$APP_NAME = "github-oidc-nextjs-deploy"
# RBAC を付与するリソースグループ名
$RG_NAME = "rg-app-service"
# ロール（必要最小限での付与を推奨。例では Contributor）
$ROLE = "Contributor"

$SUBSCRIPTION_ID = az account show --query id -o tsv
$TENANT_ID = az account show --query tenantId -o tsv

# アプリ登録の作成（既存なら下の list コマンドを使用）
$APP_ID = az ad app create --display-name $APP_NAME --query appId -o tsv
# 既存アプリがある場合の取得例:
# $APP_ID = az ad app list --display-name $APP_NAME --query "[0].appId" -o tsv

# サービスプリンシパルの作成
$SP_OBJECT_ID = az ad sp create --id $APP_ID --query id -o tsv

# フェデレーション資格情報（GitHub Actions -> OIDC）を追加
$payload = ([ordered]@{
   name      = "github-$BRANCH"
   issuer    = "https://token.actions.githubusercontent.com"
   subject   = "repo:$ORG/${REPO}:ref:refs/heads/$BRANCH"
   audiences = @("api://AzureADTokenExchange")
} | ConvertTo-Json -Compress)

# JSON を一時ファイルに保存（PowerShell のクォート問題回避）
$tmp = Join-Path $env:TEMP "federated-credential-$BRANCH.json"
$payload | Out-File -FilePath $tmp -Encoding utf8

# '@' から始まるファイル指定で CLI に渡す
az ad app federated-credential create --id $APP_ID --parameters "@$tmp"

# RBAC 付与（スコープはリソースグループを推奨）
$SCOPE = "/subscriptions/$SUBSCRIPTION_ID/resourceGroups/$RG_NAME"
az role assignment create `
   --assignee-object-id $SP_OBJECT_ID `
   --assignee-principal-type ServicePrincipal `
   --role $ROLE `
   --scope $SCOPE

Write-Host "client-id: $APP_ID"
Write-Host "tenant-id: $TENANT_ID"
Write-Host "subscription-id: $SUBSCRIPTION_ID"

# GitHub リポジトリにシークレットを登録
gh secret set AZUREAPPSERVICE_CLIENTID --body $APP_ID
gh secret set AZUREAPPSERVICE_TENANTID --body $TENANT_ID
gh secret set AZUREAPPSERVICE_SUBSCRIPTIONID --body $SUBSCRIPTION_ID

# （任意）一時ファイルの削除
# Remove-Item $tmp -Force
```

注意:

- `$REPO` は「<所有者>/<リポジトリ>」ではなく「リポジトリ名」のみです。subject には `repo:$ORG/$REPO:ref:refs/heads/$BRANCH` 形式を使用します。
- RBAC は最小権限の原則に従って絞ってください（例: 特定のリソースグループ）。
